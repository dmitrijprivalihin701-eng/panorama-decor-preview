from base64 import b64decode
from concurrent.futures import ThreadPoolExecutor
from gzip import decompress
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import sys
import time
from urllib.parse import urljoin, urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from lxml import html
from PIL import Image, ImageOps

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

root=Path(sys.argv[1])
media=root/'media'
media.mkdir(exist_ok=True)
rows=json.loads(decompress(b64decode((root/'manifest.json.gz.b64').read_bytes(),validate=True)))
Image.MAX_IMAGE_PIXELS=45_000_000

def read(url,timeout):
    request=Request(url,headers={'User-Agent':'Mozilla/5.0'})
    with build_opener(NoRedirect()).open(request,timeout=timeout) as response:
        return response.read(12*1024*1024+1)

def decode(raw):
    with Image.open(BytesIO(raw)) as im:
        return ImageOps.exif_transpose(im).convert('RGB')

def preferred_sanderiana(row, fallback):
    official='https://solo-oboi.ru/catalog/wiganford_sanderiana_'+row['sku']+'/'
    try:
        page=html.fromstring(read(official,7))
        titles=page.xpath('//h1')
        expected='Wiganford Сандериана '+row['sku']
        if not titles or not ' '.join(titles[0].text_content().split()).endswith(expected):
            return fallback,row['image_url']
        paths=page.xpath("//meta[@property='og:image']/@content | //a[contains(@href,'/upload/')]/@href | //*[@itemprop='image']/@src")
    except Exception:
        return fallback,row['image_url']
    best=(fallback,row['image_url'])
    for path in list(dict.fromkeys(paths))[:5]:
        address=urljoin(official,path)
        p=urlsplit(address)
        if p.scheme!='https' or p.hostname!='solo-oboi.ru' or p.port is not None or not p.path.startswith('/upload/'):
            continue
        try:
            candidate=decode(read(address,7))
        except Exception:
            continue
        if min(candidate.size)>min(best[0].size):
            best=candidate,address
        if min(candidate.size)>=900:
            break
    return best

def download(row):
    url=row['image_url']
    parsed=urlsplit(url)
    assert parsed.scheme=='https' and parsed.hostname in {'oboi-ma.ru','solo-oboi.ru','otdelkino.ru'} and parsed.port is None
    assert parsed.username is None and not parsed.password and parsed.path.startswith('/f/product/' if parsed.hostname=='oboi-ma.ru' else '/upload/')
    assert re.fullmatch(r'[0-9a-f]{16}\.webp',row['asset'])
    outcome=dict(row)
    for retry in range(2):
        try:
            original=read(url,12)
            assert sha256(original).hexdigest()==row['source_sha256'],row['source']
            normalized=decode(original)
            assert list(normalized.size)==row['dimensions']
            if row['brand']=='Wiganford' and parsed.hostname=='otdelkino.ru' and re.fullmatch(r'630\d{3}',row['sku']):
                normalized,image_url=preferred_sanderiana(row,normalized)
                outcome.update(image_url=image_url,dimensions=list(normalized.size))
            normalized.save(media/row['asset'],'WEBP',quality=88,method=4)
            return outcome
        except Exception as error:
            if retry:
                outcome.pop('asset')
                outcome['quality']=type(error).__name__
                return outcome
            time.sleep(1)

with (root/'results.jsonl').open('w',encoding='utf-8') as output:
    with ThreadPoolExecutor(max_workers=8) as pool:
        for i,row in enumerate(pool.map(download,rows),1):
            output.write(json.dumps(row,ensure_ascii=False)+'\n')
            if i%50==0:
                print(f'Проверено {i}/{len(rows)}',flush=True)
