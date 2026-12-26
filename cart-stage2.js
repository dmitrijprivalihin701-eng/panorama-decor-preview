(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const api=window.PanoramaCartDemo;
  if(!api)return;
  const rows=api.readRows(),t=api.totals(rows),form=$('delivery-form');
  const getMethod=()=>form.querySelector('input[name="receive-method"]:checked')?.value||'pickup';
  const getCarrier=()=>form.querySelector('input[name="carrier"]:checked')?.value||'help';
  const show=(el,visible)=>{el.hidden=!visible;if(el.matches('fieldset'))el.disabled=!visible;};
  const phoneValid=value=>/^\+?[\d\s()\-]+$/.test(value.trim())&&value.replace(/\D/g,'').length>=10&&value.replace(/\D/g,'').length<=15;
  function refresh(){
    const method=getMethod(),carrier=getCarrier(),hasAddress=method!=='pickup',isCarrier=method==='carrier',terminal=isCarrier&&$('carrier-destination').value==='terminal';
    const other=isCarrier&&carrier==='other';
    show($('pickup-info'),!hasAddress);show($('carrier-fields'),isCarrier);show($('address-fields'),hasAddress);
    show($('other-carrier-field'),other);$('other-carrier').disabled=!other;$('other-carrier').required=other;
    show($('street-fields'),!terminal);$('street-fields').querySelectorAll('input').forEach(el=>{el.disabled=terminal;});
    show($('terminal-field'),terminal);$('terminal').disabled=!terminal;
    const channel=$('contact-channel').value; $('customer-email').required=channel==='email';$('email-required').hidden=channel!=='email';
    const carrierName=carrier==='other'?($('other-carrier').value.trim()||'Другая компания'):carrier==='help'?'Подбор менеджером':carrier;
    $('method-summary').textContent=method==='pickup'?'Самовывоз':method==='courier'?'Курьерская доставка':carrierName+(terminal?' · терминал':' · до адреса');
    $('delivery-cost').textContent=method==='pickup'?'Не требуется':'Уточнит менеджер';
  }
  function todayISO(){const date=new Date();return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
  $('receive-date').min=todayISO();
  const validText=el=>{el.setCustomValidity(!el.disabled&&el.required&&!el.value.trim()?'Заполните это поле.':'');};
  function validate(){
    refresh();const phone=$('customer-phone');
    phone.setCustomValidity(phone.value.trim()&&!phoneValid(phone.value)?'Введите номер телефона от 10 до 15 цифр.':'');
    ['customer-name','city','street','house','other-carrier'].forEach(id=>validText($(id)));
    if(!form.reportValidity())return;
    if(!rows.length)return;
    // Only the demonstration cart and enumerated delivery choices are stored; no personal fields.
    const snapshot={rows,method:getMethod(),carrier:getMethod()==='carrier'?getCarrier():null,destination:getMethod()==='carrier'?$('carrier-destination').value:null,date:new Date().toISOString(),id:'DEMO-'+(globalThis.crypto?.randomUUID?.().slice(0,8)||Math.random().toString(36).slice(2,10)).toUpperCase()};
    try{sessionStorage.setItem('panorama-cart-demo-confirmation-v1',JSON.stringify(snapshot));}catch{}
    location.href='cart-stage3.html?v=1';
  }
  form.addEventListener('change',refresh);
  form.addEventListener('input',e=>{if(typeof e.target.setCustomValidity==='function')e.target.setCustomValidity('');if(e.target.id==='other-carrier')refresh();});
  form.addEventListener('submit',e=>{e.preventDefault();validate();});
  $('confirm-delivery').addEventListener('click',validate);
  $('sample').addEventListener('click',()=>{
    $('customer-name').value='Тестовый Покупатель';$('customer-phone').value='+7 (000) 000-00-00';$('customer-email').value='test@example.com';
    $('city').value='Тестовый город';$('street').value='Тестовая улица';$('house').value='1';
    ['customer-name','customer-phone','city','street','house'].forEach(id=>$(id).setCustomValidity(''));
    refresh();
  });
  const preview=$('order-preview');
  rows.forEach(r=>{const p=api.products[r.id],line=document.createElement('div');line.className='delivery-order-line';
    const img=document.createElement('img');img.src=p.image;img.alt='';line.append(img);
    const copy=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small');title.textContent=p.title;
    const details=r.id==='fresco'?r.width+' × '+r.height+' см · '+r.texture+' · Цвет '+r.color:r.id==='bamboo'?r.thickness+' мм':r.id==='wallpaper'?'Рулоны':'Рейки';
    meta.textContent=r.qty+' шт. · '+details+' · '+api.money(api.calculate(r).line);copy.append(title,meta);line.append(copy);preview.append(line);
  });
  $('goods').textContent=api.money(t.gross);$('discount').textContent=t.discount?'−'+api.money(t.discount):'0 ₽';
  $('services').textContent=t.services?t.services+' поз. · по запросу':'Не выбраны';$('total').textContent=api.money(t.total);
  $('delivery-layout').hidden=!rows.length;$('delivery-empty').hidden=!!rows.length;
  $('confirm-delivery').disabled=!rows.length;refresh();
})();