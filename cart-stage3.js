(() => {
 'use strict';
 const $=id=>document.getElementById(id),api=window.PanoramaCartDemo;if(!api)return;
 const key='panorama-cart-demo-confirmation-v1', carriers={'Деловые Линии':'Деловые Линии','ПЭК':'ПЭК','СДЭК':'СДЭК',other:'Другая транспортная компания',help:'Подбор менеджером'};
 let snap=null;try{snap=JSON.parse(sessionStorage.getItem(key)||'null');}catch{}
 const hasSnapshot=snap&&Array.isArray(snap.rows)&&typeof snap.id==='string'&&/^DEMO-[A-Z0-9]{1,12}$/.test(snap.id)&&Number.isFinite(Date.parse(snap.date));
 if(!hasSnapshot){snap={rows:api.readRows(),id:'DEMO-EXAMPLE',date:new Date().toISOString(),method:'pickup',carrier:null,destination:null};}
 const rows=api.normalize(snap.rows),t=api.totals(rows);
 $('confirmation-empty').hidden=rows.length!==0;$('confirmation-content').hidden=!rows.length;
 if(!rows.length)return;
 $('demo-order-id').textContent=snap.id;$('demo-date').textContent=new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeZone:'Asia/Krasnoyarsk'}).format(new Date(snap.date));
 $('order-count').textContent='Позиций: '+rows.length;
 const qty=(r,p)=>r.qty+' '+(r.id==='wallpaper'?'рул.':r.id==='fresco'?'полотно / шт.':r.id==='bamboo'?'пан.':'шт.');
 for(const r of rows){
   const p=api.products[r.id],line=document.createElement('article');line.className='confirmation-line';
   const image=document.createElement('img');image.src=r.id==='fresco'&&r.color!==1?'img/factura/panels/118/colors/'+String(r.color).padStart(2,'0')+'.webp':p.image;image.alt=p.title;image.loading='lazy';
   const info=document.createElement('div'),title=document.createElement('h3'),meta=document.createElement('p'),features=document.createElement('p'),price=document.createElement('p');title.textContent=p.title;meta.textContent=p.brand+' · '+p.sku+' · '+qty(r,p);
   features.textContent=r.id==='fresco'?r.width+' × '+r.height+' см · '+r.texture+' · Цвет '+r.color:r.id==='bamboo'?'1220 × 3000 мм · '+r.thickness+' мм':r.id==='wallpaper'?'10,05 × 1,06 м · Флизелиновые':'2950 × 150 × 8 мм';
   info.append(title,meta,features);if(r.install){const mount=document.createElement('p');mount.className='confirmation-install';mount.textContent='Монтаж · по запросу';info.append(mount);}
   price.className='confirmation-line-price';price.textContent=api.money(api.calculate(r).line);line.append(image,info,price);$('confirmation-lines').append(line);
 }
 const method=['pickup','courier','carrier'].includes(snap.method)?snap.method:'pickup';
 const carrier=Object.hasOwn(carriers,snap.carrier)?carriers[snap.carrier]:'Подбор менеджером';
 $('receive-summary').textContent=method==='pickup'?'Самовывоз из шоурума':method==='courier'?'Курьерская доставка':carrier+(snap.destination==='terminal'?' · терминал / пункт выдачи':' · до адреса');
 $('receive-detail').textContent=method==='pickup'?'Красногорск, ТЦ «Балтия», 27-й км Новорижского шоссе, владение 2. Ежедневно с 10:00 до 20:00.':'Дата, время, адрес и стоимость будут согласованы менеджером.';
 $('goods').textContent=api.money(t.gross);$('discount').textContent=t.discount?'−'+api.money(t.discount):'0 ₽';$('services').textContent=t.services?t.services+' поз. · по запросу':'Не выбраны';$('delivery-cost').textContent=method==='pickup'?'Не требуется':'Уточнит менеджер';$('total').textContent=api.money(t.total);
})();