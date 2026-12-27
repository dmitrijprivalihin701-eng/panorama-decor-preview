const shopCartKey = 'panorama-cart-v1';
const shopMoneyNumber = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});

// Preserve the old reference estimate, but never include it as a confirmed quote.
function roomReformProfileOffer(code) {
    const unitAmount = window.panoramaProfileRates?.[code];
    return {unitAmount: unitAmount > 0 ? unitAmount : null, size: '3 м',
        priceLabel: unitAmount > 0 ? shopMoney(unitAmount) + ' / шт.' : 'Ориентир 1 300 ₽ за 3 м, уточнить по типу профиля'};
}

function keepSavedWallpaperPhoto(item) {
    return item.image && !/^(?:img\/|https:\/\/)/i.test(item.image) ? {...item, image: undefined} : item;
}

function isReformPanel(item) {
    return item.kind === 'Бамбуковые панели Room Reform' && item.href?.startsWith('room-reform.html?');
}

function volumeDiscount(area) {
    return area >= 600 ? 20 : area >= 300 ? 10 : 0;
}

function reformArea(items) {
    return items.reduce((count,row) => count + (isReformPanel(row) ? row.quantity : 0), 0) * 366 / 100;
}

function applyVolumePricing(items) {
    const discount = volumeDiscount(reformArea(items));
    return items.map(row => {
        if (!isReformPanel(row)) return row;
        const baseAmount = row.baseAmount ?? row.unitAmount;
        if (!(baseAmount > 0)) return row;
        const unitAmount = Math.round(baseAmount * (100 - discount)) / 100;
        return {...row, baseAmount, discount, unitAmount,
            priceLabel: shopMoney(unitAmount, row.priceFrom) + ' / панель' + (discount ? ' (−' + discount + '%)' : '')};
    });
}

function productStock(anchor, item) {
    const status = document.createElement('p');
    status.className = 'shop-kicker stock-status';
    status.textContent = item.availability || 'Уточнить наличие у менеджера';
    if (item.stockUpdated) status.textContent += ' · ' + item.stockUpdated;
    if (!item.availability || anchor.textContent !== item.availability) anchor.after(status);
}

function productSummary(item) {
    const name = [item.kind, item.brand, item.collection && '«' + item.collection + '»'].filter(Boolean).join(' ');
    const specs = {...item.specifications, ...item.specs};
    return [name && name + '.', item.sku && 'Артикул ' + item.sku + '.',
        (item.material || specs['Материал']) && 'Материал — ' + (item.material || specs['Материал']) + '.',
        (item.texture || specs['Фактура']) && 'Фактура — ' + (item.texture || specs['Фактура']) + '.',
        item.size && 'Размер — ' + item.size + '.',
        specs['Толщина'] && 'Толщина — ' + specs['Толщина'] + '.'].filter(Boolean).join(' ');
}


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

function readShopCart() {
    try {
        const items = JSON.parse(localStorage.getItem(shopCartKey) || '[]');
        if (!Array.isArray(items)) return [];
        const valid = items.filter(item => item && /^(?:wallpaper|fresco|room-reform|panel)\.html\?/.test(item.href) && typeof item.key === 'string' && typeof item.title === 'string' &&
            Number.isInteger(item.quantity) && item.quantity > 0).map(item => {
            if (item.kind === 'Профиль' && item.sku && item.accessoryId === 'room-reform:' + item.sku) {
                return {...item, ...roomReformProfileOffer(item.sku)};
            }
            return keepSavedWallpaperPhoto(item);
        }).filter(shopCanOrder);
        if (valid.length !== items.length) { try { localStorage.setItem(shopCartKey, JSON.stringify(valid)); } catch {} }
        return applyVolumePricing(valid);
    } catch {
        return [];
    }
}

function writeShopCart(items) {
    items = items.filter(shopCanOrder);
    localStorage.setItem(shopCartKey, JSON.stringify(applyVolumePricing(items)));
    updateShopCartBadges(items);
}

