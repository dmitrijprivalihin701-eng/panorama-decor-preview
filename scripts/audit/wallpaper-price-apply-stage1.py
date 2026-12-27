#!/usr/bin/env python3
"""Apply verified results to a checked-out staging branch, keeping all other records unchanged."""
import argparse, collections, json, re, shutil
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('report',type=Path);ap.add_argument('--root',type=Path,default=Path('.'));ap.add_argument('--backup',type=Path,required=True);a=ap.parse_args()
root=a.root;backup=a.backup
report=[json.loads(line) for line in a.report.open(encoding='utf-8')]
rem={r['id']:r for r in report if r['status']=='Снят с производства'}
prices={r['id']:r for r in report if r['status']=='Подтверждено' and isinstance(r.get('price'),(int,float)) and r['price']>0 and r.get('unit')=='рулон'}
assert not rem.keys() & prices.keys()
if not rem and not prices:
 print('No confirmed changes; nothing modified');raise SystemExit(0)
def load(p):return json.loads((root/p).read_text(encoding='utf-8'))
def put(p,obj):
 orig=root/p;target=backup/p;target.parent.mkdir(parents=True,exist_ok=True)
 if target.exists():raise RuntimeError('Backup already exists: '+str(target))
 shutil.copy2(orig,target);orig.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
def positive(x):
 m=re.match(r'^\s*(?:от\s+)?([\d\s]+(?:[.,]\d{1,2})?)\s*₽',str(x or ''),re.I)
 return bool(m and float(re.sub(r'\s','',m[1]).replace(',','.'))>0)
def identity(row,r):return all(str(row.get(k))==str(r[k]) for k in ('id','brand','collection','sku'))
def update(row,r):
 assert identity(row,r), (row.get('id'),'identity mismatch')
 if positive(row.get('retailPrice')) or positive(row.get('supplierPrice')):raise RuntimeError('Price already exists: '+row['id'])
 value=r['price'];label=f'{value:,.2f}'.replace(',',' ').replace('.',',').removesuffix(',00')+' ₽ / рулон'
 row['supplierPrice']=label;row['showReferencePrices']=True
 # Clear a non-price retail label that would mask the verified price.
 if row.get('retailPrice') and not positive(row['retailPrice']):row.pop('retailPrice')
 row['priceSource']=r['source'];row['priceCheckedAt']=r['checked_at']
p=Path('data/catalog-wallpaper.json');old=load(p);index={row['id']:row for row in old};assert all(k in index for k in rem|prices)
for k,r in rem.items():assert identity(index[k],r)
for k,r in prices.items():update(index[k],r)
new=[row for row in old if row['id'] not in rem]
# Build every change in memory and validate before touching files.
changes={p:new};seen_removed=set();seen_priced=set()
for full in (root/'data/products').glob('wallpaper-*.json'):
 p=full.relative_to(root);doc=load(p);products=doc['products'];related=doc['related'];changed=False
 for k in list(products):
  if k in rem:
   assert identity(products[k][0],rem[k]);del products[k];seen_removed.add(k);changed=True
  elif k in prices:
   update(products[k][0],prices[k]);seen_priced.add(k);changed=True
 mapping={};new_related=[]
 for i,r in enumerate(related):
  if r.get('id') not in rem:mapping[i]=len(new_related);new_related.append(r)
 if len(new_related)!=len(related):
  for v in products.values():v[1]=[mapping[i] for i in v[1] if i in mapping]
  doc['related']=new_related;changed=True
 if changed:changes[p]=doc
assert seen_removed==set(rem),(seen_removed,set(rem));assert seen_priced==set(prices)
p=Path('data/catalog-extra-wallpaper.json');extra=load(p)
if any(k in extra for k in rem):changes[p]={k:v for k,v in extra.items() if k not in rem}
p=Path('data/catalog-collections.json');collections_data=load(p);counts=collections.Counter((r['brand'],r['collectionId']) for r in new);affected={(index[k]['brand'],index[k]['collectionId']) for k in rem};changed=False
for c in collections_data:
 key=(c['brand'],c['id'])
 if key not in affected:continue
 c['count']=counts[key];changed=True
 if c['count']:
  candidate=next(r for r in new if (r['brand'],r['collectionId'])==key)
  if c.get('texture') in {index[k].get('thumbnail') for k in rem} or c.get('cover') in {index[k].get('thumbnail') for k in rem}:
   c['texture']=candidate.get('thumbnail') or candidate.get('img');c['cover']=c['texture']
# Preserve metadata/index route with zero count rather than promoting deleted products.
if changed:changes[p]=collections_data
assert len(old)-len(new)==len(rem)
for p,obj in changes.items():put(p,obj)
# Bust existing browser caches without altering layout or unrelated data.
for filename in ('catalog-start.js','product-data.js'):
 p=Path(filename); f=root/p
 if not f.exists():continue
 old_text=f.read_text(encoding='utf-8');new_text=old_text.replace("wallpaper: 'catalog-photos-20261219-e'", "wallpaper: 'stage1-price-20261228-1', 'extra-wallpaper': 'stage1-price-20261228-1'").replace("collections: 'fresco-catalog-20261219'","collections: 'stage1-price-20261228-1'").replace("type === 'wallpaper' ? 'catalog-photos-20261219-e'","type === 'wallpaper' ? 'stage1-price-20261228-1'")
 if old_text!=new_text:
  target=backup/p;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,target);f.write_text(new_text,encoding='utf-8')
for p in root.glob('*.html'):
 old_text=p.read_text(encoding='utf-8');new_text=re.sub(r'((?:catalog-start|product-data)\.js)(?:\?v=[^\"\']*)?(?=[\"\'])',r'\1?v=stage1-price-20261228-1',old_text)
 if old_text!=new_text:
  target=backup/p.name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target);p.write_text(new_text,encoding='utf-8')
print(json.dumps({'before':len(old),'after':len(new),'removed':len(rem),'prices_added':len(prices),'modified_files':list(map(str,changes))},ensure_ascii=False,indent=2))
