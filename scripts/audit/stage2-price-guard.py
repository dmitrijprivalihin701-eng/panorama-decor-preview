from pathlib import Path
import re,sys
root=Path(sys.argv[1])
def edit(name,fn,optional=False):
 p=root/name
 if optional and not p.exists():return
 s=p.read_text();n=fn(s)
 if n==s: raise RuntimeError('No changes: '+name)
 p.write_text(n)
def sub(s,old,new):
 if old not in s:raise RuntimeError('Missing: '+old[:100])
 return s.replace(old,new,1)
policy=r'''
// Fixed-price order policy: individual murals and indicative/unpriced offers are requests.
function shopCanOrder(item) {
    if (!item || item.available === false || item.requiresQuote === true || item.priceFrom === true ||
        !/^(?:wallpaper|room-reform|panel)\.html\?/i.test(item.href || '') ||
        /(^от\s|по запросу|ориентир|уточнить|рассчитать)/i.test(String(item.priceLabel || '').trim())) return false;
    const price = item.unitAmount;
    return typeof price === 'number' && Number.isFinite(price) && price > 0 && price <= 10000000;
}

function shopRequestPrice(item, details = '', label = 'Узнать стоимость') {
    const dialog = document.createElement('dialog');
    dialog.className = 'shop-quick-order shop-price-request';
    dialog.setAttribute('aria-label', label);
    const form = document.createElement('form');
    form.innerHTML = '<button class="shop-quick-close" type="button" aria-label="Закрыть">×</button><h2></h2><div class="price-request-product"><img alt="" hidden><div><strong></strong><p></p><small></small></div></div><label>Имя<input name="name" autocomplete="given-name" required maxlength="120"></label><label>Телефон<input name="phone" type="tel" autocomplete="tel" required maxlength="35" placeholder="+7"></label><label>Способ связи<select name="method" required><option>Звонок</option><option>Telegram</option><option>Почта</option><option>MAX</option></select></label><label hidden data-contact>Контакт<input name="address" maxlength="120"></label><label>Комментарий (необязательно)<textarea name="comment" maxlength="600" rows="2"></textarea></label><label class="price-request-consent"><input type="checkbox" name="pd_consent" value="yes" required><span>Даю <a href="consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных</a>. <a href="privacy.html" target="_blank" rel="noopener">Политика конфиденциальности</a>.</span></label><p class="shop-quick-error" role="status"></p><button class="shop-quick-submit" type="submit">Отправить заявку</button>';
    const title = item.title || 'Товар';
    form.querySelector('h2').textContent = label;
    form.querySelector('strong').textContent = title;
    const facts = [item.brand, item.collection, item.sku && 'Артикул: '+item.sku].filter(Boolean).join(' · ');
    form.querySelector('.price-request-product p').textContent = facts;
    form.querySelector('.price-request-product small').textContent = details;
    const image = item.image || item.img || item.photos?.[0];
    const picture = form.querySelector('img');
    if (image && /^(?:img\/|https:\/\/)/i.test(image)) {
        picture.src = image; picture.hidden = false; picture.referrerPolicy = 'no-referrer';
        picture.onerror = () => picture.hidden = true;
    }
    const contact = form.querySelector('[data-contact]'), method = form.elements.method, address = form.elements.address;
    function contactFields() {
        const needed = ['Telegram','Почта'].includes(method.value);
        contact.hidden = !needed; address.disabled = !needed; address.required = needed;
        address.type = method.value === 'Почта' ? 'email' : 'text';
        address.placeholder = method.value === 'Telegram' ? '@username' : '';
    }
    method.addEventListener('change', contactFields); contactFields();
    const status = form.querySelector('[role=status]'), send = form.querySelector('[type=submit]');
    let id, sending = false;
    form.querySelector('.shop-quick-close').onclick = () => {if (!sending) dialog.close();};
    dialog.addEventListener('cancel', e => {if (sending) e.preventDefault();});
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (sending || !form.reportValidity()) return;
        const phone = form.elements.phone.value.trim();
        if (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g,''))) {
            status.textContent = 'Проверьте номер телефона.'; return;
        }
        id ||= crypto.randomUUID();
        const body = new FormData(form);
        body.set('request_id', id); body.set('request', 'расчёт стоимости'); body.set('price_request','1');
        const href = item.href || shopProductHref();
        const source = /^\w[\w-]*\.html\?/i.test(href) ? new URL(href,location.href).href : location.href;
        body.set('details', [title, facts, details, item.width && item.height && 'Размер: '+item.width+' × '+item.height+' см; площадь: '+(item.width*item.height/10000).toFixed(2)+' м²', item.texture && 'Фактура: '+item.texture, item.color, 'Карточка: '+source].filter(Boolean).join('\n').slice(0,8000));
        sending = true;send.disabled = true;status.textContent = 'Отправляем заявку…';
        try {
            const response = await fetch('/api/request.php',{method:'POST',headers:{Accept:'application/json'},body});
            const receipt = await response.json();
            if (!response.ok || receipt.accepted !== true || receipt.id !== id) throw Error('Request failed');
            form.replaceChildren();
            const p=document.createElement('p');p.textContent='Спасибо за оставленную заявку! Наш менеджер свяжется с вами в ближайшее время, уточнит стоимость и ответит на ваши вопросы.';
            const close=document.createElement('button');close.type='button';close.className='shop-quick-submit';close.textContent='Закрыть';close.onclick=()=>dialog.close();
            form.append(p,close);
        } catch { status.textContent='Не удалось отправить заявку. Повторите попытку или свяжитесь с менеджером.';send.disabled=false; }
        finally {sending=false;}
    });
    const opener = document.activeElement;
    dialog.append(form);document.body.append(dialog);
    dialog.addEventListener('close',()=>{dialog.remove();opener?.focus();},{once:true});
    dialog.showModal();
}
'''
def shop(s):
 s=sub(s,'function readShopCart() {',policy+'\nfunction readShopCart() {')
 s=sub(s,'return applyVolumePricing(items.filter','const valid = items.filter')
 s=sub(s,'        }));\n    } catch {\n        return [];','        }).filter(shopCanOrder);\n        if (valid.length !== items.length) { try { localStorage.setItem(shopCartKey, JSON.stringify(valid)); } catch {} }\n        return applyVolumePricing(valid);\n    } catch {\n        return [];')
 s=sub(s,'localStorage.setItem(shopCartKey, JSON.stringify(applyVolumePricing(items)));','items = items.filter(shopCanOrder);\n    localStorage.setItem(shopCartKey, JSON.stringify(applyVolumePricing(items)));')
 s=sub(s,'        const price = shopCartUnitPrice(item);\n        if (!price?.amount) continue;', '        if (!shopCanOrder(item)) continue;\n        const price = shopCartUnitPrice(item);\n        if (!price?.amount) continue;')
 s=sub(s,'    const items = readShopCart();\n    if (isReformPanel(item))','    if (!shopCanOrder(item) || !Number.isInteger(quantity) || quantity < 1 || quantity > 9999 || accessories.some(a => !shopCanOrder(a) || !Number.isInteger(a.quantity) || a.quantity < 1 || a.quantity > 9999)) {\n        status.hidden = false; status.textContent = "Для непрайсовых позиций нужен расчёт менеджера."; return false;\n    }\n    const items = readShopCart();\n    if (isReformPanel(item))')
 s=sub(s,'    if (!options.length) {if(details.parentElement!==actions) actions.append(details);return;}','''    const allOptions = options;
    const fixedOptions = options.filter(o=>shopCanOrder(o.line));
    if (!fixedOptions.length && !config.requestItem && !allOptions.length) {if(details.parentElement!==actions) actions.append(details);return;}
    if (!fixedOptions.length) {
        const line = config.requestItem || allOptions[0].line;
        const request = document.createElement('button');request.type='button';request.className='shop-button shop-button-primary';
        request.textContent = line.href?.startsWith('fresco.html?') ? 'Рассчитать стоимость' : 'Узнать стоимость';
        request.onclick=()=>shopRequestPrice(line,'',request.textContent);
        actions.querySelectorAll('a[href*="#fresco-request"],a[href*="#panel-request"],a[href*="#series-request"]').forEach(a=>a.remove());
        actions.append(details,request);return;
    }''')
 s=sub(s,"total.textContent=amount?'Итого: '","form.querySelector('.shop-quick-submit').textContent=shopCanOrder(line)?'Добавить в корзину':'Узнать стоимость';\n        total.textContent=amount?'Итого: '")
 s=sub(s,"        putInShopCart(selected(),status,normalize());","        if (!shopCanOrder(selected())) { const line={...config.requestItem,...selected()}; dialog.close(); shopRequestPrice(line,'Количество: '+normalize());return; }\n        putInShopCart(selected(),status,normalize());")
 return s
