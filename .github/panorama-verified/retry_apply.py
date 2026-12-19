from base64 import b64encode
from collections import Counter
import csv
from gzip import compress
from hashlib import sha1
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit
from PIL import Image

root=Path(sys.argv[1])
wallfile=Path('data/catalog-wallpaper.json')
metafile=Path('data/catalog-collections.json')

def read(path):
    return json.loads(path.read_text())
def write(path,value):
    path.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n')

wall=read(wallfile)
metas=read(metafile)
products={r['id']:r for r in wall}
metaby={r['id']:r for r in metas}
scope={r['id']:r for r in read(root/'scope.json')}
records={r['title']:r for r in scope.values()}
source_rows=list(map(json.loads,(root/'results.jsonl').read_text().splitlines())) if (root/'results.jsonl').exists() else []
log=list(map(json.loads,(root/'collections.jsonl').read_text().splitlines()))
buckets={}
applied=[]
missing=[]
for row in source_rows:
    sc=scope[row['collectionId']]
    supplier=urlsplit(sc['url']).hostname
    data_url=urlsplit(row['source'])
    sku=row['sku']
    aid=row.get('asset')
    assert sc['title']==row['collection'] and sc['brand']==row['brand']
    prefixes=tuple(sc.get('product_prefixes') or [sc['product_prefix']])
    assert data_url.scheme=='https' and data_url.hostname==supplier and data_url.path.startswith(prefixes), row['source']
    assert re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{1,39}',sku)
    if not aid:
        missing.append({'brand':row['brand'],'collection':row['collection'],'sku':sku,'source':row['source']})
        continue
    assert re.fullmatch(r'[a-z0-9-]+',sc['id']) and re.fullmatch(r'[a-f0-9]{16}\.webp',aid)
    image_url=urlsplit(row['image_url'])
    permitted_photo_hosts={supplier}
    if sc['id']=='wiganford-sanderiana':
        permitted_photo_hosts.add('solo-oboi.ru')
    assert image_url.hostname in permitted_photo_hosts and image_url.scheme=='https',row['image_url']
    upstream=root/'media'/aid
    with Image.open(upstream) as im:
        im.load()
        assert im.format=='WEBP' and list(im.size)==row['dimensions'],aid
    key=row['id'] or sc['id']+'-'+sku
    old=products.get(key)
    if old and old.get('img'):
        continue
    assert old is not None or sc.get('new'),key
    if old:
        assert old['collectionId']==sc['id'] and old['sku'].casefold().replace('_','-')==sku.casefold().replace('_','-'),key
    code=0
    units=key.encode('utf-16-le')
    for offset in range(0,len(units),2):
        code=(31*code+int.from_bytes(units[offset:offset+2],'little')) & 0xFFFFFFFF
    bucket_path=Path(f'data/products/wallpaper-{code%64:02x}.json')
    if bucket_path not in buckets:
        buckets[bucket_path]=read(bucket_path)
    bucket=buckets[bucket_path]['products']
    img=f"img/wallpaper/imported/{sc['id']}/{aid}"
    dst=Path(img)
    dst.parent.mkdir(parents=True,exist_ok=True)
    data=upstream.read_bytes()
    dst.write_bytes(data)
    if old is None:
        assert key not in bucket,key
        card={'id':key,'sku':sku,'title':sc['title']+' '+sku,'brand':sc['brand'],'kind':'Рулонные обои',
              'collection':sc['title'],'collectionId':sc['id'],'url':row['source'],'collectionUrl':sc['url']}
        if row.get('size'):
            card['size']=row['size']
        wall.append(card)
        products[key]=card
        item=card.copy()
        bucket[key]=[item,[]]
    else:
        card=old
        item=bucket[key][0]
        assert not item.get('img'),key
    specs=row.get('specs',{})
    for current in (card,item):
        current['img']=img
        current['thumbnail']=img
        if specs:
            current['specs']={**specs,**current.get('specs',{})}
            if specs.get('Вид обоев') and not current.get('material'):
                current['material']=specs['Вид обоев']
    if sc['id'] not in metaby:
        new_group={'id':sc['id'],'name':sc['title'],'title':sc['title'],'brand':sc['brand'],'count':0,'url':sc['url']}
        metas.append(new_group)
        metaby[sc['id']]=new_group
    group=metaby[sc['id']]
    if old is None:
        group['count']+=1
    if not group.get('cover') and min(row['dimensions'])>=900:
        group['cover']=img
        if not group.get('texture'):
            group['texture']=img
    applied.append({k:row[k] for k in ('sku','source','collection','collectionId','brand','image_url','dimensions','asset')} |
                   {'id':key,'photo_blob':sha1(f'blob {len(data)}\0'.encode()+data).hexdigest(),'new':old is None})
report={'applied':applied,'missing':missing,'collections':log}
write(root/'retry-audit.json',report)
print('Итог поиска:', dict(Counter(r['collection'] for r in applied)),flush=True)
token=b64encode(compress(json.dumps(report,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)).decode()
for i in range(0,len(token),3000):
    print(f'PANORAMA_AUDIT {i} {token[i:i+3000]}',flush=True)
if not applied:
    raise RuntimeError('No verified photographs')
for path,data in ((wallfile,wall),(metafile,metas),*buckets.items()):
    write(path,data)
for fname in ('catalog-start.js','catalog.html','product-data.js','fresco.html','wallpaper.html'):
    path=Path(fname)
    data=path.read_text()
    assert 'catalog-photos-20261219-c' in data, fname
    path.write_text(data.replace('catalog-photos-20261219-c','catalog-photos-20261219-d'))
