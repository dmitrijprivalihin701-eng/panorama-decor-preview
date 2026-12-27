import collections, concurrent.futures, csv, json, re, threading, time, unicodedata
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlencode
import requests
from lxml import html
OUT=Path('price-stage1-detail-output');OUT.mkdir(exist_ok=True)
SOURCE='https://oboi-ma.ru/'
ROWS=[json.loads(l) for l in Path('previous-report/results.jsonl').open()]
assert len(ROWS)==len({r['id'] for r in ROWS})
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKC',str(s or '')).casefold().replace('ё','е') if c.isalnum())
def sku(s):return re.sub(r'\s+','',unicodedata.normalize('NFKC',str(s or '')).casefold().replace('–','-').replace('—','-'))
def cls(c):return 'contains(concat(" ",normalize-space(@class)," ")," '+c+' ")'
def select(e,c):return e.xpath('.//*['+cls(c)+']')
def txt(e):return ' '.join(e.text_content().split())
def number(s):
 s=str(s or '').replace(' ','').replace('\xa0','').replace(',','.')
 return float(s) if re.fullmatch(r'\d+(?:\.\d+)?',s) and float(s)>0 else None
def dimval(s):
 m=re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*(?:м\.?\s*)?',str(s or ''))
 return number(m[1]) if m else None
def allowed(u):
 try:
  p=urlsplit(u or '');return p.scheme=='https' and p.netloc in ('oboi-ma.ru','www.oboi-ma.ru')
 except ValueError:return False
lock=threading.Lock();last=0;blocked=threading.Event()
def get(u):
 global last
 if not allowed(u):return None,u,'Нет ссылки на oboi-ma.ru'
 for attempt in range(3):
  if blocked.is_set():return None,u,'Доступ ограничен'
  with lock:
   delay=.8-(time.monotonic()-last)
   if delay>0:time.sleep(delay)
   last=time.monotonic()
  try:
   r=requests.get(u,headers={'User-Agent':'PanoramaDecor-price-verification/1.0'},timeout=(8,20),allow_redirects=False)
   if r.status_code in (403,429):blocked.set();return None,u,'HTTP '+str(r.status_code)
   if r.is_redirect:
    u=urljoin(u,r.headers.get('Location',''))
    if not allowed(u):return None,u,'Перенаправление вне источника'
    continue
   if r.status_code!=200:return None,u,'HTTP '+str(r.status_code)
   return html.fromstring(r.content),u,''
  except Exception as e:return None,u,'Ошибка связи: '+type(e).__name__
 return None,u,'Перенаправление не подтверждено'
def parse(doc,r,u):
 if doc is None:return None,'Страница не получена'
 h=doc.xpath('//h1')
 tables=select(doc,'product-card--params-list');short=select(doc,'product-card--short-params')
 properties={}
 for table in tables+short:
  for tr in table.xpath('.//tr'):
   cells=tr.xpath('./td|./th')
   if len(cells)==2:properties[norm(txt(cells[0]))]=txt(cells[1])
 brand=properties.get(norm('Фабрика'));coll=properties.get(norm('Коллекция'));art=properties.get(norm('Артикул'))
 if not (len(h)==1 and sku(art)==sku(r['sku']) and norm(brand)==norm(r['brand']) and norm(coll)==norm(r['collection'])):return None,'Не совпадают бренд, коллекция или артикул'
 if not (norm(r['brand']) in norm(txt(h[0])) and norm(r['collection']) in norm(txt(h[0]))):return None,'Не совпадает название карточки'
 primary=select(doc,'product-card--primary-info-group')
 if len(primary)!=1:return None,'Не найден основной блок карточки'
 p=primary[0]; ptext=txt(p)
 if re.search(r'снят[а-яё]* с производства',ptext,re.I):return None,'Снят с производства'
 L=dimval(properties.get(norm('Длина рулона (м)')) or properties.get(norm('Длина')))
 W=dimval(properties.get(norm('Ширина рулона (м)')) or properties.get(norm('Ширина')))
 if not (L and W):return None,'Не подтверждены размеры рулона'
 expected=r.get('expected')
 if expected and any(abs(a-b)>.005 for a,b in zip(expected,(L,W))):return None,'Размер рулона отличается'
 rolls=select(p,'spinner-unit')
 if not any(re.fullmatch(r'рул\.?|рулон(?:ов|а)?',txt(e),re.I) for e in rolls):return None,'Не подтверждена единица продажи'
 prices=[e for e in select(p,'js-price') if e.get('data-price')]
 buttons=select(p,'product-card--buy-btn')
 values=set()
 for e in prices:
  m=re.fullmatch(r'([\d\s.,]+)\s*₽',txt(e))
  n=number(e.get('data-price'))
  if m and n and number(m[1])==n:values.add(n)
 purch={number(e.get('data-commerce-price')) for e in buttons if norm(e.get('data-commerce-brand'))==norm(r['brand']) and e.get('data-do-not-add','0')=='0'}
 if len(values)!=1 or values!=purch:return None,'Цена не подтверждена основной карточкой и кнопкой покупки'
 return dict(status='Подтверждено',price=values.pop(),unit='рулон',source=u,source_size=[L,W],size_update=not bool(expected),checked_at=datetime.now(timezone.utc).isoformat(),reason='Бренд, коллекция, артикул и цена рулона подтверждены карточкой поставщика'+('; размер заполнен из источника' if not expected else '; размеры совпадают')),''
