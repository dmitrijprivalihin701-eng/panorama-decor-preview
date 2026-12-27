"""Read-only inventory audit, run from site repository root after scripts/audit/export.cjs."""
import argparse, csv, json, concurrent.futures as cf, collections, io, os, re, threading, time
from pathlib import Path
from urllib.parse import urlsplit, unquote
from PIL import Image, ImageStat, ImageOps, ImageFilter

ap=argparse.ArgumentParser()
ap.add_argument('--partial',action='store_true',help='Local copy lacks full image folder; missing local file is unverified')
ap.add_argument('--remote',action='store_true')
ap.add_argument('--summarize-only',action='store_true')
ap.add_argument('--output',default='catalog-audit-output')
args=ap.parse_args()
out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
records=[json.loads(line) for line in Path('audit-reports/records.jsonl').open()]
Image.MAX_IMAGE_PIXELS=80_000_000
def clean(v):return v if isinstance(v,str) and v.strip() else ''
def price(v):
    m=re.match(r'^(?:от\s+)?([\d\s]+(?:[,.]\d{1,2})?)\s*₽',str(v or ''),re.I)
    return float(re.sub(r'\s','',m.group(1)).replace(',','.')) if m else 0
def num(v): return isinstance(v,(int,float)) and not isinstance(v,bool) and v>0
def photo_refs(r):
    i=r['list'];d=r['d'] or {}; primary=clean(i.get('img'))
    thumb=clean(i.get('thumbnail'))
    if not thumb and primary.startswith(('img/wallpaper/','img/factura/panels/','img/panels-new-wall/')):
        thumb='img/catalog-thumbnails/'+primary[4:]
    if not thumb and primary.startswith('img/room-reform/samples/'):
        m=re.match(r'img/room-reform/samples/([^/?]+)',primary)
        if m:thumb='img/room-reform/thumbs/'+m.group(1)+'?v=rr-photo-20261226-3'
    photos=[clean(v) for v in d.get('photos',[]) if clean(v)]
    if r['type']=='art':
        panno=r.get('sub')=='panno'
        gallery=photos or [clean(d.get('largeImage')) or clean(d.get('img'))]
        source=clean(d.get('sourceImage')) or next((v for v in gallery if re.search(r'[_-]preview[_.]',v,re.I)),'')
        if d.get('kind')=='Панно Lines' and d.get('img'):gallery=[d['img'],source,*gallery]
        elif panno and source and not d.get('patternImage'):gallery=[source,*gallery]
    elif r['type']=='wallpaper':gallery=photos+[clean(d.get('img'))]
    else:gallery=photos or [clean(d.get('img')) or primary]
    gallery=[v for v in gallery if v]
    if primary:
        listing=list(dict.fromkeys(v for v in [thumb,primary,clean(i.get('imageBackup'))] if v))
    else:listing=[]
    detail=list(dict.fromkeys(v for v in [*gallery,clean(d.get('imageBackup')),clean(d.get('img')),primary] if v))
    return primary, listing, detail
def price_state(r):
    i=r['list'];d=r['d'] or {};t=r['type']
    label=d.get('retailPrice') or (d.get('supplierPrice') if d.get('showReferencePrices') or t in ('panel','profile') else '') or ''
    label_price=price(label)
    variants=[s for s in r.get('swatches',[]) if isinstance(s,dict) and not s.get('unavailable')]
    rated=sum(bool(num(s.get('price')) or price(s.get('retailPrice'))) for s in variants)
    factory=any(any(len(row)>=3 and num(row[2]) for row in (o.get('factoryPanelPricing') or {}).get('sizes',[])) for o in d.get('colorOptions',[]) if isinstance(o,dict))
    if t=='wallpaper':
        has=bool(label_price)
    elif t=='art':
        has=bool(label_price or (d.get('showReferencePrices') and rated) or factory)
    else:
        has=bool(label_price or num(d.get('supplierUnitPrice')) or r.get('rates'))
    return ('Цена/тариф есть' if has else 'По запросу',label,rated,len(variants),factory)
