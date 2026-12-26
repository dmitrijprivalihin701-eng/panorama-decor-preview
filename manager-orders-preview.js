(() => {
'use strict';
const api=window.PanoramaCartDemo;if(!api)return;
const $=id=>document.getElementById(id),KEY='panorama-manager-orders-demo-v1',SNAP='panorama-cart-demo-confirmation-v1';
const clone=v=>JSON.parse(JSON.stringify(v)),money=n=>api.money(n),now=()=>new Date().toISOString();
const dateText=v=>{try{return new Intl.DateTimeFormat('ru-RU',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Krasnoyarsk'}).format(new Date(v));}catch{return '—';}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statuses={accepted:'Заказ принят',checking:'Проверяем наличие',clarify:'Требуется уточнение',partial:'Частично в наличии',waiting:'Ожидается поступление',confirmed:'Наличие подтверждено',delivery:'Рассчитываем доставку',invoice:'Счёт выставлен — ожидает оплаты',paid:'Заказ оплачен',preparing:'Готовим к отправке',sent:'Заказ отправлен / готов к самовывозу',received:'Заказ получен',cancelled:'Заказ отменён',refund:'Возврат средств'};
const archived=s=>['received','cancelled','refund'].includes(s);
const allowed={accepted:['checking','clarify','cancelled'],checking:['confirmed','partial','clarify','waiting','delivery','cancelled'],clarify:['checking','waiting','cancelled'],partial:['checking','confirmed','delivery','waiting','cancelled'],waiting:['checking','cancelled'],confirmed:['delivery','clarify','cancelled'],delivery:['confirmed','clarify','cancelled'],invoice:['paid','checking','cancelled'],paid:['preparing','refund'],preparing:['sent','refund'],sent:['received','refund'],received:['refund'],cancelled:[],refund:[]};
const carrierNames={'Деловые Линии':'Деловые Линии','ПЭК':'ПЭК','СДЭК':'СДЭК',other:'Другая компания',help:'',null:''};
const methodNames={pickup:'Самовывоз',courier:'Курьерская доставка',carrier:'Транспортная компания'};
function snapshot(){
 try{const x=JSON.parse(sessionStorage.getItem(SNAP)||'null');if(x&&Array.isArray(x.rows)&&/^DEMO-[A-Z0-9]{1,12}$/.test(x.id)&&Number.isFinite(Date.parse(x.date)))return x;}catch{}
 return {id:'DEMO-0001',date:now(),rows:api.readRows(),method:'pickup',carrier:null,destination:null};
}
function fromSnapshot(s){
 const method=Object.hasOwn(methodNames,s.method)?s.method:'pickup';
 return {id:s.id,date:s.date,status:'accepted',method,carrier:Object.hasOwn(carrierNames,s.carrier)?carrierNames[s.carrier]:'',destination:s.destination==='terminal'?'terminal':'address',
  items:api.normalize(s.rows).map(row=>({row,availability:'unknown',qty:row.qty,service:row.install?'pending':'none'})),shipping:method==='pickup'?0:null,serviceCost:null,discount:0,deliveryDate:'',tracking:'',comment:'',approval:false,invoice:null,history:[{date:now(),text:'Демонстрационный заказ появился в списке. Реальный заказ не создан.'}]};
}
function initial(){const s=snapshot();if(!api.normalize(s.rows).length)s.rows=api.normalize([{id:'wallpaper',qty:3,install:false},{id:'fresco',qty:1,width:240,height:270,texture:'Премиум текстиль',color:1,install:true},{id:'bamboo',qty:4,thickness:5,install:false}]);const o=fromSnapshot(s);
 const archive=fromSnapshot({id:'DEMO-ARCHIVE',date:new Date(Date.now()-86400000).toISOString(),rows:[{id:'wallpaper',qty:1,install:false}],method:'pickup'});archive.status='cancelled';archive.history.push({date:now(),text:'Тестовый заказ отменён.'});return [o,archive];}
function validOrder(o){return o&&typeof o.id==='string'&&/^DEMO-[A-Z0-9]{1,12}$/.test(o.id)&&Object.hasOwn(statuses,o.status)&&Object.hasOwn(methodNames,o.method)&&Array.isArray(o.items)&&o.items.every(x=>x&&x.row&&Object.hasOwn(api.products,x.row.id)&&Number.isFinite(x.qty))&&Array.isArray(o.history);}
let orders;try{const data=JSON.parse(localStorage.getItem(KEY)||'null');orders=Array.isArray(data)&&data.length&&data.every(validOrder)?data:initial();}catch{orders=initial();}
let selected=orders.find(o=>!archived(o.status))?.id||orders[0].id,filter='active',draft=null,savedFingerprint='';
function persist(){try{localStorage.setItem(KEY,JSON.stringify(orders));}catch{}}
function price(n){return Number.isSafeInteger(n)&&n>=0;}
function compute(o){
 const estimated=o.items.reduce((a,x)=>a+api.calculate(x.row).line,0);
 const goods=o.items.reduce((a,x)=>a+Math.round(api.calculate(x.row).line*x.qty/x.row.qty),0);
 const unresolved=o.items.some(x=>x.availability==='unknown'||!['confirmed','partial','missing'].includes(x.availability)||x.availability==='confirmed'&&x.qty!==x.row.qty||x.availability==='missing'&&x.qty!==0||x.availability==='partial'&&(x.qty<=0||x.qty>=x.row.qty)||x.row.install&&(x.service==='pending'||x.service==='approved'&&x.qty===0));
 const mounting=o.items.some(x=>x.row.install&&x.service==='approved'&&x.qty>0);
 const service=mounting?o.serviceCost:0,shipping=o.method==='pickup'?0:o.shipping;
 const subtotal=goods+(price(service)?service:0)+(price(shipping)?shipping:0),discount=price(o.discount)?o.discount:0;
 const ready=!unresolved&&goods>0&&price(service)&&price(shipping)&&price(o.discount)&&discount<=subtotal;
 return {estimated,goods,mounting,service,shipping,discount,subtotal,total:Math.max(0,subtotal-discount),ready,unresolved};
}
const fingerprint=o=>JSON.stringify([o.items.map(x=>[x.availability,x.qty,x.service]),o.shipping,o.serviceCost,o.discount,o.deliveryDate,o.carrier,o.tracking,o.comment]);
function statusClass(s){return ['received','paid','sent','confirmed'].includes(s)?'done':['accepted','invoice','clarify'].includes(s)?'pending':'';}
function statusLabel(s){return statuses[s]||'—';}
function renderList(){
 const q=$('search').value.toLowerCase().trim(),active=orders.filter(o=>!archived(o.status));
 $('active-count').textContent=active.length;$('check-count').textContent=active.filter(o=>['accepted','checking','clarify','partial','waiting','delivery'].includes(o.status)).length;$('payment-count').textContent=active.filter(o=>o.status==='invoice').length;
 const visible=orders.filter(o=>(filter==='all'||filter==='archive'&&archived(o.status)||filter==='active'&&!archived(o.status))&&(!q||[o.id,'Тестовый покупатель','+7 (000) 000-00-00',...o.items.map(x=>api.products[x.row.id].sku+' '+api.products[x.row.id].title)].join(' ').toLowerCase().includes(q)));
 $('list-count').textContent='Найдено: '+visible.length;
 $('order-list').innerHTML=visible.length?visible.map(o=>'<button type="button" class="order-card '+(o.id===selected?'active':'')+'" data-order="'+esc(o.id)+'"><strong>'+esc(o.id)+'</strong><small>Тестовый покупатель · '+esc(dateText(o.date))+'</small><div class="order-card-bottom"><span class="status '+statusClass(o.status)+'">'+esc(statusLabel(o.status))+'</span><b>'+money(compute(o).estimated)+'</b></div></button>').join(''):'<p class="empty">Заказы не найдены.</p>';
}
function setStatusOptions(o){
 const choices=[o.status,...(allowed[o.status]||[])];$('status-select').innerHTML=choices.map(s=>'<option value="'+s+'">'+statuses[s]+'</option>').join('');$('status-select').value=o.status;
}
const productImage=r=>r.id==='fresco'&&r.color!==1?'img/factura/panels/118/colors/'+String(r.color).padStart(2,'0')+'.webp':api.products[r.id].image;
const variant=r=>r.id==='fresco'?r.width+' × '+r.height+' см · '+r.texture+' · Цвет '+r.color:r.id==='bamboo'?'1220 × 3000 мм · '+r.thickness+' мм':r.id==='wallpaper'?'10,05 × 1,06 м · рулон':'2950 × 150 × 8 мм';
function renderLines(){
 $('lines').innerHTML=draft.items.map((x,i)=>{const r=x.row,p=api.products[r.id];const options=[['unknown','Не проверено'],['confirmed','В наличии'],['partial','Частично в наличии'],['missing','Нет в наличии']].filter(v=>v[0]!=='partial'||r.qty>1);
 return '<article class="product-line" data-index="'+i+'"><img src="'+esc(productImage(r))+'" alt="'+esc(p.title)+'"><div><h3>'+esc(p.title)+'</h3><div class="product-meta">'+esc(p.brand)+' · '+esc(p.sku)+' · '+esc(variant(r))+'</div><div class="product-meta">Запрошено: '+r.qty+' · '+money(api.calculate(r).line)+'</div></div><div class="product-actions"><label>Наличие<select data-field="availability">'+options.map(([k,label])=>'<option value="'+k+'" '+(x.availability===k?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label>Подтверждено<input data-field="qty" type="number" step="1" min="0" max="'+r.qty+'" value="'+x.qty+'" '+(x.availability==='partial'?'':'disabled')+'></label><div class="product-money" data-line-money>'+money(Math.round(api.calculate(r).line*x.qty/r.qty))+'</div></div>'+(r.install?'<div class="product-service"><span>Монтаж запрошен</span><select data-field="service" aria-label="Подтвердить монтаж"><option value="pending" '+(x.service==='pending'?'selected':'')+'>Не проверено</option><option value="approved" '+(x.service==='approved'?'selected':'')+'>Подтверждён</option><option value="declined" '+(x.service==='declined'?'selected':'')+'>Не согласован</option></select></div>':'')+'</article>';}).join('');
}
function updateTotals(){
 if(!draft)return;const t=compute(draft);
 $('estimate').textContent=money(t.estimated);$('confirmed-goods').textContent=money(t.goods)+(t.unresolved?' (предв.)':'');$('service-summary').textContent=t.mounting?(price(t.service)?money(t.service):'Уточнить'):'Не выбрано / не подтверждено';
 $('delivery-summary').textContent=price(t.shipping)?money(t.shipping):'Уточнить';$('discount-summary').textContent=t.discount?'−'+money(t.discount):'0 ₽';$('final-total').textContent=t.ready?money(t.total):'Не подтверждена';
 const ready=t.ready&&draft.approval&&!archived(draft.status);
 $('quote-warning').textContent=!t.ready?'Для итоговой цены проверьте наличие, количество, монтаж, доставку и скидку.':!draft.approval?'Согласуйте итоговые условия с покупателем перед формированием счёта.':'Условия согласованы в тестовом режиме.';
 $('issue-invoice').disabled=!(ready||draft.invoice)||archived(draft.status);
 $('issue-invoice').textContent=draft.invoice?'Посмотреть демо-счёт':'Сформировать демо-счёт';
 $('invoice-title').textContent=draft.invoice?draft.invoice.id+' · '+money(draft.invoice.total):'Счёт не выставлен';
 $('invoice-description').textContent=draft.invoice?'Только демонстрация, без отправки и оплаты.':'После проверки товаров и согласования цены.';
}
function loadDetail(id){
 const o=orders.find(x=>x.id===id);if(!o)return;selected=id;draft=clone(o);savedFingerprint=fingerprint(o);
 $('order-detail').hidden=false;$('detail-empty').hidden=true;$('detail-title').textContent='Заказ '+o.id;$('detail-date').textContent=dateText(o.date);$('current-status').textContent=statusLabel(o.status);$('current-status').className='status '+statusClass(o.status);
 $('detail-name').textContent='Тестовый покупатель';$('detail-phone').textContent='+7 (000) 000-00-00';$('detail-email').textContent='test@example.com';
 $('detail-method').textContent=methodNames[o.method]+(o.method==='carrier'&&o.carrier?' · '+o.carrier:'');$('detail-address').textContent=o.method==='pickup'?'Шоурум, ТЦ «Балтия»':o.destination==='terminal'&&o.method==='carrier'?'Тестовый пункт выдачи':'Тестовый адрес (без персональных данных)';
 $('shipping').value=o.shipping===null?'':o.shipping/100;$('shipping').disabled=o.method==='pickup';$('service-cost').value=o.serviceCost===null?'':o.serviceCost/100;$('extra-discount').value=o.discount/100;
 $('delivery-date').value=o.deliveryDate;$('carrier').value=o.carrier;$('carrier').disabled=o.method!=='carrier';$('tracking').value=o.tracking;$('tracking').disabled=o.method!=='carrier';$('comment').value=o.comment;$('client-approval').checked=o.approval;
 setStatusOptions(o);renderLines();$('history').innerHTML=o.history.slice().reverse().map(e=>'<div class="history-item"><span>'+esc(dateText(e.date))+'</span><p>'+esc(e.text)+'</p></div>').join('');
 $('save-feedback').textContent='';$('save-feedback').className='feedback';updateTotals();renderList();
}
function changed(){
 if(fingerprint(draft)!==savedFingerprint){draft.approval=false;$('client-approval').checked=false;draft.invoice=null;if(['invoice','paid','preparing','sent'].includes(draft.status)){$('status-select').value=draft.status;}}
 updateTotals();
}
$('lines').addEventListener('change',e=>{
 const card=e.target.closest('[data-index]');if(!card||!draft)return;const x=draft.items[Number(card.dataset.index)],f=e.target.dataset.field;
 if(f==='availability'){x.availability=e.target.value;if(x.availability==='confirmed'||x.availability==='unknown')x.qty=x.row.qty;if(x.availability==='missing'){x.qty=0;if(x.row.install)x.service='declined';}if(x.availability==='partial')x.qty=Math.max(1,Math.min(x.row.qty-1,x.qty));renderLines();}
 if(f==='qty'){x.qty=Math.max(1,Math.min(x.row.qty-1,Math.trunc(Number(e.target.value)||1)));e.target.value=x.qty;card.querySelector('[data-line-money]').textContent=money(Math.round(api.calculate(x.row).line*x.qty/x.row.qty));}
 if(f==='service')x.service=e.target.value;if(x.qty===0&&x.row.install){x.service='declined';renderLines();}
 changed();
});
function amount(el){if(el.value.trim()==='')return null;const v=Number(el.value);return Number.isFinite(v)&&v>=0&&v<=10000000?Math.round(v*100):null;}
const fields={'shipping':'shipping','service-cost':'serviceCost','extra-discount':'discount','delivery-date':'deliveryDate','carrier':'carrier','tracking':'tracking','comment':'comment'};
for(const [id,k] of Object.entries(fields))$(id).addEventListener('input',()=>{if(!draft)return;draft[k]=['shipping','serviceCost','discount'].includes(k)?amount($(id)):$(id).value;changed();});
$('client-approval').addEventListener('change',()=>{draft.approval=$('client-approval').checked;if(!draft.approval&&draft.status==='invoice')draft.invoice=null;updateTotals();});
function feedback(msg,error=false){$('save-feedback').textContent=msg;$('save-feedback').className='feedback'+(error?' error':'');}
function save(invoice=false){
 if(!draft)return;const o=orders.find(x=>x.id===selected),next=$('status-select').value,t=compute(draft);
 const changedTerms=fingerprint(draft)!==fingerprint(o);
 if(draft.discount===null){feedback('Укажите корректную скидку или 0.',true);return;}
 if(t.discount>t.subtotal){feedback('Скидка не может превышать стоимость заказа.',true);return;}
 if(changedTerms&&['paid','preparing','sent','received','refund'].includes(o.status)){feedback('После оплаты или завершения заказа условия нельзя менять в этом прототипе.',true);return;}
 if(invoice){
   if(!t.ready||!draft.approval||archived(o.status)){feedback('Сначала подтвердите наличие, стоимость и согласование.',true);return;}
   if(!draft.invoice){draft.invoice={id:'DEMO-SCH-'+o.id.slice(5),total:t.total,date:now()};draft.status='invoice';draft.history.push({date:now(),text:'Сформирован демонстрационный счёт на '+money(t.total)+'. Счёт не отправлялся.'});}
 }else{
   if(next!==o.status&&!(allowed[o.status]||[]).includes(next)){feedback('Недопустимый переход статуса.',true);return;}
   if(['confirmed','delivery'].includes(next)&&draft.items.some(x=>x.availability==='unknown')){feedback('Сначала проверьте наличие каждой позиции.',true);return;}
   if(next==='paid'&&(!o.invoice||changedTerms)){feedback('Сначала сформируйте согласованный демо-счёт.',true);return;}
   draft.status=changedTerms&&o.status==='invoice'?'checking':next;
   if(!draft.approval&&o.invoice&&o.status==='invoice'){draft.invoice=null;draft.status='checking';}
   if(draft.status!==o.status)draft.history.push({date:now(),text:'Статус: '+statusLabel(o.status)+' → '+statusLabel(draft.status)});
 }
 if(changedTerms||draft.approval!==o.approval){const before=compute(o),changes=[];draft.items.forEach((x,i)=>{const prev=o.items[i];if(prev.availability!==x.availability||prev.qty!==x.qty||prev.service!==x.service)changes.push(api.products[x.row.id].sku+': наличие '+prev.availability+' → '+x.availability+'; количество '+prev.qty+' → '+x.qty+'; монтаж '+prev.service+' → '+x.service);});for(const [k,label] of Object.entries({shipping:'Доставка',serviceCost:'Монтаж',discount:'Скидка',deliveryDate:'Дата',carrier:'Перевозчик',tracking:'Трек-номер',comment:'Комментарий'})){if(o[k]!==draft[k])changes.push(label+': '+(['shipping','serviceCost','discount'].includes(k)?(price(o[k])?money(o[k]):'не указано')+' → '+(price(draft[k])?money(draft[k]):'не указано'):(o[k]||'—')+' → '+(draft[k]||'—')));}draft.history.push({date:now(),text:'Изменены условия заказа. Товары: '+money(before.goods)+' → '+money(t.goods)+'. Итог: '+(before.ready?money(before.total):'не подтверждён')+' → '+(t.ready?money(t.total):'не подтверждён')+'. Согласование: '+(draft.approval?'да':'нет')+'.'+(changes.length?'\n'+changes.join('\n'):'')});}
 if(!invoice&&!changedTerms&&draft.approval===o.approval&&draft.status===o.status){feedback('Изменений нет.');return;}
 orders[orders.indexOf(o)]=clone(draft);persist();loadDetail(selected);feedback(invoice?'Демо-счёт сформирован.':'Изменения сохранены в тестовом браузере.');
 if(invoice&&draft.invoice){$('invoice-content').textContent=draft.invoice.id+' на сумму '+money(draft.invoice.total)+'. Заказ '+draft.id+'.';$('invoice-dialog').showModal();}
}
$('save-order').addEventListener('click',()=>save());$('issue-invoice').addEventListener('click',()=>{if(draft?.invoice){$('invoice-content').textContent=draft.invoice.id+' на сумму '+money(draft.invoice.total)+'. Заказ '+draft.id+'.';$('invoice-dialog').showModal();}else save(true);});
$('close-invoice').addEventListener('click',()=>$('invoice-dialog').close());
$('search').addEventListener('input',renderList);
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('secondary',b!==btn);b.setAttribute('aria-pressed',String(b===btn));});renderList();}));
$('order-list').addEventListener('click',e=>{const b=e.target.closest('[data-order]');if(b)loadDetail(b.dataset.order);});
$('import-demo').addEventListener('click',()=>{const s=snapshot();if(!api.normalize(s.rows).length){feedback('Демонстрационная корзина пуста.',true);return;}const o=orders.find(x=>x.id===s.id);if(!o){orders.unshift(fromSnapshot(s));persist();}loadDetail(s.id);feedback(o?'Этот демонстрационный заказ уже в списке.':'Демо-заказ загружен из корзины.');});
$('reset-demo').addEventListener('click',()=>{if(!window.confirm('Сбросить все изменения в демонстрационных заказах?'))return;orders=initial();persist();loadDetail(orders[0].id);feedback('Демо-заказы восстановлены.');});
renderList();loadDetail(selected);
})();