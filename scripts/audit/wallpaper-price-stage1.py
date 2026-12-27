#!/usr/bin/env python3
"""Read-only supplier price audit. Never modifies the storefront. One verification per product."""
import collections, concurrent.futures, json, re, threading, time, unicodedata
from pathlib import Path
from urllib.parse import urlparse, urljoin, unquote
from datetime import datetime, timezone
import requests
from bs4 import BeautifulSoup
out=Path('price-stage1-output');out.mkdir(exist_ok=True)
now=datetime.now(timezone.utc).isoformat(); base='https://oboi-ma.ru/'
def norm(x):return ''.join(c for c in unicodedata.normalize('NFKC',str(x or '')).casefold().replace('ё','е') if c.isalnum())
def sku_norm(x):return re.sub(r'\s+','',unicodedata.normalize('NFKC',str(x or '')).casefold().replace('–','-').replace('—','-'))
def money(s):
 m=re.fullmatch(r'\s*(?:от\s+)?([0-9][0-9\s\u00a0]*(?:[.,]\d{1,2})?)\s*(?:₽|руб\.?)(?:\s*/\s*рулон)?\s*',str(s or ''),re.I)
 if not m:return None
 n=float(re.sub(r'\s','',m[1]).replace(',','.'));return n if n>0 else None

def dims(a):
 s=str(a or '').lower().replace(',','.'); m=re.search(r'(\d+(?:\.\d+)?)\s*м?\s*[xх×*]\s*(\d+(?:\.\d+)?)\s*м',s)
 return tuple(map(float,m.groups())) if m else None

def allowed(u):
 x=urlparse(u or '');return x.scheme=='https' and x.netloc in ('oboi-ma.ru','www.oboi-ma.ru') and not x.username and not x.password
rows=[];valid=0;allrows=0
for line in Path('audit-reports/records.jsonl').open():
 r=json.loads(line)
 if r['type']!='wallpaper':continue
 allrows+=1;d=r.get('d') or {};i=r['list'];label=d.get('retailPrice') or (d.get('supplierPrice') if d.get('showReferencePrices') else '') or ''
 if money(label) is not None:valid+=1;continue
 size=d.get('size') or i.get('size') or ''; expected=dims(size)
 if not expected:
  specs=d.get('specs',{});L=re.search(r'\d+(?:[.,]\d+)?',str(specs.get('Длина','')));W=re.search(r'\d+(?:[.,]\d+)?',str(specs.get('Ширина','')))
  if L and W:expected=(float(L[0].replace(',','.')),float(W[0].replace(',','.')))
 rows.append(dict(id=r['key'],brand=d.get('brand') or i.get('brand'),collection=d.get('collection') or i.get('collection'),sku=str(d.get('sku') or i.get('sku')),size=size,expected=expected,card=i.get('href'),source=d.get('url') or '',collection_url=d.get('collectionUrl') or '',old_price=label,checked_at=now))
print('Wallpapers:',allrows,'priced:',valid,'missing or invalid:',len(rows),flush=True)
lock=threading.Lock(); last=0; blocked=0; tls=threading.local(); stop=threading.Event()
def fetch(u):
 global last,blocked
 if not allowed(u):return None,'Недопустимый адрес источника'
 if stop.is_set():return None,'Источник ограничил доступ; проверка остановлена'
 with lock:
  delay=.65-(time.monotonic()-last)
  if delay>0:time.sleep(delay)
  last=time.monotonic()
 if not hasattr(tls,'s'):
  tls.s=requests.Session();tls.s.headers.update({'User-Agent':'PanoramaDecor-price-verification/1.0','Accept':'text/html'})
 try:
  x=tls.s.get(u,timeout=(8,20),allow_redirects=False)
  if x.is_redirect:
   target=urljoin(u,x.headers.get('Location',''))
   if not allowed(target) or target==u:return None,'Перенаправление не подтверждено'
   x=tls.s.get(target,timeout=(8,20),allow_redirects=False)
  if x.status_code in (403,429):
   with lock:
    blocked+=1
    if blocked>=3:stop.set()
  if x.status_code!=200:return None,'HTTP '+str(x.status_code)
  if not allowed(x.url):return None,'Неверный домен'
  return (BeautifulSoup(x.content,'html.parser'),x.url),''
 except requests.RequestException as e:return None,'Ошибка связи: '+type(e).__name__

