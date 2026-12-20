"""Mount real product components in Chromium in isolated batches. No HTTP, images or form submission."""
import os,json,re,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from collections import defaultdict
out=Path('audit-reports')
groups=defaultdict(list)
for row in map(json.loads,(out/'records.jsonl').open()):
 groups[row['list']['href'].split('?')[0]].append(row)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for file,items in groups.items():
  html=Path(file).read_text()
  body=re.search('<body[^>]*>(.*)</body>',html,re.S)[1]
  body=re.sub('<script.*?</script>','',body,flags=re.S)
  files=re.findall(r'<script src="([^"?]+)',html)
  code='\n'.join(Path(f).read_text() for f in files[:-1])
  last=Path(files[-1]).read_text()
  if file=='fresco.html':
   last="const product=document.getElementById('product'),query=new URLSearchParams(location.search);\n"+last[last.index('function productPriceLabel'):]+"\nshowProduct(frescoInfo(arg),frescoInfo(arg).description,[]);"
  if file=='wallpaper.html':
   last=last[last.index('function wallpaperLink'):]+"\nrenderWallpaperProduct(arg,[]);"
  if file=='room-reform.html':last=last.replace('new URLSearchParams(location.search)','new URLSearchParams(arg.href.split("?")[1])')
  if file=='panel.html':last=last.replace('new URLSearchParams(location.search)','new URLSearchParams(arg.href.split("?")[1])')
  version=hashlib.sha256((html+code+last+json.dumps(items,ensure_ascii=False)).encode()).hexdigest()[:10]
  dest=out/(file+'-'+version+'.jsonl')
  done={x[0] for x in map(json.loads,dest.open())} if dest.exists() else set()
  todo=[r for r in items if r['key'] not in done]
  with dest.open('a') as log:
   for idx in range(0,len(todo),200):
    p=br.new_page()
    p.route('**/*',lambda route:route.fulfill(content_type='text/html',body='<meta http-equiv="Content-Security-Policy" content="img-src \'none\'; media-src \'none\'"><body></body>'))
    p.goto('http://127.0.0.1/'+file)
    p.evaluate("""([html,source,last])=>{window.template=html;window.mount=new Function(source+'\\n return function(arg){'+last+'\\n}')()}""",[body,code,last])
    data=[[r['key'],r['d']] for r in todo[idx:idx+200]]
    result=p.evaluate("""rows=>rows.map(([k,d])=>{try{
        document.body.innerHTML=template;mount(d);
        const box=document.querySelector('#product,#series,#panel');
        const title=document.querySelector('h1')?.textContent;
        const img=document.querySelector('#panel-img,#product-image,#series-cover');
        const price=document.querySelector('#panel-price,#product-price,#series-price-amount')?.textContent;
        return [k,box&&!box.hidden&&title&&img?.getAttribute('src')?'ok':'empty',price];
        }catch(e){return [k,e.message,e.stack.slice(0,200)]}})""",data)
    for r in result:log.write(json.dumps(r,ensure_ascii=False)+'\n')
    p.close();log.flush()
    print(file,idx,sum(r[1]!='ok' for r in result),result[0][:2],flush=True)
    if idx==0 and all(r[1]!='ok' for r in result):break
 br.close()
