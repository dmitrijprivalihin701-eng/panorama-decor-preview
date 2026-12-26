(() => {
  'use strict';
  const KEY = 'panorama-cart-demo-stage1-v1';
  const textures = {'Премиум текстиль':9390,'Премиум флиз грейн':4690,'Скин':4390,'Смарт текстиль':8390,'Эко текстиль':7390,'Эко флизелин':3690};
  const items = {
    wallpaper:{title:'Bigi 5064-6',category:'Обои',brand:'Bernardo Bartalucci',collection:'Bigi',sku:'5064-6',image:'https://raw.githubusercontent.com/dmitrijprivalihin701-eng/panorama-decor-preview/0d6e63a6e720db0a754b724dd74770c7ac9574d6/img/wallpaper/bigi/textures/5064-6.jpg',href:'wallpaper.html?id=bigi-5064-6',unit:'рулон',countLabel:'Рулоны',price:5800},
    fresco:{title:'FOXY',category:'Фрески',brand:'FACTURA',collection:'',sku:'FACTURA-118',image:'img/factura/panels/118/interiors/int-foxy-07-a57f934d7.webp',href:'fresco.html?brand=FACTURA&sku=FACTURA-118',unit:'м²',countLabel:'Полотна'},
    bamboo:{title:'Панель P-IS0901',category:'Бамбуковые панели',brand:'Room Reform',collection:'Имитация шёлка',sku:'P-IS0901',image:'img/room-reform/samples/p-is0901.webp?v=rr-photo-20261226-3',href:'room-reform.html?series=silk&sku=P-IS0901',unit:'панель',countLabel:'Панели'},
    slat:{title:'Рейка 151001',category:'Декоративные рейки',brand:'GERTYE STUDIO',collection:'Реечные панели',sku:'151001',image:'img/panels-slats/slats-798-1.webp',href:'panel.html?id=gertye-slats-798',unit:'шт.',countLabel:'Рейки',price:1500}
  };
  const defaults = () => [{id:'wallpaper',qty:3,install:false},{id:'fresco',qty:1,width:240,height:270,texture:'Премиум текстиль',color:1,install:false},{id:'bamboo',qty:4,thickness:5,install:false},{id:'slat',qty:6,install:false}];
  const integer = (v, min, max, fallback) => Number.isFinite(Number(v)) && v !== '' ? Math.min(max,Math.max(min,Math.round(Number(v)))) : fallback;
  function normalize(rows) {
    if (!Array.isArray(rows)) return defaults();
    const seen=new Set();
    return rows.filter(r=>r && Object.hasOwn(items,r.id) && !seen.has(r.id) && seen.add(r.id)).map(r=>{
      const s={id:r.id,qty:integer(r.qty,1,9999,1),install:!!r.install};
      if(s.id==='fresco'){s.width=integer(r.width,1,10000,240);s.height=integer(r.height,1,10000,270);s.texture=Object.hasOwn(textures,r.texture)?r.texture:'Премиум текстиль';s.color=integer(r.color,1,10,1);}
      if(s.id==='bamboo')s.thickness=Number(r.thickness)===8?8:5;
      return s;
    });
  }
  function calculate(row) {
    const p=items[row.id];
    const area=row.id==='fresco'?row.width*row.height/10000:row.id==='bamboo'?3.66:row.id==='slat'?2.95*.15:0;
    const totalArea=area*row.qty;
    const base=(row.id==='bamboo'?(row.thickness===8?37000:36000):row.id==='fresco'?textures[row.texture]:p.price)*100;
    const pct=row.id==='bamboo'?(totalArea>=600?20:totalArea>=300?10:0):0;
    const unit=Math.round(base*(100-pct)/100);
    const line=row.id==='fresco'?Math.round(unit*totalArea):unit*row.qty;
    const gross=row.id==='fresco'?Math.round(base*totalArea):base*row.qty;
    return {base,unit,line,gross,discount:gross-line,pct,area,totalArea};
  }
  const money = n => (n/100).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽';
  const num = n=>n.toLocaleString('ru-RU',{maximumFractionDigits:4});
  const totals = rows => rows.reduce((a,r)=>{const c=calculate(r);a.gross+=c.gross;a.discount+=c.discount;a.total+=c.line;a.services+=Number(r.install);return a;},{gross:0,discount:0,total:0,services:0});
  if(typeof module!=='undefined'&&module.exports){module.exports={calculate,totals,normalize,defaults};return;}
  const $=id=>document.getElementById(id);
  let rows;try{const v=localStorage.getItem(KEY);rows=v===null?defaults():normalize(JSON.parse(v));}catch{rows=defaults();}
  let undone=null;
  const opened=new Set();
  const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(rows));}catch{}};
  const trash='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg>';
  function spec(r,c){
    if(r.id==='wallpaper')return ['10,05 × 1,06 м','Флизелиновые','Геометрический узор'];
    if(r.id==='fresco')return [r.width+' × '+r.height+' см',num(c.totalArea)+' м²',r.texture,'Цвет '+r.color];
    if(r.id==='bamboo')return ['1220 × 3000 мм',r.thickness+' мм',num(c.totalArea)+' м²'];
    return ['2950 × 150 × 8 мм','Рельефная','Бамбуковое волокно + ПВХ',num(c.totalArea)+' м²'];
  }
  function fields(r){
    if(r.id==='fresco')return '<div class="stage-fields"><label>Ширина, см<input type="number" min="1" max="10000" data-field="width" value="'+r.width+'"></label><label>Высота, см<input type="number" min="1" max="10000" data-field="height" value="'+r.height+'"></label><label>Фактура<select data-field="texture">'+Object.entries(textures).map(([k,v])=>'<option '+(r.texture===k?'selected':'')+' value="'+k+'">'+k+' — '+money(v*100)+'/м²</option>').join('')+'</select></label><label>Цвет<select data-field="color">'+Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'" '+(r.color===i+1?'selected':'')+'>Цвет '+(i+1)+'</option>').join('')+'</select></label></div><p>Размеры одного полотна. Возможность изготовления подтверждает менеджер.</p>';
    if(r.id==='bamboo')return '<div class="stage-fields"><label>Толщина<select data-field="thickness"><option value="5" '+(r.thickness===5?'selected':'')+'>5 мм — 36 000 ₽</option><option value="8" '+(r.thickness===8?'selected':'')+'>8 мм — 37 000 ₽</option></select></label></div><p>Скидка Room Reform: 10% от 300 м², 20% от 600 м².</p>';
    return '<p>Размер и фактура этой позиции фиксированы. Другой вариант можно выбрать в <a href="'+items[r.id].href+'">карточке товара</a>.</p>';
  }
  function render(){
    $('position-count').textContent='Позиций в корзине: '+rows.length;
    $('items').innerHTML=rows.map(r=>{
      const p=items[r.id],c=calculate(r);
      const href=p.href+(r.id==='bamboo'?'&thickness='+r.thickness:'');
      const image=r.id==='fresco'&&r.color!==1?'img/factura/panels/118/colors/'+String(r.color).padStart(2,'0')+'.webp':p.image;
      return '<article class="stage-item" data-id="'+r.id+'"><a class="stage-photo" href="'+href+'"><img src="'+image+'" alt="'+p.title+'" loading="eager"></a><div class="stage-item-info"><div class="stage-top"><div><p class="stage-meta">'+p.category+' · '+p.brand+(p.collection?' · '+p.collection:'')+'</p><h2><a href="'+href+'">'+p.title+'</a></h2><p class="stage-meta">Артикул: '+p.sku+'</p></div><button class="stage-remove" type="button" data-action="remove" aria-label="Удалить '+p.title+'">'+trash+'</button></div><div class="stage-specs">'+spec(r,c).map(v=>'<span>'+v+'</span>').join('')+'</div><button class="stage-link" type="button" data-action="edit" aria-expanded="'+opened.has(r.id)+'">'+(opened.has(r.id)?'Свернуть параметры':'Изменить параметры')+'</button><div class="stage-edit" '+(opened.has(r.id)?'':'hidden')+'>'+fields(r)+'</div><div class="stage-line"><div><span class="stage-unit">'+p.countLabel+'</span><div class="stage-qty"><button type="button" data-action="minus" aria-label="Уменьшить количество '+p.title+'" '+(r.qty===1?'disabled':'')+'>−</button><input type="number" min="1" max="9999" data-field="qty" value="'+r.qty+'" aria-label="Количество '+p.title+'"><button type="button" data-action="plus" aria-label="Увеличить количество '+p.title+'" '+(r.qty===9999?'disabled':'')+'>+</button></div></div><div class="stage-price"><small>'+money(c.unit)+' / '+p.unit+'</small>'+(c.discount?'<span class="stage-saving">Скидка '+c.pct+'% · −'+money(c.discount)+'</span><del>'+money(c.gross)+'</del>':'')+'<strong>'+money(c.line)+'</strong></div></div></div><div class="stage-service"><label class="stage-service-option'+(r.install?' is-selected':'')+'"><input type="checkbox" data-field="install" '+(r.install?'checked':'')+'><span class="stage-service-copy"><span class="stage-service-heading">Дополнительные услуги</span><strong>Добавить монтаж</strong><small>Стоимость по запросу</small></span><span class="stage-service-state" aria-hidden="true">'+(r.install?'Выбрано':'Выбрать')+'</span></label></div></article>';
    }).join('');
    $('empty').hidden=rows.length!==0;
    $('undo').hidden=!undone;
    if(undone)$('undo-text').textContent='Удалено: '+items[undone.row.id].title;
    $('checkout').disabled=!rows.length;
    const t=totals(rows);
    $('goods').textContent=money(t.gross);$('discount').textContent=t.discount?'−'+money(t.discount):'0 ₽';
    $('services').textContent=t.services?t.services+' поз. · по запросу':'Не выбраны';$('total').textContent=money(t.total);
  }
  function change(el) {
    const card=el.closest('[data-id]');if(!card)return;
    const r=rows.find(x=>x.id===card.dataset.id);if(!r)return;
    const field=el.dataset.field;if(!field)return;
    if(field==='qty')r.qty=integer(el.value,1,9999,r.qty);
    if(field==='width'||field==='height')r[field]=integer(el.value,1,10000,r[field]);
    if(field==='texture'&&Object.hasOwn(textures,el.value))r.texture=el.value;
    if(field==='color')r.color=integer(el.value,1,10,r.color);
    if(field==='thickness')r.thickness=Number(el.value)===8?8:5;
    if(field==='install')r.install=el.checked;
    const focused=document.activeElement===el;persist();render();
    const next=$('items').querySelector('[data-id="'+r.id+'"] [data-field="'+field+'"]');if(focused&&next)next.focus({preventScroll:true});
  }
  $('items').addEventListener('change',e=>change(e.target));
  $('items').addEventListener('click',e=>{
    const button=e.target.closest('[data-action]');if(!button)return;
    const id=button.closest('[data-id]').dataset.id,r=rows.find(x=>x.id===id);if(!r)return;
    const act=button.dataset.action;
    if(act==='remove'){undone={row:r,index:rows.indexOf(r)};rows=rows.filter(x=>x!==r);opened.delete(id);persist();render();$('undo-btn').focus();return;}
    if(act==='edit'){opened.has(id)?opened.delete(id):opened.add(id);}
    if(act==='minus'||act==='plus')r.qty=integer(r.qty+(act==='plus'?1:-1),1,9999,r.qty);
    persist();render();const next=$('items').querySelector('[data-id="'+id+'"] [data-action="'+act+'"]');if(next&&!next.disabled)next.focus({preventScroll:true});
  });
  $('undo-btn').addEventListener('click',()=>{if(!undone)return;rows.splice(undone.index,0,undone.row);undone=null;persist();render();});
  const reset=()=>{rows=defaults();undone=null;opened.clear();persist();render();};
  $('reset-demo').addEventListener('click',reset);$('restore-demo').addEventListener('click',reset);
  const dialog=document.createElement('dialog');dialog.className='stage-dialog';dialog.innerHTML='<h2>Корзина готова к проверке</h2><p>Это демонстрационный первый этап. После согласования появится выбор способа доставки и адреса. Реальный заказ не создан.</p><form method="dialog"><button class="stage-primary" type="submit">Вернуться в корзину</button></form>';document.body.append(dialog);
  $('checkout').addEventListener('click',()=>dialog.showModal());
  render();
})();