function updateShopCartBadges(items) {
    const quantity = items.reduce((total, item) => total + item.quantity, 0);
    for (const count of document.querySelectorAll('.shop-cart-count')) {
        count.textContent = quantity;
        count.hidden = !quantity;
        count.parentElement.setAttribute('aria-label', quantity ? 'Корзина, позиций: ' + quantity : 'Корзина');
    }
}

function putInShopCart(item, status, quantity = 1, accessories = []) {
    if (!shopCanOrder(item) || !Number.isInteger(quantity) || quantity < 1 || quantity > 9999 || accessories.some(a => !shopCanOrder(a) || !Number.isInteger(a.quantity) || a.quantity < 1 || a.quantity > 9999)) {
        status.hidden = false; status.textContent = "Для непрайсовых позиций нужен расчёт менеджера."; return false;
    }
    const items = readShopCart();
    if (isReformPanel(item)) item = {...item, baseAmount:item.unitAmount};
    for (const line of [{...item, quantity}, ...accessories]) {
        const options = [line.href, line.width, line.height, line.texture];
        if (line.color) options.push(line.color);
        if (line.profiles) options.push({profiles: line.profiles});
        if (line.options) options.push({services: line.options});
        const key = line.accessoryId ? JSON.stringify(['profile', line.accessoryId]) : JSON.stringify(options);
        const existing = items.find(entry => entry.key === key);
        if ((existing?.quantity || 0) + line.quantity > 9999) {
            status.hidden = false;
            status.textContent = 'Для такого объёма запросите расчёт специалиста.';
            return;
        }
        if (existing) Object.assign(existing, line, {quantity: existing.quantity + line.quantity});
        else items.push({...line, key});
    }
    try {
        writeShopCart(items);
        status.hidden = false;
        status.textContent = 'Добавлено в корзину. ';
        const link = document.createElement('a');
        link.href = 'cart.html';
        link.textContent = 'Перейти в корзину';
        status.append(link);
    } catch {
        status.hidden = false;
        status.textContent = 'Корзина недоступна в этом браузере.';
    }
}

function shopPriceFromLabel(label) {
    const match = String(label || '').match(/^(от\s+)?([\d\s]+(?:[,.]\d{1,2})?)\s*₽/i);
    if (!match || !(Number(match[2].replace(/\s/g,'').replace(',','.')) > 0)) return null;
    return {amount: Number(match[2].replace(/\s/g, '').replace(',', '.')), from: Boolean(match[1])};
}

function shopCartUnitPrice(item) {
    if (Number.isFinite(item.unitAmount) && item.unitAmount > 0) {
        return {amount: item.unitAmount, from: Boolean(item.priceFrom)};
    }
    return /м²|м2/i.test(item.priceLabel || '') ? null : shopPriceFromLabel(item.priceLabel);
}

function shopMoney(amount, from = false) {
    return (from ? 'от ' : '') + shopMoneyNumber.format(amount) + ' ₽';
}

function shopCartPricing(items) {
    let subtotal = 0;
    let priced = 0;
    let from = false;
    for (const item of items) {
        if (!shopCanOrder(item)) continue;
        const price = shopCartUnitPrice(item);
        if (!price?.amount) continue;
        subtotal += Math.round(price.amount * 100) * item.quantity;
        priced++;
        from ||= price.from;
    }
    const unpriced = items.length - priced;
    return {priced, unpriced, label: priced ? shopMoney(subtotal / 100, from || unpriced > 0) : 'По запросу'};
}

function shopConsultationLink(context = {}) {
    return 'index-minimal.html?' + new URLSearchParams({consultation: '1', ...context}) + '#form';
}

function shopProductHref() {
    return location.pathname.split('/').pop() + location.search;
}

function setShopProductConsultation(title) {
    const href = shopConsultationLink({product: title, source: shopProductHref()});
    for (const link of document.querySelectorAll('.store-mobile-consultation, .mobile-bottom-nav a[href*="consultation=1"]')) {
        link.href = href;
    }
}