def search(r):
 url=urljoin(SOURCE,'search/?'+urlencode({'text':f"{r['brand']} {r['collection']} {r['sku']}"}))
 doc,u,err=get(url)
 if doc is None:return [],err
 expected=norm('Обои '+str(r['brand'])+' '+str(r['collection'])+' '+str(r['sku']))
 urls=set()
 for a in doc.xpath('//a['+cls('js-product-url')+']'):
  names=select(a,'product--name-span')
  if names and norm(txt(names[0]))==expected:
   href=urljoin(u,a.get('href',''))
   if allowed(href):urls.add(href)
 return sorted(urls),''
def check(r):
 if r['status']=='Подтверждено':
  return {**r,'checked_at':datetime.now(timezone.utc).isoformat(),'size_update':False}
 rr={**r};u=r.get('source'); tried=set();reason='Нет прямой ссылки на артикул'
 if allowed(u):
  doc,actual,err=get(u);tried.add(u);tried.add(actual)
  result,reason=parse(doc,r,actual) if doc is not None else (None,err)
  if result:return {**rr,**result}
  if reason in ('Снят с производства','Размер рулона отличается','Не подтверждена единица продажи','Цена не подтверждена основной карточкой и кнопкой покупки'):
   return {**rr,'reason':reason,'checked_at':datetime.now(timezone.utc).isoformat()}
 if blocked.is_set():return {**rr,'reason':'Доступ ограничен; проверка неполная'}
 candidates,err=search(r)
 candidates=[v for v in candidates if v not in tried]
 if len(candidates)==1:
  doc,actual,err=get(candidates[0]);result,reason=parse(doc,r,actual) if doc is not None else (None,err)
  if result:return {**rr,**result}
 elif len(candidates)>1:reason='Несколько точных ссылок; требуется ручная проверка'
 elif err:reason=err
 return {**rr,'reason':reason+'; по поиску не подтверждено','checked_at':datetime.now(timezone.utc).isoformat()}
def main():
 out=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool, (OUT/'results.jsonl').open('w',encoding='utf-8') as f:
  futures=[pool.submit(check,r) for r in ROWS]
  for i,t in enumerate(concurrent.futures.as_completed(futures),1):
   r=t.result();out.append(r);f.write(json.dumps(r,ensure_ascii=False)+'\n');f.flush()
   if i%50==0:print('Checked',i,'/',len(ROWS),'confirmed',sum(x['status']=='Подтверждено' for x in out),flush=True)
 assert len(out)==len(ROWS)
 confirmed=[r for r in out if r['status']=='Подтверждено']
 summary=dict(total=len(out),previous_confirmed=sum(r['status']=='Подтверждено' for r in ROWS),confirmed=len(confirmed),new_confirmed=len(confirmed)-sum(r['status']=='Подтверждено' for r in ROWS),sizes_to_fill=sum(bool(r.get('size_update')) for r in confirmed),remaining=len(out)-len(confirmed),supplier_blocked=blocked.is_set(),reasons=collections.Counter(r['reason'] for r in out if r['status']!='Подтверждено'))
 (OUT/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps(summary,ensure_ascii=False),flush=True)
 with (OUT/'prices-report.csv').open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,delimiter=';');w.writerow(['Бренд','Коллекция','Артикул','Цена за рулон','Размер поставщика','Источник','Статус','Причина','Добавить отсутствующий размер'])
  for r in sorted(out,key=lambda r:(str(r['brand']),str(r['collection']),str(r['sku']))):w.writerow([r['brand'],r['collection'],r['sku'],r.get('price',''),r.get('source_size',''),r.get('source',''),r['status'],r.get('reason',''),bool(r.get('size_update'))])
if __name__=='__main__':main()