edit('shop.js',shop)
def cat(s):
 s=sub(s,"shopAttachQuickCart(details,actions,options,{title:item.title,panels:item.category==='bamboo',disabled:catalogStockBlocksOrder(item)});","shopAttachQuickCart(details,actions,options,{title:item.title,panels:item.category==='bamboo',disabled:catalogStockBlocksOrder(item),requestItem:item.sku ? {...item,image:item.img || item.photos?.[0]} : null});")
 # Art cards previously have no cart control; add request button wherever action is built.
 return s
edit('catalog.js',cat)
def wallpaper(s):
 s=sub(s,'    cart.hidden = catalogStockBlocksOrder(item);','''    const fixed = shopCanOrder({href:wallpaperLink(item),priceLabel:price,unitAmount:amount,priceFrom:from,available:!catalogStockBlocksOrder(item)});
    cart.hidden = !fixed;
    if (!fixed) consult.textContent = 'Узнать стоимость';''')
 s=sub(s,'    cart.addEventListener(\'click\', () => {','''    if (!fixed) consult.addEventListener('click', event => {event.preventDefault();shopRequestPrice({...item,href:wallpaperLink(item)},'Количество рулонов: '+count()+(selectedServices()?' · '+selectedServices():''));});
    cart.addEventListener('click', () => {''')
 return s