function setupMobileProductAction({target, submit, label, mount = submit.closest('.fresco-copy')}) {
    const action = document.createElement('div');
    action.className = 'mobile-product-action';
    const summary = document.createElement('p');
    summary.setAttribute('aria-live', 'polite');
    summary.hidden = true;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shop-button shop-button-primary';
    button.textContent = label;
    let ready = false;
    action.append(summary, button);
    mount.append(action);
    button.addEventListener('click', () => {
        const next = ready ? submit : typeof target === 'function' ? target() : target;
        if (next instanceof HTMLInputElement) next.focus();
        else next.click();
    });
    return {
        setLabel(text) {
            if (!ready) button.textContent = text;
        },
        update(details) {
            summary.hidden = !ready || !details;
            summary.textContent = details || '';
        },
        complete(focus = false) {
            ready = true;
            button.textContent = submit.textContent.trim();
            if (focus && button.getClientRects().length) {
                button.focus();
                return true;
            }
            return false;
        }
    };
}

function moveShopActionsOnDesktop(slot, ...elements) {
    const desktop = matchMedia('(min-width:761px)');
    const origins = elements.map(element => {
        const origin = document.createComment('Действия в мобильной карточке');
        element.before(origin);
        return origin;
    });
    const reposition = () => {
        slot.hidden = !desktop.matches;
        if (desktop.matches) slot.append(...elements);
        else elements.forEach((element, index) => origins[index].after(element));
    };
    reposition();
    desktop.addEventListener('change', reposition);
}

function setupProductInfoTabs(tablist, initial = 0) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    function activate(active) {
        tabs.forEach((tab, index) => {
            tab.setAttribute('aria-selected', String(index === active));
            tab.tabIndex = index === active ? 0 : -1;
            panels[index].hidden = index !== active;
        });
    }
    tabs.forEach((tab, index) => {
        panels[index].tabIndex = 0;
        tab.addEventListener('click', () => activate(index));
        tab.addEventListener('keydown', event => {
            const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
            const next = step ? (index + step + tabs.length) % tabs.length :
                {Home: 0, End: tabs.length - 1}[event.key];
            if (next === undefined) return;
            event.preventDefault();
            activate(next);
            tabs[next].focus();
        });
    });
    activate(initial);
}

const shopFavoritesKey = 'panorama-panno-favorites';

function readShopFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem(shopFavoritesKey) || '[]');
        if (Array.isArray(saved)) return saved.filter(item => item && typeof item.href === 'string' &&
            /^(fresco|wallpaper|panel|room-reform)\.html\?/.test(item.href) && typeof item.title === 'string')
            .map(keepSavedWallpaperPhoto);
    } catch {}
    return [];
}

function setupProductFavorite(button, href, title, image) {
    function render(active) {
        button.textContent = active ? '♥' : '♡';
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Сохранить в избранное');
    }

    button.addEventListener('click', () => {
        const saved = readShopFavorites();
        const active = !saved.some(item => item.href === href);
        const next = active ? [...saved, {href, title, image}] : saved.filter(item => item.href !== href);
        try {
            localStorage.setItem(shopFavoritesKey, JSON.stringify(next));
            render(active);
        } catch {}
    });
    const sync = () => render(readShopFavorites().some(item => item.href === href));
    window.addEventListener('storage', event => {
        if (event.key === shopFavoritesKey || event.key === null) sync();
    });
    sync();
}