def check(r):
 result=dict(r,price=None,unit='',status='Не подтверждено')
 if not r['source']:
  result['reason']='Нет прямой ссылки на артикул; требуется отдельный поиск';return result
 data,err=fetch(r['source'])
 if not data:result['reason']=err;return result
 soup,url=data;result['source']=url
 for t in soup(['script','style','noscript']):t.decompose()
 h=soup.find('h1')
 if not h:result['reason']='Не найдена карточка товара';return result
 heading=h.get_text(' ',strip=True)
 n=norm(heading)
 if norm(r['brand']) not in n or norm(r['collection']) not in n:
  result['reason']='Бренд или коллекция не подтвердились в заголовке';return result
 # The text is limited to the exact product section before characteristics/related items.
 # Do not read prices for similar or recommended products.
 lines=[x.strip() for x in soup.stripped_strings]; hi=next((i for i,x in enumerate(lines) if norm(x)==n),None)
 if hi is None:
  # Nested H1 spans: use its first unique text fragment as a starting point.
  first=next(h.stripped_strings,''); hi=next((i for i,x in enumerate(lines) if x==first),None)
 if hi is None:result['reason']='Не найдена область карточки';return result
 end=next((i for i in range(hi+1,min(len(lines),hi+180)) if lines[i].strip().lower()=='характеристики'),None)
 if end is None:result['reason']='Не удалось отделить карточку от рекомендаций';return result
 section=lines[hi:end]; text='\n'.join(section)
 # Match the dedicated SKU label, not a partial substring in another article.
 m=re.search(r'(?:^|\n)Артикул\s*:\s*([^\n]+)',text,re.I)
 if not m or sku_norm(m[1])!=sku_norm(r['sku']):result['reason']='Артикул не совпадает';return result
 if re.search(r'снят[а-яё]* с производства',text,re.I):result.update(status='Снят с производства',reason='Источник прямо сообщает о снятии с производства');return result
 if re.search(r'остатков нет|нет в наличии|не поставляется',text,re.I):result['reason']='Источник: нет в наличии, не основание для удаления';return result
 L=re.search(r'Длина рулона\s*\(м\)\s*:\s*(\d+(?:[.,]\d+)?)',text,re.I); W=re.search(r'Ширина рулона\s*\(м\)\s*:\s*(\d+(?:[.,]\d+)?)',text,re.I)
 if not L or not W:result['reason']='Размеры рулона в источнике не подтверждены';return result
 actual=(float(L[1].replace(',','.')),float(W[1].replace(',','.')));result['source_size']=actual
 if not r['expected']:result['reason']='В каталоге нет проверяемого размера рулона';return result
 if any(abs(a-b)>.005 for a,b in zip(actual,r['expected'])):result['reason']='Размер рулона отличается';return result
 if not re.search(r'прода[её]тся\s+только\s+порулонно|цена\s+за\s+рулон|₽\s*/\s*рулон',text,re.I):result['reason']='Не подтверждена единица цены (рулон)';return result
 # Only a standalone current RUB amount, never a per-square-meter amount or promotional text.
 # Adjacent price/currency spans in markup are common, so handle adjacent lines too.
 amounts=[]
 for i,x in enumerate(section):
  x=x.strip();y=section[i+1].strip() if i+1<len(section) else ''
  if y in ('₽','руб.','руб'):x+=' '+y
  if x.lstrip().lower().startswith('от '):continue
  q=money(x)
  if q is not None:amounts.append(q)
 matches=set(amounts)
 if len(matches)!=1:result['reason']='Нет однозначной фиксированной цены за рулон';return result
 result.update(price=matches.pop(),unit='рулон',status='Подтверждено',reason='Точное совпадение бренда, коллекции, артикула, длины и ширины; цена за рулон');return result

results=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool, (out/'results.jsonl').open('w',encoding='utf-8') as f:
 for i,res in enumerate(pool.map(check,rows),1):
  results.append(res); f.write(json.dumps(res,ensure_ascii=False)+'\n');f.flush()
  if i%50==0:print('Checked',i,'/',len(rows),'confirmed',sum(r['price'] is not None for r in results),flush=True)
confirmed=[r for r in results if r['status']=='Подтверждено']; summary={'all_wallpapers':allrows,'priced_before':valid,'missing_before':len(rows),'confirmed':len(confirmed),'still_missing':len(rows)-len(confirmed),'discontinued':sum(r['status']=='Снят с производства' for r in results),'supplier_blocked':stop.is_set(),'reasons':dict(collections.Counter(r['reason'] for r in results))}
(out/'discontinued.json').write_text(json.dumps([r for r in results if r['status']=='Снят с производства'],ensure_ascii=False,indent=2));(out/'verified-prices.json').write_text(json.dumps(confirmed,ensure_ascii=False,indent=2));(out/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps(summary,ensure_ascii=False,indent=2),flush=True)