edit('wallpaper-product.js',wallpaper)
def fresco(s):
 s=sub(s,"const quoteOnly = info.brand === 'Affresco' && wallArtCategory(info) === 'panno';","const quoteOnly = true; // All wall art is individually calculated.")
 # no special preview-only return, send chosen dimensions directly
 s=sub(s,"if (isPanno && event.submitter?.value === 'quote' && !form.dataset.textureAssistance) {","if (!quoteOnly && isPanno && event.submitter?.value === 'quote' && !form.dataset.textureAssistance) {")
 s=sub(s,"location.href = shopConsultationLink({product: info.title, details: lines.join('\\r\\n'), source: shopProductHref()});","shopRequestPrice({...info,href:shopProductHref(),image:color?.image || info.img || info.photos?.[0],width,height,texture:texture.value,color:color?.label},lines.join('\\n'),'Рассчитать стоимость');")
 return s
edit('fresco.js',fresco)
def panno(s):
 return sub(s,"if (isPanno) cart.remove();\n    else {\n        quote.hidden = true;\n        cart.classList.add('shop-button-primary');\n    }","cart?.remove();\n    quote.hidden = false;")
edit('panno-product.js',panno)
def room(s):
 s=sub(s,'        status.hidden = true;\n    }','''        const fixed = shopCanOrder(panel);
        const button = form.querySelector('button[type="submit"]');
        button.textContent = fixed ? 'В корзину' : 'Узнать стоимость';
        status.hidden = true;
    }''')
 return sub(s,'        putInShopCart({...panel, options: order.serviceLabel() || undefined}, status, order.count(), order.profileCartItems());','''        const accessories=order.profileCartItems();
        if (!shopCanOrder(panel) || accessories.some(a=>!shopCanOrder(a))) {
            shopRequestPrice({...panel,brand:'Room Reform',collection:entry.title},['Количество: '+order.count(),order.serviceLabel(),...accessories.map(a=>[a.title,a.sku,a.quantity].filter(Boolean).join(' · '))].filter(Boolean).join('\\n'));return;
        }
        putInShopCart({...panel, options: order.serviceLabel() || undefined}, status, order.count(), accessories);''')
edit('room-reform.js',room)
def bmb(s):
 # Reuse selected variant; represent uncertain offers as requests.
 s=sub(s,"    addToCart.addEventListener('click', () => {\n        const variant = selectedStandart?.();\n        putInShopCart({","    function currentCartLine() {\n        const variant = selectedStandart?.();\n        return {")
 s=sub(s,"        }, document.getElementById('panel-cart-status'), order?.count() ?? 1, order?.profileCartItems());\n    });","""        };
    }
    function syncPriceAction() {
        if (catalogStockBlocksOrder(item)) return;
        addToCart.textContent = shopCanOrder(currentCartLine()) ? 'В корзину' : 'Узнать стоимость';
    }
    addToCart.addEventListener('click', () => {
        const line=currentCartLine(), accessories=order?.profileCartItems() || [];
        if (!shopCanOrder(line) || accessories.some(a=>!shopCanOrder(a))) {
            shopRequestPrice({...item,...line}, ['Количество: '+(order?.count() ?? 1),order?.serviceLabel(),...accessories.map(a=>[a.title,a.sku,a.quantity].filter(Boolean).join(' · '))].filter(Boolean).join('\\n'));return;
        }
        putInShopCart(line, document.getElementById('panel-cart-status'), order?.count() ?? 1, accessories);
    });
    syncPriceAction();
    document.addEventListener('change',syncPriceAction);""")
 return s
edit('bmb-panel.js',bmb)
# Force eventual browser revalidation of changed files on all affected pages.
for p in root.glob('*.html'):
 s=p.read_text();n=re.sub(r'((?:shop|catalog-start|wallpaper-product|room-reform|bmb-panel|fresco|panno-product)\.js|(?:shop|mini-cart)\.css)(?:\?v=[^"\']*)?(?=["\'])',r'\1?v=price-guard-stage2-20261228',s)
 if n!=s:p.write_text(n)
edit('catalog-start.js',lambda s:re.sub(r"catalog\.js\?v=[^']+",'catalog.js?v=price-guard-stage2-20261228',s))
edit('mini-cart.css',lambda s:s+'''
/* Price request, using the existing storefront palette and modal */
.shop-price-request { max-height: 90dvh; overflow-y:auto; width:min(440px,calc(100% - 24px)); }
.shop-price-request form { display:grid; gap:12px; }
.shop-price-request label { display:grid; gap:5px; font-size:14px; }
.shop-price-request input:not([type=checkbox]), .shop-price-request select,.shop-price-request textarea { width:100%; min-width:0; padding:10px; font:inherit; color:inherit; background:var(--surface,#362a22); border:1px solid #827064; border-radius:4px; box-sizing:border-box; }
.shop-price-request .price-request-consent { display:flex; align-items:flex-start; gap:8px; }
.price-request-product { display:flex; gap:12px; align-items:center; }
.price-request-product img { width:80px;height:80px;object-fit:cover;border-radius:4px; }
.price-request-product small { white-space:pre-line; }
.shop-price-request [hidden] { display:none !important; }
''')