function setupCartPreview(triggers) {
    if (!triggers.length || typeof HTMLDialogElement === 'undefined') return;
    const dialog = document.createElement('dialog');
    dialog.className = 'mini-cart';
    dialog.setAttribute('aria-labelledby', 'mini-cart-title');
    dialog.innerHTML = `
      <form method="dialog" class="mini-cart-close"><button type="submit" aria-label="Закрыть корзину">×</button></form>
      <h2 id="mini-cart-title">Корзина</h2>
      <p class="mini-cart-count"></p>
      <ul class="mini-cart-items"></ul>
      <p class="mini-cart-total" aria-live="polite"></p>
      <p class="mini-cart-error" role="alert" hidden></p>
      <a class="mini-cart-checkout" href="cart.html#cart-quote">Оформить заказ</a>`;
    const count = dialog.querySelector('.mini-cart-count');
    const list = dialog.querySelector('.mini-cart-items');
    const checkout = dialog.querySelector('.mini-cart-checkout');
    const total = dialog.querySelector('.mini-cart-total');
    const error = dialog.querySelector('.mini-cart-error');
    function updateQuantity(key, quantity, step) {
        const items = readShopCart();
        const row = items.find(item => item.key === key);
        if (!row) return;
        try {
            row.quantity = Math.min(9999, Math.max(0, quantity));
            writeShopCart(items.filter(item => item.quantity > 0));
            error.hidden = true;
            renderPreview();
            const focusRow=[...list.children].find(el=>el.dataset.key===key);
            (focusRow?.querySelector('[data-mini-step="'+step+'"]:not(:disabled)') || focusRow?.querySelector('[data-mini-step="1"]:not(:disabled)') || focusRow?.querySelector('button') || list.querySelector('button') || dialog.querySelector('.mini-cart-close button')).focus();
            if (typeof renderShopCart === 'function') renderShopCart();
        } catch {
            error.textContent='Не удалось сохранить корзину.'; error.hidden=false;
        }
    }
    document.body.append(dialog);
    function renderPreview() {
        const items = readShopCart();
        const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
        count.textContent = quantity ? 'Товаров в корзине: ' + quantity : 'Корзина пока пуста';
        list.replaceChildren(...items.map(item => {
            const row = document.createElement('li');
            row.dataset.key = item.key;
            const media = document.createElement('span');
            media.className = 'mini-cart-photo';
            if (item.image) {
                const image = document.createElement('img');
                image.src = item.image;
                image.alt = '';
                image.referrerPolicy = 'no-referrer';
                image.addEventListener('error', () => image.remove(), {once: true});
                media.append(image);
            }
            const copy = document.createElement('div');
            const title = document.createElement('a');
            title.href = item.href;
            title.textContent = item.title;
            const detail = document.createElement('small');
            detail.textContent = [item.sku, item.color, item.priceLabel && item.texture, item.priceLabel].filter(Boolean).join(' · ');
            const controls=document.createElement('div'); controls.className='mini-cart-controls';
            const group=document.createElement('div'); group.className='mini-cart-qty'; group.setAttribute('role','group');
            group.setAttribute('aria-label','Количество: '+item.title);
            const less=shopQuantityButton('−','Уменьшить количество',()=>updateQuantity(item.key,item.quantity-1,-1));
            less.disabled=item.quantity<=1; less.dataset.miniStep='-1';
            const value=document.createElement('span'); value.textContent=item.quantity; value.setAttribute('aria-label','Количество '+item.quantity);
            const more=shopQuantityButton('+','Увеличить количество',()=>updateQuantity(item.key,item.quantity+1,1));
            more.disabled=item.quantity>=9999; more.dataset.miniStep='1';
            group.append(less,value,more);
            const remove=shopQuantityButton('Удалить','Удалить '+item.title,()=>updateQuantity(item.key,0,0));
            remove.className='mini-cart-remove'; remove.dataset.miniStep='0';
            controls.append(group,remove);
            copy.append(title, detail,controls);
            row.append(media, copy);
            return row;
        }));
        checkout.hidden = !quantity;
        total.hidden = !quantity;
        total.textContent = quantity ? 'Итого: ' + shopCartPricing(items).label : '';
    }
    for (const trigger of triggers) {
        trigger.setAttribute('aria-haspopup', 'dialog');
        if (!trigger.querySelector('.shop-cart-count')) {
            const badge = document.createElement('span');
            badge.className = 'shop-cart-count';
            badge.hidden = true;
            trigger.append(' ', badge);
        }
        trigger.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
            event.preventDefault();
            renderPreview();
            dialog.showModal();
        });
    }
    window.addEventListener('storage', event => {
        if (event.key !== shopCartKey && event.key !== null) return;
        if (dialog.open) renderPreview();
    });
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
}