def image_info(data):
    with Image.open(data) as im:
        im=ImageOps.exif_transpose(im); w,h=im.size
        im.thumbnail((400,400))
        g=im.convert('RGB').convert('L'); hist=g.histogram(); total=sum(hist)
        pct=lambda lo,hi:sum(hist[lo:hi+1])/max(1,total)*100
        med=ImageStat.Stat(g).median[0]; contrast=ImageStat.Stat(g).stddev[0]
        edge=g.filter(ImageFilter.FIND_EDGES)
        detail=ImageStat.Stat(edge.crop((2,2,edge.width-2,edge.height-2))).stddev[0] if min(edge.size)>4 else 0
        white=pct(250,255); light=pct(245,255); dark=pct(0,5)
        flags=[]
        if max(w,h)<600 or min(w,h)<320:flags.append('низкое разрешение')
        if white>=80 and contrast<18:flags.append('возможный пересвет/пустой белый кадр')
        elif light>=55 and contrast<18:flags.append('очень светлый кадр — проверить')
        if dark>=80 and contrast<18:flags.append('очень тёмный кадр — проверить')
        if detail<2 and contrast<12:flags.append('слабая детализация/однотонность — проверить')
        return dict(status='ok',w=w,h=h,white=round(white,2),light=round(light,2),median=med,contrast=round(contrast,2),detail=round(detail,2),flags='; '.join(flags))
def result(status,reason=''):return dict(status=status,reason=str(reason)[:180])
local=threading.local()
host_locks=collections.defaultdict(lambda:threading.BoundedSemaphore(3))
raw_lock=threading.BoundedSemaphore(8)
def check(url):
    u=urlsplit(url)
    if not u.scheme and not u.netloc:
        p=Path(unquote(u.path).lstrip('/'))
        if not p.is_file():return result('unverified' if args.partial else 'missing_local','нет файла в рабочей копии' if args.partial else 'нет файла в дереве GitHub')
        try:return image_info(p)
        except Exception as e:return result('decode_error',e)
    if not args.remote:return result('unverified','внешняя ссылка не скачана')
    if u.scheme!='https' or not u.hostname:return result('invalid_url','неподдерживаемая ссылка')
    # Only public product-image sources from the catalogue; never follow arbitrary destinations.
    allowed={'raw.githubusercontent.com','affresco.ru','rfresco.ru','creativille.ru','static.ortograf.ru','alltowall.ru','roomreform.ru','ffactura.ru','static.tildacdn.com','content.disignum.it','panoramawalldecor.ru'}
    if u.hostname not in allowed:return result('unverified','другой домен: '+u.hostname)
    import requests
    if not hasattr(local,'session'):local.session=requests.Session()
    lock=raw_lock if u.hostname=='raw.githubusercontent.com' else host_locks[u.hostname]
    with lock:
        try:
            with local.session.get(url,timeout=(8,30),stream=True,allow_redirects=False,headers={'User-Agent':'PanoramaDecor-CatalogQualityAudit/1.0'}) as resp:
                if resp.status_code in (404,410):return result('missing_http',resp.status_code)
                if resp.status_code!=200:
                    if resp.status_code==429:time.sleep(min(60,max(10,int(resp.headers.get('Retry-After','15')) if resp.headers.get('Retry-After','').isdigit() else 15)))
                    return result('unverified','HTTP '+str(resp.status_code))
                b=bytearray()
                for chunk in resp.iter_content(65536):
                    b.extend(chunk)
                    if len(b)>25_000_000:return result('unverified','размер файла больше 25 МБ')
            try:return image_info(io.BytesIO(b))
            except Exception as e:return result('decode_error',e)
        except Exception as e:return result('unverified',type(e).__name__)
def writecsv(name,rows,fields):
    with (out/name).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');w.writeheader()
        for r in rows:w.writerow(r)
photos=[photo_refs(r) for r in records]
urls=sorted({u for main, listing, detail in photos for u in [main,*listing,*(detail[:1])] if u})
# Audit primary catalogue image including thumbnail and backup plus first gallery image;
# check remaining gallery alternatives only when required to establish absence.
cache={}
cachefile=out/'media.jsonl'
if cachefile.exists():
    for line in cachefile.open():
        try:u,v=json.loads(line);cache[u]=v
        except ValueError:pass
def run_urls(items):
    if args.summarize_only:return
    items=[u for u in items if u not in cache]
    # Grouping by host is avoided so each supplier's concurrency stays low.
    import random
    random.Random(20261227).shuffle(items)
    with cf.ThreadPoolExecutor(max_workers=28) as pool, cachefile.open('a',encoding='utf-8',buffering=1) as f:
        jobs={pool.submit(check,u):u for u in items}
        for n,job in enumerate(cf.as_completed(jobs),1):
            u=jobs[job];v=job.result();cache[u]=v
            f.write(json.dumps([u,v],ensure_ascii=False)+'\n')
            if n%500==0:print('Images checked:',n,'/',len(items),flush=True)
