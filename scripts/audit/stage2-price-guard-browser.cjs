const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const viewport of [{width:1280,height:900},{width:393,height:852}]){
   const page=await browser.newPage({viewport});
   let request;
   await page.route('**/api/request.php',async route=>{
     request=route.request().postData();
     const id=request.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0];
     await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({accepted:true,id})});
   });
   // A local preview of the actual storefront; all submissions are intercepted.
   const origin='http://127.0.0.1:8765/';
   await page.goto(origin+'wallpaper.html?id=bigi-5064-1');
   await page.waitForFunction(()=>typeof shopCanOrder==='function' && !document.getElementById('panel').hidden);
   assert.equal(await page.locator('#panel-add').evaluate(e=>e.hidden),false);
   await page.evaluate(()=>{const status=document.createElement('p');putInShopCart({href:'wallpaper.html?id=bigi-5064-1',title:'Bigi 5064-1',sku:'5064-1',unitAmount:5800,priceLabel:'5 800 ₽ / рулон'},status,2);});
   assert.equal(await page.evaluate(()=>readShopCart()[0].quantity),2);
   await page.goto(origin+'wallpaper.html?id=bernardo-bartalucci-barros-84295-6');
   await page.waitForFunction(()=>typeof shopCanOrder==='function' && !document.getElementById('panel').hidden);
   assert.equal(await page.locator('#panel-add').evaluate(e=>e.hidden),true);
   await page.locator('#panel-request').click();
   const dialog=page.locator('dialog.shop-price-request');
   await dialog.waitFor({state:'visible'});
   assert.match(await dialog.innerText(),/84295-6/);
   await dialog.locator('[name=name]').fill('PANORAMA TEST');
   await dialog.locator('[name=phone]').fill('+70000000000');
   await dialog.locator('[name=pd_consent]').check();
   await dialog.getByRole('button',{name:'Отправить заявку'}).click();
   await dialog.getByText('Спасибо за оставленную заявку!',{exact:false}).waitFor();
   assert.match(request,/84295-6/);assert.match(request,/pd_consent/);
   await page.goto(origin+'fresco.html?brand=Affresco&sku=ID139691');
   await page.waitForFunction(()=>typeof shopCanOrder==='function' && !!document.querySelector('.fresco-quote-only'));
   assert.equal(await page.locator('#fresco-request [value=cart]').count(),0);
   assert.equal(await page.locator('#fresco-request [value=quote]').evaluate(e=>e.hidden),false);
   await page.evaluate(()=>{const status=document.createElement('p');putInShopCart({href:'fresco.html?brand=Affresco&sku=ID139691',title:'TEST',sku:'ID139691',unitAmount:5000},status);});
   assert.equal(await page.evaluate(()=>readShopCart().length),1);
   console.log('PASS actual product pages, modal with intercepted API, desktop/mobile:',viewport.width);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