setupCartPreview(document.querySelectorAll('.header-cart:not([aria-current]), .hero-cart, .hero-menu-cart'));
for (const menu of document.querySelectorAll('.store-mobile-menu,#site-menu')) {
    const favorites = document.createElement('a');
    favorites.href = 'favorites.html';
    favorites.textContent = 'Избранное';
    if (location.pathname.endsWith('/favorites.html')) favorites.setAttribute('aria-current', 'page');
    menu.append(favorites);
}
updateShopCartBadges(readShopCart());
window.addEventListener('storage', event => {
    if (event.key === shopCartKey || event.key === null) updateShopCartBadges(readShopCart());
});

function renderShopDescription(container, description) {
    const lines = (Array.isArray(description) ? description : [description])
        .filter(line => typeof line === 'string' && line.trim())
        .map(line => line.trim());
    if (!lines.length) lines.push('Нет описания');
    container.classList.toggle('product-description-empty', lines[0] === 'Нет описания');
    for (const line of lines) {
        const paragraph = document.createElement('p');
        paragraph.textContent = line;
        container.append(paragraph);
    }
}

function renderShopRelated(section, records, productLink, catalogLink) {
    if (!records.length) return;
    section.querySelector('.product-related-heading a').href = catalogLink;
    const grid = section.querySelector('.product-related-grid');
    for (const record of records.slice(0, 3)) {
        const card = document.createElement('a');
        card.href = productLink(record);
        const image = document.createElement('img');
        image.src = record.img;
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        const title = document.createElement('span');
        title.textContent = record.title;
        card.append(image, title);
        if (record.sku) {
            const sku = document.createElement('small');
            sku.textContent = record.sku;
            card.append(sku);
        }
        grid.append(card);
    }
    section.hidden = false;
}

function stepShopGallery(gallery, direction) {
    const photos = [...gallery.children];
    if (photos.length < 2) return null;
    const current = photos.findIndex(photo => photo.getAttribute('aria-pressed') === 'true');
    const index = current < 0 ? (direction < 0 ? photos.length - 1 : 0)
        : (current + direction + photos.length) % photos.length;
    const choice = photos[index];
    choice.click();
    return choice;
}

function setupShopPhotoZoom(image, gallery, title) {
    const stage = image.parentElement;
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;
    dialog.className = 'product-photo-dialog';
    dialog.setAttribute('aria-label', title);
    const zoomImage = document.createElement('img');
    zoomImage.alt = title;
    zoomImage.referrerPolicy = 'no-referrer';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'product-photo-close';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Закрыть фото');
    close.addEventListener('click', () => dialog.close());
    dialog.append(close, zoomImage);
    const steps = [[-1, 'Предыдущее фото', '‹'], [1, 'Следующее фото', '›']].map(([direction, label, icon]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'product-photo-dialog-step';
        button.dataset.direction = direction < 0 ? 'prev' : 'next';
        button.setAttribute('aria-label', label);
        button.textContent = icon;
        button.addEventListener('click', () => changePhoto(direction));
        dialog.append(button);
        return button;
    });
    dialog.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        if (changePhoto(event.key === 'ArrowLeft' ? -1 : 1)) event.preventDefault();
    });
    function changePhoto(direction) {
        const choice = stepShopGallery(gallery, direction);
        if (choice) zoomImage.src = choice.dataset.photo;
        return Boolean(choice);
    }

    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'product-photo-zoom';
    zoom.textContent = '⛶';
    zoom.setAttribute('aria-label', 'Увеличить фото');
    zoom.hidden = true;
    image.addEventListener('load', () => {
        zoom.hidden = false;
        if (dialog.open) zoomImage.src = image.currentSrc || image.src;
    });
    image.addEventListener('error', () => { zoom.hidden = true; });
    zoom.addEventListener('click', () => {
        for (const step of steps) step.hidden = gallery.children.length < 2;
        zoomImage.src = image.currentSrc || image.src;
        dialog.showModal();
    });
    stage.append(zoom, dialog);
}