run_urls(urls)
bad={'missing_local','missing_http','decode_error','invalid_url'}
extra=sorted({u for _,_,d in photos if d and cache.get(d[0],{}).get('status') in bad for u in d[1:]})
run_urls(extra)
def verdict(candidates):
    if not candidates:return 'Нет ссылки'
    statuses=[cache.get(u,{}).get('status','unverified') for u in candidates]
    if 'ok' in statuses:return 'Фото подтверждено'
    if all(s in bad for s in statuses):return 'Все проверенные варианты недоступны'
    return 'Не подтверждено'
rows=[];counts=collections.defaultdict(collections.Counter)
catnames={'wallpaper':'Обои','art':'Фрески / панно','panel':'Панели','profile':'Комплектующие'}
for r,(main,listing,detail) in zip(records,photos):
    i=r['list'];d=r['d'] or {};category=catnames[r['type']];brand=i.get('brand') or '—';collection=i.get('collection') or '—'
    state,label,priced,variant_count,factory=price_state(r)
    first=cache.get(main,{})
    detail_main=detail[0] if detail else '';detail_stats=cache.get(detail_main,{})
    lver=verdict(listing);dver=verdict(detail)
    flags='; '.join(dict.fromkeys(filter(None,[first.get('flags'),detail_stats.get('flags')])))
    row={'Категория':category,'Бренд':brand,'Коллекция':collection,'Артикул':i.get('sku'),'Название':i.get('title'),'Карточка':'https://panoramawalldecor.ru/'+i['href'],'Цена':state,'Текст цены':label,'Цена вариантов':priced,'Вариантов':variant_count,'Фабричные размеры':int(factory),'Главное фото':main,'Статус главного':first.get('status','no_reference'),'Фото в каталоге':lver,'Первое фото карточки':detail_main,'Статус первого':detail_stats.get('status','no_reference'),'Фото карточки':dver,'Ширина':first.get('w',''),'Высота':first.get('h',''),'Белые пиксели %':first.get('white',''),'Контраст':first.get('contrast',''),'Флаги качества':flags,'Причина':first.get('reason','')}
    rows.append(row)
    for k in [(category,brand,collection),(category,'ВСЕ','ВСЕ'),('ВСЕ','ВСЕ','ВСЕ')]:
        c=counts[k];c['Всего']+=1;c['Цена есть']+=state=='Цена/тариф есть';c['Цена по запросу']+=state=='По запросу';c['Нет ссылки']+=not main
        c['Фото каталога подтверждено']+=lver=='Фото подтверждено';c['Фото каталога недоступно']+=lver in ('Нет ссылки','Все проверенные варианты недоступны');c['Фото каталога не проверено']+=lver=='Не подтверждено'
        c['Фото карточки подтверждено']+=dver=='Фото подтверждено';c['Фото карточки недоступно']+=dver in ('Нет ссылки','Все проверенные варианты недоступны');c['Фото карточки не проверено']+=dver=='Не подтверждено'
        c['Главное фото проверено']+=first.get('status')=='ok';c['Качество проверить']+=bool(flags)
fields=list(rows[0]);summary=[dict(zip(['Категория','Бренд','Коллекция'],k),**dict(c)) for k,c in sorted(counts.items())]
writecsv('01_all_products.csv',rows,fields)
writecsv('02_by_collection.csv',summary,list(summary[0]))
writecsv('03_missing_photos.csv',[r for r in rows if r['Фото в каталоге'] in ('Нет ссылки','Все проверенные варианты недоступны') or r['Фото карточки'] in ('Нет ссылки','Все проверенные варианты недоступны')],fields)
writecsv('04_quality_flags.csv',[r for r in rows if r['Флаги качества']],fields)
writecsv('05_price_on_request.csv',[r for r in rows if r['Цена']=='По запросу'],fields)
writecsv('06_unverified_photos.csv',[r for r in rows if r['Фото в каталоге']=='Не подтверждено' or r['Фото карточки']=='Не подтверждено'],fields)
totals={k[0]:dict(v) for k,v in counts.items() if k[1:]==('ВСЕ','ВСЕ')}
(out/'summary.json').write_text(json.dumps({'counts':totals,'media':dict(collections.Counter(v['status'] for v in cache.values())),'partial':args.partial,'remote':args.remote},ensure_ascii=False,indent=2))
print((out/'summary.json').read_text(),flush=True)
