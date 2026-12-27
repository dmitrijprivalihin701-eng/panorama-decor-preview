from lxml import html
import requests
import re, json, collections, concurrent.futures, subprocess, time, threading, hashlib, unicodedata, csv
from pathlib import Path
from urllib.parse import urlsplit,urljoin
from datetime import datetime,timezone
from decimal import Decimal
ROOT=Path("price-stage1-recheck-output").resolve();ROOT.mkdir(exist_ok=True)
CACHE=ROOT/'cache';CACHE.mkdir(exist_ok=True)
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKC',str(s or '')).casefold().replace('ё','е') if c.isalnum())
def sku(s):return re.sub(r'\s+','',unicodedata.normalize('NFKC',str(s or '')).casefold().replace('–','-').replace('—','-'))
def dim(s):
 m=re.search(r'(\d+(?:[.,]\d+)?)\s*м?\s*[xх×*]\s*(\d+(?:[.,]\d+)?)\s*м',str(s or ''),re.I)
 return tuple(float(v.replace(',','.')) for v in m.groups()) if m else None
def dec(s):
 s=str(s or '').replace(' ','').replace('\xa0','').replace(',', '.')
 return float(s) if re.fullmatch(r'\d+(?:\.\d+)?',s) and float(s)>0 else None
def cls(c):return 'contains(concat(" ",normalize-space(@class)," ")," '+c+' ")'
def text(e):return ' '.join(e.text_content().split())
def select(e,c):return e.xpath('.//*['+cls(c)+']')
def allowed(u):return urlsplit(u).scheme=='https' and urlsplit(u).netloc in ('oboi-ma.ru','www.oboi-ma.ru')
lock=threading.Lock(); last=0;blocked=threading.Event()
def get(u):
 global last
 if not allowed(u) or blocked.is_set():return None
 f=CACHE/(hashlib.sha256(u.encode()).hexdigest()+'.html')
 if f.exists():return html.fromstring(f.read_bytes())
 with lock:
  delay=.8-(time.monotonic()-last)
  if delay>0:time.sleep(delay)
  last=time.monotonic()
 if blocked.is_set():return None
 try:
  r=requests.get(u,headers={'User-Agent':'PanoramaDecor-price-verification/1.0'},timeout=(8,22),allow_redirects=False)
  if r.status_code in (403,429):blocked.set()
  if r.status_code!=200 or not r.content:return None
  if len(r.content)<20000:return None
  d=html.fromstring(r.content);f.write_bytes(r.content);return d
 except Exception:return None
groups=collections.defaultdict(list)
for line in Path('audit-reports/records.jsonl').open():
 r=json.loads(line); d=r.get('d') or {};i=r.get('list') or {}
 if r['type']!='wallpaper' or (d.get('retailPrice') or (d.get('supplierPrice') if d.get('showReferencePrices') else '')):continue
 dims=dim(d.get('size') or i.get('size'))
 if not dims:
  fs=r.get('facets',{});L=fs.get('rollLength',[]);W=fs.get('rollWidth',[])
  if len(L)==len(W)==1:dims=dim(L[0]+'×'+W[0])
 groups[d.get('collectionUrl')].append(dict(id=r['key'],brand=d.get('brand'),collection=d.get('collection'),sku=d.get('sku'),expected=dims,source=d.get('url'),collection_url=d.get('collectionUrl')))
def collect(u,rows):
 if not allowed(u):return [{**r,'status':'Не подтверждено','reason':'Нет ссылки на коллекцию oboi-ma.ru'} for r in rows]
 found=collections.defaultdict(list); pages=[u]; visited=set(); failed=False
 while pages and len(visited)<20:
  p=pages.pop(0)
  if p in visited:continue
  visited.add(p);doc=get(p)
  if doc is None:failed=True;continue
  for card in select(doc,'js-product'):
   buttons=card.xpath('.//*[@data-articul and @data-commerce-price and '+cls('product--buy-btn')+']')
   if len(buttons)!=1:continue
   b=buttons[0]; n=b.get('data-commerce-name','');br=b.get('data-commerce-brand','');art=b.get('data-articul','')
   sizes=select(card,'product--size');ds=dim(text(sizes[0])) if sizes else None
   ps=select(card,'product--price');price=dec(b.get('data-commerce-price'))
   if len(ps)!=1:continue
   # Displayed price must match purchase button price. No guessing across products, or "from" prices.
   m=re.fullmatch(r'([\d\s.,]+)\s*(?:руб\.?|₽)',text(ps[0]),re.I)
   if not (m and price and dec(m[1])==price and dec(b.get('data-price'))==price and ds and re.search(r'рулонные',text(card),re.I)):continue
   links=card.xpath('.//a['+cls('js-product-url')+']/@href')
   if not links:continue
   href=urljoin(p,links[0])
   if not allowed(href):continue
   found[sku(art)].append(dict(title=n,brand=br,source=href,source_size=ds,price=price,listing=p))
  for a in doc.xpath('//a[@href]'):
   href=urljoin(p,a.get('href'));tail=href[len(u):] if href.startswith(u) else ''
   if re.fullmatch(r'\d+/',tail) and href not in visited and href not in pages:pages.append(href)
 results=[]
 for r in rows:
  rr={**r,'status':'Не подтверждено','reason':'Точная карточка с фиксированной ценой за рулон в коллекции не найдена'}
  if failed:rr['reason']='Часть страниц коллекции недоступна; проверка неполная'
  opts=[]
  for a in found[sku(r['sku'])]:
   expected=norm('Обои '+str(r['brand'])+' '+str(r['collection'])+' '+str(r['sku']))
   if norm(a['title'])!=expected or norm(a['brand'])!=norm(r['brand']):continue
   if not r['expected']:
    rr['reason']='Нет размеров в нашем каталоге; требуется подтверждение карточкой';continue
   if any(abs(x-y)>.005 for x,y in zip(r['expected'],a['source_size'])):
    rr['reason']='Размер рулона отличается';continue
   opts.append(a)
  uniq={(a['source'],a['price'],a['source_size']) for a in opts}
  if len(uniq)==1:
   rr.update(opts[0],status='Подтверждено',unit='рулон',reason='Точное совпадение бренда, коллекции, артикула, размеров; цена карточки и кнопки покупки совпадают')
  elif len(uniq)>1:rr['reason']='Несколько конфликтующих предложений'
  results.append(rr)
 return results
out=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
 futures={pool.submit(collect,u,rows):u for u,rows in groups.items()}
 for f in concurrent.futures.as_completed(futures):
  rows=f.result();out+=rows;print(len(out),'/',sum(map(len,groups.values())), 'confirmed',sum(r['status']=='Подтверждено' for r in out),futures[f],flush=True)
  (ROOT/'results.jsonl').write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in out))
summary=dict(total=len(out),supplier_blocked=blocked.is_set(),confirmed=sum(r['status']=='Подтверждено' for r in out),reasons=collections.Counter(r['reason'] for r in out))
(ROOT/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(summary)