function setupShopGallery(image, gallery, fallback, title, photos, backup) {
    function showPhoto(url, addToGallery = false) {
        if (addToGallery && !Array.from(gallery.children).some(choice => choice.dataset.photo === url)) {
            gallery.querySelector('[data-current-decor]')?.remove();
            const thumbnail = addThumbnail(url, 'Выбранный декор', false);
            thumbnail.dataset.currentDecor = '';
            gallery.hidden = false;
        }
        for (const choice of gallery.children) {
            choice.setAttribute('aria-pressed', String(choice.dataset.photo === url));
        }
        image.src = url;
    }

    image.alt = title;
    image.referrerPolicy = 'no-referrer';
    const failed = new Set();
    image.addEventListener('load', () => { image.hidden = false; fallback.hidden = true; });
    image.addEventListener('error', () => {
        failed.add(image.src);
        const next = [backup, ...photos].find(u=>u && !failed.has(new URL(u,location.href).href));
        if (next) {
            showPhoto(next);
            return;
        }
        image.hidden = true;
        fallback.hidden = false;
    });
    photos = [...new Set(photos.filter(Boolean))];
    if (!photos.length && backup) photos.push(backup);
    if (!photos.length) {
        image.hidden = true;
        fallback.hidden = false;
        return showPhoto;
    }
    setupShopPhotoZoom(image, gallery, title);
    image.src = photos[0];
    if (photos.length < 2) return showPhoto;
    gallery.hidden = false;
    for (const [index, url] of photos.entries()) {
        addThumbnail(url, 'Фото ' + (index + 1), index === 0);
    }
    let start;
    image.parentElement.addEventListener('touchstart', event => {
        start = event.touches.length === 1 && !event.target.closest('button') ? event.touches[0] : null;
    }, {passive: true});
    image.parentElement.addEventListener('touchend', event => {
        if (!start) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.clientX;
        const dy = end.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        if (event.cancelable) event.preventDefault();
        stepShopGallery(gallery, dx < 0 ? 1 : -1);
    }, {passive: false});
    image.parentElement.addEventListener('touchcancel', () => { start = null; });
    return showPhoto;

    function addThumbnail(url, label, active) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.photo = url;
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(active));
        const thumbnail = document.createElement('img');
        thumbnail.alt = '';
        thumbnail.loading = 'lazy';
        thumbnail.referrerPolicy = 'no-referrer';
        thumbnail.addEventListener('error', () => {
            thumbnail.remove();
            button.textContent = label;
        }, {once: true});
        thumbnail.src = url;
        button.append(thumbnail);
        button.addEventListener('click', () => showPhoto(url));
        gallery.append(button);
        return button;
    }
}


function shopQuantityButton(text,label,handler) {
    const button=document.createElement('button');
    button.type='button'; button.textContent=text; button.setAttribute('aria-label',label);
    button.addEventListener('click',handler); return button;
}

function shopPromoBadge(media) {
    if (!media || media.querySelector('.shop-promo-badge')) return;
    const badge=document.createElement('span');badge.className='shop-promo-badge';badge.textContent='Акция';media.append(badge);
}

function shopAttachQuickCart(details,actions,options,config) {
    const allOptions = options;
    const fixedOptions = options.filter(o=>shopCanOrder(o.line));
    if (!fixedOptions.length && !config.requestItem && !allOptions.length) {if(details.parentElement!==actions) actions.append(details);return;}
    if (!fixedOptions.length) {
        const line = config.requestItem || allOptions[0].line;
        const request = document.createElement('button');request.type='button';request.className='shop-button shop-button-primary';
        request.textContent = line.href?.startsWith('fresco.html?') ? 'Рассчитать стоимость' : 'Узнать стоимость';
        request.onclick=()=>shopRequestPrice(line,'',request.textContent);
        actions.querySelectorAll('a[href*="#fresco-request"],a[href*="#panel-request"],a[href*="#series-request"]').forEach(a=>a.remove());
        actions.append(details,request);return;
    }
    const row=document.createElement('div');row.className='catalog-card-quick-row';
    const button=document.createElement('button');button.type='button';button.className='catalog-quick-cart';
    button.setAttribute('aria-label','В корзину: '+config.title);button.title='В корзину';
    button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h2l2.5 12h12.5l2-8H6"/><circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg>';
    const status=document.createElement('p');status.className='catalog-quick-status';status.hidden=true;status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    if (config.disabled) {button.disabled=true;button.title='Нет в наличии';button.setAttribute('aria-label','Нет в наличии: '+config.title);}
    button.addEventListener('click',()=>shopOpenQuickOrder(options,config,status,button));
    row.append(details,button);actions.append(row,status);
}

