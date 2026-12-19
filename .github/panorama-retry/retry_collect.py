import asyncio
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit

import httpx
from lxml import html
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
MEDIA = ROOT/'media'
CACHE = ROOT/'cache'
for folder in (MEDIA,CACHE):
    folder.mkdir(exist_ok=True)
SCOPE = json.loads((ROOT/'scope.json').read_text())
PRODUCTS = json.loads((ROOT/'products.json').read_text())
KNOWN=(ROOT/'published.json')
PUBLISHED=set(json.loads(KNOWN.read_text())) if KNOWN.exists() else {'alessandro-allori-bodega-R95002-1'}
TOKEN = 'contains(concat(" ",normalize-space(@class)," "),$token)'
FIELDS = {'Основа','Покрытие','Вид обоев','Цвет','Рисунок','Длина','Ширина','Раппорт',
          'Подгон в рулоне (cм)','Тип обоев','Год','Стиль','Тон','Страна','Помещение'}
ORIGINAL = re.compile(r'^(?:pre_|preview_slide_|big_)',re.I)
ALLOWED={'oboi-ma.ru','golden-decor.ru','solo-oboi.ru'}
POOL = asyncio.Semaphore(12)
DETAILS = asyncio.Semaphore(9)
LISTINGS = asyncio.Semaphore(4)
PAUSED=set()

async def fetch(client,url):
    host = urlsplit(url).hostname
    if host not in ALLOWED:
        raise ValueError('Другой хост поставщика')
    target = CACHE/hashlib.sha256(url.encode()).hexdigest()
    if target.exists():
        return target.read_bytes()
    if host in PAUSED:
        raise ValueError('Поставщик временно ограничил запросы')
    async with POOL:
        async with client.stream('GET',url,follow_redirects=False) as res:
            if res.status_code in (401,403,429):
                PAUSED.add(host)
            res.raise_for_status()
            if urlsplit(str(res.url)).hostname not in ALLOWED:
                raise ValueError('Перенаправление на другой хост')
            result=bytearray()
            async for block in res.aiter_bytes():
                result.extend(block)
                if len(result)>12*1024*1024:
                    raise ValueError('Ответ больше 12 МБ')
    target.write_bytes(result)
    return bytes(result)

def sku_key(text):
    return str(text).casefold().strip().replace('_','-')

def source_photo(url):
    parent, name = url.rsplit('/',1)
    return parent+'/'+ORIGINAL.sub('',name)

def is_supplier_photo(src):
    p=urlsplit(src)
    return p.hostname in ALLOWED and '/f/product/' in p.path

def text(el):
    return ' '.join(el.text_content().split())

def parse_cards(page,page_url,scope):
    products={}
    known=PRODUCTS.get(scope['id'],{})
    for node in page.xpath('//div['+TOKEN+']',token=' js-product '):
        name=node.xpath('.//span['+TOKEN+']',token=' product--name-span ')
        href=node.xpath('.//a['+TOKEN+']/@href',token=' js-product-url ')
        if not name or not href:
            continue
        url=urljoin(page_url,href[0])
        if '/oboi/' not in url or urlsplit(url).hostname!='oboi-ma.ru' or not urlsplit(url).path.startswith(scope['product_prefix']):
            continue
        name_parts=text(name[0]).split()
        if not name_parts:
            continue
        sku=name_parts[-1]
        if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{1,39}',sku):
            continue
        key=sku_key(sku)
        if key not in known:
            key=sku_key(urlsplit(url).path.rstrip('/').rsplit('/',1)[-1])
        if not scope.get('new') and key not in known:
            continue
        record=known.get(key)
        if record and (record['photo'] or record['id'] in PUBLISHED):
            continue
        photos=[urljoin(url,x) for x in node.xpath('.//div['+TOKEN+']//img/@src',token=' preview-slider__img-container ')]
        size=' '.join(x.strip() for x in node.xpath('.//*['+TOKEN+']/text()',token=' product--size ') if x.strip())
        products[sku_key(sku)] = {'source':url,'sku':sku,'scope':scope['url'],'collection':scope['title'],
                                 'collectionId':scope['id'],'id':record['id'] if record else None,
                                 'brand':scope['brand'],'size':size,
                                 'photos':list(dict.fromkeys(x for x in photos if is_supplier_photo(x)))}
    return products

def supplier_specs(document):
    out={}
    for row in document.xpath('//table['+TOKEN+']//tr',token=' product-card--params-list '):
        cells=row.xpath('./td|./th')
        if len(cells)!=2:
            continue
        key=text(cells[0]).rstrip(':')
        if key in FIELDS:
            val=' '.join(' '.join(x.split()) for x in cells[1].xpath('./text()|./span/text()|./a/text()') if x.strip())
            if val:
                out[key]=val
    return out

def get_image(data):
    with Image.open(BytesIO(data)) as im:
        im.load()
        return ImageOps.exif_transpose(im).convert('RGB')

def solo_photos(page, address):
    paths=page.xpath("//meta[@property='og:image']/@content | //a[contains(@href,'/upload/')]/@href | //*[@itemprop='image']/@src")
    found=[]
    for path in paths:
        url=urljoin(address,path)
        parsed=urlsplit(url)
        if parsed.scheme=='https' and parsed.hostname=='solo-oboi.ru' and parsed.path.startswith('/upload/') and re.search(r'\.(?:png|jpe?g|webp)$',parsed.path,re.I):
            found.append(url)
    return found

