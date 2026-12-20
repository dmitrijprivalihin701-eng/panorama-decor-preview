import requests,random,threading,hashlib,sys,json,io,concurrent.futures as cf,collections,urllib.parse,time
from pathlib import Path
from photos import check
dest=Path('audit-reports/remote.jsonl')
seen={v[0] for v in map(json.loads,dest.read_text().splitlines()) if v[1]==200 and v[2][1]} if dest.exists() else set()
urls=list({url for url in json.load(open(sys.argv[1])) if url.startswith('https://')}-seen)
random.Random(57).shuffle(urls)
local=threading.local()
locks=collections.defaultdict(lambda:threading.BoundedSemaphore(32))
def task(url):
 host=urllib.parse.urlsplit(url).hostname
 if not hasattr(local,'session'):local.session=requests.Session()
 with locks[host]:
  try:
   with local.session.get(url,timeout=(7,38) if host=='static.ortograf.ru' else (6,20),stream=True) as resp:
    if resp.status_code==429:time.sleep(min(120,max(15,int(resp.headers.get('Retry-After','20')))))
    if resp.status_code!=200:return url,resp.status_code,None
    b=bytearray()
    for chunk in resp.iter_content(65536):
     b.extend(chunk)
     if len(b)>24000000:return url,'size limit',None
    return url,200,check((io.BytesIO(b),hashlib.sha256(b).hexdigest()))
  except Exception as e:return url,type(e).__name__,None
byhost=collections.defaultdict(list)
allowed={'raw.githubusercontent.com':12,'creativille.ru':5,'rfresco.ru':6,'affresco.ru':9,'alltowall.ru':6,'static.ortograf.ru':5,'ffactura.ru':5,'static.tildacdn.com':4,'content.disignum.it':3,'roomreform.ru':3}
for url in urls:
 host=urllib.parse.urlsplit(url).hostname
 if host in allowed and host not in sys.argv[2:]:byhost[host].append(url)
writer=threading.Lock()
def group(pair):
 host,rows=pair
 rows.sort(key=lambda u:int('resize_cache' in u or 'catalog-thumbnails' in u))
 ok=failed=0
 with cf.ThreadPoolExecutor(allowed[host]) as pool,dest.open('a',buffering=1) as f:
  for index in range(0,len(rows),80):
   for job in cf.as_completed([pool.submit(task,url) for url in rows[index:index+80]]):
    r=job.result()
    with writer:f.write(json.dumps(r,ensure_ascii=False)+'\n')
    if r[1]==200:ok+=1;failed=0
    elif r[1]!=404:failed+=1
   print(host,index,ok,failed,flush=True)
   if failed>=80:break
with cf.ThreadPoolExecutor(len(allowed)) as hosts:list(hosts.map(group,byhost.items()))