function shopOpenQuickOrder(options,config,status,trigger) {
    const dialog=document.createElement('dialog');dialog.className='shop-quick-order';
    dialog.setAttribute('aria-label','Добавление в корзину');
    const form=document.createElement('form');
    form.innerHTML='<button class="shop-quick-close" type="button" aria-label="Закрыть">×</button><h2>В корзину</h2><p class="shop-quick-title"></p><fieldset class="shop-quick-variants"><legend></legend></fieldset><label class="shop-quick-count-label">Количество</label><div class="shop-quick-quantity"></div><p class="shop-quick-total" aria-live="polite"></p><p class="shop-quick-error" role="alert" hidden></p><button class="shop-quick-submit" type="submit">Добавить в корзину</button>';
    form.querySelector('.shop-quick-title').textContent=config.title;
    const variants=form.querySelector('fieldset');
    variants.querySelector('legend').textContent=config.panels?'Толщина и размер':'Вариант';
    if (!config.panels && options.length===1) variants.hidden=true;
    for (const [index,option] of options.entries()) {
        const label=document.createElement('label');label.className='shop-quick-variant';
        const radio=document.createElement('input');radio.type='radio';radio.name='variant';radio.value=index;radio.checked=index===0;
        const name=document.createElement('span');name.textContent=option.label;
        const price=document.createElement('strong');price.textContent=option.line.priceLabel || 'По запросу';
        label.append(radio,name,price);variants.append(label);
    }
    const qty=document.createElement('input');qty.type='number';qty.min='1';qty.max='9999';qty.step='1';qty.value='1';qty.required=true;qty.inputMode='numeric';qty.setAttribute('aria-label','Количество');
    const normalize=()=>{const n=Number(qty.value);return Number.isFinite(n)?Math.max(1,Math.min(9999,Math.trunc(n))):1;};
    const less=shopQuantityButton('−','Уменьшить количество',()=>{qty.value=Math.max(1,normalize()-1);refresh();});
    const more=shopQuantityButton('+','Увеличить количество',()=>{qty.value=Math.min(9999,normalize()+1);refresh();});
    form.querySelector('.shop-quick-quantity').append(less,qty,more);
    const selected=()=>options[Number(form.querySelector('[name=variant]:checked').value)].line;
    const total=form.querySelector('.shop-quick-total');
    function refresh(){
        const count=normalize(), line=selected(), price=shopCartUnitPrice(line);
        less.disabled=count<=1;more.disabled=count>=9999;
        let amount=price?.amount, discount=0;
        if (amount && isReformPanel(line)) {
            discount=volumeDiscount(reformArea(readShopCart())+count*3.66);
            amount=Math.round(amount*(100-discount))/100;
        }
        form.querySelector('.shop-quick-submit').textContent=shopCanOrder(line)?'Добавить в корзину':'Узнать стоимость';
        total.textContent=amount?'Итого: '+shopMoney(Math.round(amount*100)*count/100,price.from)+(discount?' (−'+discount+'%)':''):'Итого: по запросу';
    }
    form.addEventListener('change',refresh);qty.addEventListener('input',refresh);
    form.querySelector('.shop-quick-close').onclick=()=>dialog.close();
    form.addEventListener('submit',event=>{
        event.preventDefault();qty.value=normalize();
        if (!shopCanOrder(selected())) { const line={...config.requestItem,...selected()}; dialog.close(); shopRequestPrice(line,'Количество: '+normalize());return; }
        putInShopCart(selected(),status,normalize());
        if(status.textContent.startsWith('Добавлено')) {
            trigger.classList.add('is-added');dialog.close();
        } else {
            const error=form.querySelector('.shop-quick-error');error.textContent=status.textContent;error.hidden=false;
        }
    });
    dialog.append(form);document.body.append(dialog);refresh();
    dialog.addEventListener('close',()=>{dialog.remove();trigger.focus();},{once:true});
    dialog.showModal();
}
