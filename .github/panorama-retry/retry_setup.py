import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

shared=Path(sys.argv[1])
source=json.loads((shared/'scope-original.json').read_text())
wall=json.loads(Path('data/catalog-wallpaper.json').read_text())
meta=json.loads(Path('data/catalog-collections.json').read_text())
groups={row['id']:row for row in meta}
brands={'loymina':'Loymina','milassa':'Milassa','sirpi':'Sirpi','decori__decori':'Decori & Decori'}
scopes=[]
products={}
for original in source:
    parsed=urlsplit(original['url'])
    if 'breeze' in (original['title']+' '+parsed.path).casefold():
        raise ValueError(original['title'])
    if parsed.hostname=='golden-decor.ru':
        continue
    info=dict(original)
    if parsed.hostname=='solo-oboi.ru':
        assert original['title']=='Сандериана'
        info.update(id='wiganford-sanderiana', brand='Wiganford',product_prefix='/catalog/wiganford_sanderiana_')
    else:
        match=re.fullmatch(r'/oboi/f/brand-([a-z0-9_]+)/collection_id-([a-z0-9_]+)/',parsed.path)
        if parsed.scheme!='https' or parsed.hostname!='oboi-ma.ru' or not match:
            raise ValueError(original)
        brand_path, line=match.groups()
        product_brand={'ascreation':'a_s_creation','decori__decori':'decori_decori'}.get(brand_path,brand_path)
        info['product_prefix']=f'/{product_brand}/{line}/'
        if not info.get('id'):
            info['brand']=brands[brand_path]
            info['id']=re.sub(r'_+','-',brand_path+'-'+line)
    info['new']=info['id'] not in groups
    scopes.append(info)
    products[info['id']]={}
for row in wall:
    cid=row['collectionId']
    if cid in products:
        key=row['sku'].strip().casefold().replace('_','-')
        products[cid][key]={'id':row['id'],'photo':bool(row.get('img'))}

(shared/'scope.json').write_text(json.dumps(scopes,ensure_ascii=False))
(shared/'products.json').write_text(json.dumps(products,ensure_ascii=False))
