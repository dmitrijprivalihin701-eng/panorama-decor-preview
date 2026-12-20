from playwright.sync_api import sync_playwright
import json,time,sys,threading,os,shutil,http.server,pathlib
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
root='http://127.0.0.1:%s/'%server.server_port
urls=['index.html','index-minimal.html','catalog.html','catalog.html?category=wallpaper','catalog.html?category=wallpaper&view=collections','catalog.html?category=fresco','catalog.html?category=fresco&view=all','catalog.html?category=bamboo','catalog.html?category=bamboo&line=rr','catalog.html?view=search&q=8004','wallpaper.html?id=bernardo-bartalucci-bigi-plus-5090-1','wallpaper.html?id=loymina-ptica-schastya-ast8-002-1','panel.html?id=dzsp-standart-8004','panel.html?id=gertye-new-wall-4096','panel.html?id=576062071683','room-reform.html?series=silk&sku=P-IS0901','fresco.html?brand=FACTURA&sku=FACTURA-118','fresco.html?brand=Affresco&sku=ID139691','favorites.html','cart.html','showroom.html','wall-art.html','catalog-standart.html']
report={'errors':[],'missing':[],'pages':[],'tests':{}}
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 p=br.new_page(viewport={'width':1280,'height':900})
 p.set_default_timeout(4500)
 p.route('**/*',lambda route:route.continue_() if route.request.url.startswith(root) and route.request.method=='GET' else route.abort())
 p.on('pageerror',lambda e:report['errors'].append([p.url,str(e)]))
 p.on('response',lambda r:report['missing'].append(r.url) if r.status>=400 else None)
 def visit(url):
  p.goto(root+url,wait_until='domcontentloaded')
  if url in ['catalog-standart.html','wall-art.html']:p.wait_for_timeout(650)
  if url.startswith('catalog.html?'):p.wait_for_selector('#catalog-loading[hidden]',state='attached',timeout=15000)
  if url.startswith(('fresco','wallpaper')):p.wait_for_selector('#product:not([hidden]),#panel:not([hidden]),#product-missing:not([hidden]),#panel-missing:not([hidden])',state='attached')
 def run(name,fn):
  try:report['tests'][name]=fn()
  except Exception as e:report['tests'][name]=str(e)[:280]
 def matrix():
  for url in urls:
   start=time.monotonic()
   try:visit(url)
   except Exception as e:report['errors'].append([url,str(e)[:160]])
   elapsed=round(1000*(time.monotonic()-start))
   for w in [320,375,390,430,768,1024,1280,1440,1920]:
    p.set_viewport_size({'width':w,'height':850})
    result=p.evaluate("""async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return [document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('#cards .card').length,document.querySelector('h1')?.innerText,document.querySelector('#count')?.textContent]}""")
    report['pages'].append([url,w,elapsed,*result])
   print(url,elapsed,flush=True)
 if 'quick' not in sys.argv:matrix()
 def rr():
  visit(urls[15]);res=[]
  for n in [81,82,163,164]:
   p.locator('#order-panel-quantity').fill(str(n));res.append(p.locator('[data-panel-total]').text_content())
  p.locator('#series-configurator').evaluate('f=>f.requestSubmit()')
  visit('cart.html');p.reload();res.append(p.locator('#cart-total').text_content())
  p.locator('[data-step="-1"]').click();res.append(p.locator('#cart-total').text_content())
  p.locator('.cart-remove').click();p.locator('#cart-undo-button').click();res.append(p.locator('#cart-total').text_content())
  return res
 def wp():
  visit(urls[10]);p.locator('#wallpaper-favorite').evaluate('b=>b.click()');p.locator('#panel-add').evaluate('b=>b.click()')
  return p.evaluate('()=>[readShopCart().at(-1)?.image,readShopFavorites().at(-1)?.image,parseWallpaperSize({size:"10.05м*1.06м, подгон 64см"})]')
 def filters():
  visit(urls[3]);out=[]
  for name in ['brand','brand','color','style','room','base','coat','priceBand']:
   out.append(p.locator('#filter-fields input[name="'+name+'"]').count())
  out.extend(p.evaluate("""()=>{let t=performance.now();search.value='5064-1';render();let elapsed=performance.now()-t;return [records.length,elapsed,count.textContent]}"""))
  return out
 for name,fn in [('rr',rr),('wp',wp),('filters',filters)]:run(name,fn)
 addon=pathlib.Path(__file__).with_name('scenarios.py')
 if addon.exists() and 'extended' in sys.argv:exec(addon.read_text())
 br.close()
print(report['tests'],report['errors'][:6],len(report['missing']),[r[:2] for r in report['pages'] if r[3]>0][:10])
pathlib.Path(sys.argv[1]).write_text(json.dumps(report,ensure_ascii=False,indent=2))
