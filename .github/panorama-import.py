from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import csv
import json
import re
import sys
import time
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 45_000_000
manifest=Path(sys.argv[1])
report=Path(sys.argv[2])
rows=json.loads(manifest.read_text())
allowed_hosts={'golden-decor.ru','oboi-ma.ru'}

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

def obtain(row):
    url=row['image_url']
    u=urlsplit(url)
    if u.scheme!='https' or u.hostname not in allowed_hosts or u.port is not None or u.username:
        return row,None,'Недопустимый адрес'
    try:
        for i in range(2):
            try:
                with build_opener(NoRedirect()).open(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=15) as result:
                    b=result.read(12*1024*1024+1)
                break
            except Exception:
                if i:raise
                time.sleep(1)
        if len(b)>12*1024*1024 or sha256(b).hexdigest()!=row['source_sha256']:
            return row,None,'Источник изменился'
        with Image.open(BytesIO(b)) as source:
            im=ImageOps.exif_transpose(source).convert('RGB')
        if list(im.size)!=row['dimensions']:
            return row,None,'Размер оригинала изменился'
        out=BytesIO()
        im.save(out,'WEBP',quality=88,method=4)
        return row,out.getvalue(),''
    except Exception as exc:
        return row,None,type(exc).__name__

def jread(path):
    return json.loads(Path(path).read_text())

def jwrite(path,value):
    Path(path).write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n')

def bf(kind,key):
    h=0
    units=key.encode('utf-16-le')
    for i in range(0,len(units),2):
        h=(31*h + int.from_bytes(units[i:i+2],'little')) & 0xFFFFFFFF
    return f'data/products/{kind}-{h%64:02x}.json'

wallfile='data/catalog-wallpaper.json'
artfile='data/catalog-art-panno.json'
metafile='data/catalog-collections.json'
wall=jread(wallfile)
art=jread(artfile)
metas=jread(metafile)
wallby={r['id']:r for r in wall}
artby={r['brand']+':'+r['sku']:r for r in art}
metaby={r['id']:r for r in metas}
buckets={}
candidate=[]
for r in rows:
    if 'breeze' in (r['collection']+' '+str(r.get('collectionId'))).casefold() or not re.fullmatch(r'[0-9a-f]{16}\.webp',r['asset']):
        raise ValueError('Manifest outside requested scope')
    if r['brand']=='CoDe':
        if r['collection'] not in {'Fabula','Flora'} or r['width']<=0 or r['height']<=0:raise ValueError(r['sku'])
        key='CoDe:'+r['sku']
        if key in artby: continue
        path=bf('art',key)
    else:
        key=r['id']
        p=wallby.get(key)
        if not p or p['collectionId']!=r['collectionId'] or p['sku'].casefold()!=r['sku'].casefold():raise ValueError(key)
        if p.get('img'):continue
        if not re.fullmatch(r'[a-z0-9-]+',r['collectionId']):raise ValueError(key)
        path=bf('wallpaper',key)
    if path not in buckets:buckets[path]=jread(path)
    candidate.append((r,key,path))

hits={'wall':0,'art':0}
report.parent.mkdir(parents=True,exist_ok=True)
with report.open('w',encoding='utf-8-sig',newline='') as fp:
    table=csv.writer(fp,delimiter=';')
    table.writerow(['Коллекция','Артикул','Ширина','Высота','Результат','Источник'])
    # Batches bound the number of decoded images retained in memory.
    with ThreadPoolExecutor(max_workers=8) as pool:
        for at in range(0,len(candidate),24):
            batch=candidate[at:at+24]
            for (record,key,bucket_path),(r,encoded,error) in zip(batch,pool.map(obtain,[x[0] for x in batch])):
                assert record==r
                w,h=r['dimensions']
                if encoded is None:
                    table.writerow([r['collection'],r['sku'],w,h,error,r['image_url']])
                    continue
                bucket=buckets[bucket_path]
                if r['brand']=='CoDe':
                    if key in bucket['products']:raise ValueError(key)
                    asset=f"img/panno/code/{r['collection'].lower()}/{r['asset']}"
                    size=' × '.join(str(r[x]).replace('.',',') for x in ('width','height'))+' м'
                    summary={'brand':'CoDe','sku':r['sku'],'title':r['collection']+' '+r['sku'],
                             'kind':'Фотопанно','collection':r['collection'],'img':asset,'photos':[asset],'url':r['source']}
                    art.append(summary)
                    item={**summary,'sourceImage':asset,'specifications':{'Размер полотна':size},'description':'Размер полотна '+size+'.'}
                    bucket['products'][key]=[item,[]]
                    hits['art']+=1
                else:
                    card=wallby[key]
                    item=bucket['products'][key][0]
                    if item.get('img'):raise ValueError('Different list and detail data '+key)
                    asset=f"img/wallpaper/imported/{r['collectionId']}/{r['asset']}"
                    for p in (card,item):
                        p['img']=asset
                        p['thumbnail']=asset
                        if r.get('specs'):
                            p['specs']={**r['specs'],**p.get('specs',{})}
                            if not p.get('material') and r['specs'].get('Вид обоев'):p['material']=r['specs']['Вид обоев']
                    m=metaby[r['collectionId']]
                    if not m.get('cover') and min(w,h)>=900:
                        m['cover']=asset
                        if not m.get('texture'):m['texture']=asset
                    hits['wall']+=1
                path=Path(asset)
                path.parent.mkdir(parents=True,exist_ok=True)
                path.write_bytes(encoded)
                if min(w,h)<900:table.writerow([r['collection'],r['sku'],w,h,'Меньшая сторона ниже 900 px',r['image_url']])
            print(f'Обработано {at+len(batch)}/{len(candidate)} · сохранено {sum(hits.values())}',flush=True)
if not sum(hits.values()):raise RuntimeError('No verified images saved')
for fn,value in [(wallfile,wall),(artfile,art),(metafile,metas),*buckets.items()]:
    jwrite(fn,value)
tag='catalog-photos-20261219-b'
def change(fn,pattern,repl,required=True):
    p=Path(fn)
    contents,n=re.subn(pattern,repl,p.read_text(),count=1)
    if required and n!=1: raise ValueError(fn+' cache tag')
    p.write_text(contents)
change('catalog-start.js',r"('art-panno': ')[^']+",r'\g<1>'+tag)
change('catalog-start.js',r"(const version = \{[^}\n]*\bwallpaper: ')[^']+",r'\g<1>'+tag)
change('catalog-start.js',r"(collections: ')[^']+",r'\g<1>'+tag)
change('catalog.html',r'(catalog-start\.js\?v=)[^"\']+',r'\g<1>'+tag)
change('product-data.js',r"(type === 'wallpaper' \? ')[^']+' : '[^']+",r'\g<1>'+tag+"' : '"+tag)
for p in ('fresco.html','wallpaper.html'):
    change(p,r'(product-data\.js\?v=)[^"\']+',r'\g<1>'+tag)
(report.parent/'result.json').write_text(json.dumps({'applied':hits,'attempted':len(candidate)}))
print('Итог',hits,flush=True)

