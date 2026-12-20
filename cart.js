const cartList = document.getElementById('cart-items');
const emptyCart = document.getElementById('cart-empty');
const cartQuote = document.getElementById('cart-quote');
const cartStatus = document.getElementById('cart-status');
const cartNumber = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});
const cartUndo = document.getElementById('cart-undo');
const undoButton = document.getElementById('cart-undo-button');
const pluralRules = new Intl.PluralRules('ru');
let removedItem;

function cartSize(item) {
    return item.size || (item.width && item.height ? item.width + ' × ' + item.height + ' см' : '');
}

function changeCartQuantity(key, difference) {
    const items = readShopCart();
    const item = items.find(row => row.key === key);
    if (!item) return;
    const snapshot = !difference ? {item: {...item}, index: items.indexOf(item)} : null;
    item.quantity = difference ? Math.min(9999, Math.max(1, item.quantity + difference)) : 0;
    try {
        writeShopCart(items.filter(row => row.quantity));
        if (snapshot) removedItem = snapshot;
        cartStatus.hidden = true;
        renderShopCart(key, difference ? String(difference) : '');
    } catch {
        cartStatus.textContent = 'Не удалось сохранить корзину.';
        cartStatus.hidden = false;
    }
}

undoButton.addEventListener('click', () => {
    if (!removedItem) return;
    const items = readShopCart();
    const restored = removedItem.item;
    const item = items.find(row => row.key === restored.key);
    if (item && item.quantity + restored.quantity > 9999) {
        cartStatus.hidden = false;
        cartStatus.textContent = 'Слишком большое количество для восстановления.';
        return;
    }
    if (item) item.quantity += restored.quantity;
    else items.splice(removedItem.index, 0, restored);
    try {
        writeShopCart(items);
        removedItem = null;
        cartStatus.hidden = true;
        renderShopCart(restored.key);
    } catch {
        cartStatus.textContent = 'Не удалось вернуть товар.';
        cartStatus.hidden = false;
    }
});

function cartQuantityButton(label, symbol, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = symbol;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', handler);
    return button;
}

function cartRow(item) {
    const row = document.createElement('article');
    row.className = 'cart-row';
    const photo = document.createElement('a');
    photo.className = 'cart-row-photo';
    photo.href = item.href;
    photo.setAttribute('aria-label', item.title);
    const fallback = document.createElement('span');
    fallback.className = 'cart-photo-fallback';
    fallback.textContent = item.kind || 'Товар';
    photo.append(fallback);
    if (item.image) {
        const image = document.createElement('img');
        image.src = item.image;
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('error', () => image.remove(), {once: true});
        photo.prepend(image);
    }
    const copy = document.createElement('div');
    copy.className = 'cart-row-copy';
    const title = document.createElement('h2');
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.title;
    title.append(link);
    const remove = cartQuantityButton('Удалить: ' + item.title, '×', () => changeCartQuantity(item.key, 0));
    remove.className = 'cart-remove';
    const category = document.createElement('p');
    category.className = 'cart-row-category';
    category.textContent = item.kind || 'Товар';
    copy.append(category, title, remove);
    const facts = document.createElement('dl');
    facts.className = 'cart-facts';
    for (const [label, value] of [['Артикул', item.sku && !item.title.includes(item.sku) && item.sku],
        ['Размер', cartSize(item)], ['Фактура', item.texture], ['Цвет', item.color?.replace(/^Цвет /, '')],
        ['Профили · по запросу', item.profiles], ['Услуги · по запросу', item.options]]) {
        if (!value) continue;
        const fact = document.createElement('div');
        const term = document.createElement('dt');
        term.textContent = label;
        const detail = document.createElement('dd');
        detail.textContent = value;
        fact.append(term, detail);
        facts.append(fact);
    }
    const price = shopCartUnitPrice(item);
    const unitPrice = document.createElement('p');
    unitPrice.className = 'cart-row-unit';
    unitPrice.textContent = item.priceLabel || (price?.amount ? shopMoney(price.amount, price.from) + ' / шт.' : 'Цена по запросу');
    const quantity = document.createElement('div');
    quantity.className = 'cart-quantity';
    quantity.setAttribute('role', 'group');
    quantity.setAttribute('aria-label', 'Количество: ' + item.title);
    const less = cartQuantityButton('Уменьшить количество', '−', () => changeCartQuantity(item.key, -1));
    less.disabled = item.quantity === 1;
    less.dataset.step = '-1';
    const more = cartQuantityButton('Увеличить количество', '+', () => changeCartQuantity(item.key, 1));
    more.dataset.step = '1';
    more.disabled = item.quantity >= 9999;
    const value = document.createElement('span');
    value.textContent = item.quantity;
    quantity.append(less, value, more);
    const lineTotal = document.createElement('strong');
    lineTotal.textContent = price?.amount ? shopMoney(Math.round(price.amount * 100) * item.quantity / 100, price.from) : 'По запросу';
    const rowControls = document.createElement('div');
    rowControls.className = 'cart-row-controls';
    rowControls.append(quantity, lineTotal);
    copy.append(facts, unitPrice, rowControls);
    row.append(photo, copy);
    return row;
}

function renderShopCart(focusKey, step) {
    const items = readShopCart();
    const rows = items.map(cartRow);
    cartList.replaceChildren(...rows);
    cartUndo.hidden = !removedItem;
    document.getElementById('cart-undo-note').textContent = removedItem ? 'Удалено: ' + removedItem.item.title : '';
    document.getElementById('cart-position-count').textContent = items.length
        ? items.length + ' ' + ({one:'позиция',few:'позиции',many:'позиций'}[pluralRules.select(items.length)] || 'позиций')
        : '';
    emptyCart.hidden = items.length > 0;
    cartQuote.hidden = !items.length;
    document.getElementById('cart-quote-note').hidden = !items.length;
    document.getElementById('cart-quantity').textContent = items.reduce((sum, item) => sum + item.quantity, 0);
    const area = items.reduce((sum, item) => sum + (item.width && item.height ? item.width * item.height * item.quantity / 10000 : 0), 0);
    document.getElementById('cart-area-row').hidden = !area;
    document.getElementById('cart-area').textContent = cartNumber.format(area) + ' м²';
    const {priced, unpriced, label} = shopCartPricing(items);
    document.getElementById('cart-unpriced-row').hidden = !unpriced || !priced;
    document.getElementById('cart-unpriced').textContent = cartNumber.format(unpriced);
    document.getElementById('cart-total').textContent = items.length ? label : '—';
    const note = document.getElementById('cart-quote-note');
    note.hidden = !items.length;
    const discount = volumeDiscount(reformArea(items));
    note.textContent = (discount ? 'На панели Room Reform учтена скидка ' + discount + '%. ' : '') +
        'Итог предварительный. Менеджер подтвердит наличие, цену, монтаж и доставку до оплаты.';
    cartQuote.href = shopConsultationLink({request: 'cart'});
    if (focusKey) {
        const row = rows[items.findIndex(item => item.key === focusKey)];
        const stepButton = step && row?.querySelector('[data-step="' + step + '"]:not(:disabled)');
        (stepButton || row?.querySelector('[data-step="1"]') || (removedItem && undoButton) || rows[0]?.querySelector('.cart-remove') ||
            emptyCart.querySelector('a')).focus();
    }
}

renderShopCart();