async def process(client,row):
    async with DETAILS:
        sources = [source_photo(url) for url in row['photos']]
        try:
            page=html.fromstring(await fetch(client,row['source']))
            row['specs']=supplier_specs(page)
            if row['brand']=='Wiganford':
                sources=solo_photos(page,row['source'])
                specs=page.xpath("//div[normalize-space(text())='Материал:']/following-sibling::*[1]/text()")
                if specs:
                    row['specs']={'Вид обоев':specs[0].strip()}
            originals=[urljoin(row['source'],x) for x in page.xpath('//a[@data-group="product-gallery"]/@href')]
            sources=[u for u in originals if is_supplier_photo(u)]+sources
        except Exception as exc:
            row['metadata_error']=str(exc) or type(exc).__name__
        row['photos']=[]
        best=None
        for url in dict.fromkeys(sources+[source for source in row.pop('listing_fallback',[])]):
            try:
                im=await asyncio.to_thread(get_image,await fetch(client,url))
            except Exception:
                continue
            if min(im.size)<100:
                continue
            if best is None or min(im.size)>min(best[1].size):
                best=url,im
            if min(im.size)>=900:
                break
        if best:
            url, im=best
            row['image_url']=url
            row['dimensions']=im.size
            stem=hashlib.sha256((row['scope']+'|'+row['sku']).encode()).hexdigest()[:16]
            row['asset']=stem+'.webp'
            row['quality']='размер подходит' if min(im.size)>=900 else 'меньшая сторона ниже 900 px'
            await asyncio.to_thread(im.save,MEDIA/row['asset'],'WEBP',quality=88,method=4)
        else:
            row['quality']='оригинал недоступен'
        return row

async def collection(client,scope):
    async with LISTINGS:
        url=scope['url']
        if urlsplit(url).hostname=='solo-oboi.ru':
            url='https://solo-oboi.ru/catalog/kollektsiya/sanderiana/'
            products={}
            errors=[]
            try:
                page=html.fromstring(await fetch(client,url))
                links=page.xpath('//a/@href')
                for target in links:
                    href=urljoin(url,target)
                    match=re.fullmatch(r'https://solo-oboi\.ru/catalog/wiganford_sanderiana_(\d{6})/',href)
                    if match:
                        sku=match.group(1)
                        if sku in PRODUCTS.get(scope['id'],{}) and PRODUCTS[scope['id']][sku]['photo']:
                            continue
                        products[sku]={'source':href,'sku':sku,'scope':scope['url'],'collection':scope['title'],
                            'collectionId':scope['id'],'id':None,'brand':scope['brand'],'size':'','photos':[]}
            except Exception as exc:
                errors.append(str(exc) or type(exc).__name__)
            return scope,products,errors
        if urlsplit(url).hostname!='oboi-ma.ru':
            try:
                raw=await fetch(client,url)
                name=hashlib.sha256(url.encode()).hexdigest()[:16]
                (ROOT/(name+'.html')).write_bytes(raw)
                return scope,{},['Страница сохранена для отдельного разбора поставщика']
            except Exception as exc:
                return scope,{},[str(exc) or type(exc).__name__]
        products={}
        pending=[url]
        visited=set()
        errors=[]
        path=urlsplit(url).path
        while pending:
            address=pending.pop(0)
            if address in visited: continue
            visited.add(address)
            try:
                page=html.fromstring(await fetch(client,address))
                found=parse_cards(page,address,scope)
                products.update(found)
                for href in page.xpath('//a/@href'):
                    follow=urljoin(address,href).split('#',1)[0].split('?',1)[0]
                    if urlsplit(follow).hostname=='oboi-ma.ru' and re.fullmatch(re.escape(path)+r'\d+/',urlsplit(follow).path) and follow not in visited and follow not in pending:
                        pending.append(follow)
            except Exception as exc:
                errors.append(address+' '+(str(exc) or type(exc).__name__))
        return scope,products,errors

async def main():
    existing=set()
    result_file=ROOT/'results.jsonl'
    if result_file.exists():
        for line in result_file.read_text().splitlines():
            try:
                entry=json.loads(line)
                if entry.get('asset'):existing.add((entry['scope'],entry['sku']))
            except ValueError:
                continue
    chosen = set(os.environ.get('PANORAMA_COLLECTIONS','').split('|')) - {''}
    scopes=sorted((x for x in SCOPE if not chosen or x['title'] in chosen),key=lambda x:(x['brand']!='Alessandro Allori',x['title']!='Bodega'))
    tasks=[]
    async with httpx.AsyncClient(proxy=os.environ.get("HTTPS_PROXY"), timeout=httpx.Timeout(9,connect=5),limits=httpx.Limits(max_connections=12,max_keepalive_connections=10),headers={'User-Agent':'Mozilla/5.0'}) as client:
        listing_tasks=[asyncio.create_task(collection(client,s)) for s in scopes]
        with (ROOT/'collections.jsonl').open('a') as ls, result_file.open('a') as out:
            async def complete(row):
                try:
                    result=await process(client,row)
                except Exception as exc:
                    result={**row,'quality':'ошибка обработки','error':str(exc) or type(exc).__name__}
                out.write(json.dumps(result,ensure_ascii=False)+'\n')
                out.flush()
            for task in asyncio.as_completed(listing_tasks):
                scope, rows, errors=await task
                ls.write(json.dumps({'scope':scope,'candidates':len(rows),'errors':errors},ensure_ascii=False)+'\n')
                ls.flush()
                print('Коллекция',scope['title'],'к обработке',len(rows),'сбоев',len(errors),flush=True)
                for row in rows.values():
                    if (row['scope'],row['sku']) not in existing:
                        tasks.append(asyncio.create_task(complete({**row,'listing_fallback':list(row['photos'])})))
            await asyncio.gather(*tasks)
    print('Завершено',len(tasks),flush=True)

if __name__=='__main__':
    asyncio.run(main())

