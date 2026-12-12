const cartList = document.getElementById('cart-items');
const emptyCart = document.getElementById('cart-empty');
const cartQuote = document.getElementById('cart-quote');
const cartStatus = document.getElementById('cart-status');
const cartNumber = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});

function cartSize(item) {
    return item.size || (item.width && item.height ? item.width + ' × ' + item.height + ' см' : '');
}

function changeCartQuantity(key, difference) {
    const items = readShopCart();
    const item = items.find(row => row.key === key);
    if (!item) return;
    item.quantity = difference ? Math.max(1, item.quantity + difference) : 0;
    try {
        writeShopCart(items.filter(row => row.quantity));
        cartStatus.hidden = true;
        renderShopCart(key, difference ? String(difference) : '');
    } catch {
        cartStatus.textContent = 'Не удалось сохранить корзину.';
        cartStatus.hidden = false;
    }
}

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
    if (item.image) {
        const image = document.createElement('img');
        image.src = item.image;
        image.alt = '';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('error', () => image.remove(), {once: true});
        photo.append(image);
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
    copy.append(title, remove);
    if (item.sku) {
        const code = document.createElement('p');
        code.className = 'shop-kicker';
        code.textContent = item.sku;
        copy.append(code);
    }
    const facts = document.createElement('dl');
    facts.className = 'cart-facts';
    for (const [label, value] of [['Размер', cartSize(item)], ['Тип', item.kind], [item.priceLabel ? 'Параметры' : 'Фактура', item.texture], ['Цвет', item.color?.replace(/^Цвет /, '')], ['Цена', item.priceLabel], ['Профили · по запросу', item.profiles], ['Услуги · по запросу', item.options]]) {
        if (!value) continue;
        const fact = document.createElement('div');
        const term = document.createElement('dt');
        term.textContent = label;
        const detail = document.createElement('dd');
        detail.textContent = value;
        fact.append(term, detail);
        facts.append(fact);
    }
    const quantity = document.createElement('div');
    quantity.className = 'cart-quantity';
    quantity.setAttribute('role', 'group');
    quantity.setAttribute('aria-label', 'Количество: ' + item.title);
    const less = cartQuantityButton('Уменьшить количество', '−', () => changeCartQuantity(item.key, -1));
    less.disabled = item.quantity === 1;
    less.dataset.step = '-1';
    const more = cartQuantityButton('Увеличить количество', '+', () => changeCartQuantity(item.key, 1));
    more.dataset.step = '1';
    const value = document.createElement('span');
    value.textContent = item.quantity;
    quantity.append(less, value, more);
    copy.append(facts, quantity);
    row.append(photo, copy);
    return row;
}

function renderShopCart(focusKey, step) {
    const items = readShopCart();
    const rows = items.map(cartRow);
    cartList.replaceChildren(...rows);
    emptyCart.hidden = items.length > 0;
    cartQuote.hidden = !items.length;
    document.getElementById('cart-quote-note').hidden = !items.length;
    document.getElementById('cart-quantity').textContent = items.reduce((sum, item) => sum + item.quantity, 0);
    const area = items.reduce((sum, item) => sum + (item.width && item.height ? item.width * item.height * item.quantity / 10000 : 0), 0);
    document.getElementById('cart-area-row').hidden = !area;
    document.getElementById('cart-area').textContent = cartNumber.format(area) + ' м²';
    let subtotal = 0;
    let priced = 0;
    let from = false;
    for (const item of items) {
        const explicitPrice = Number.isFinite(item.unitAmount) && item.unitAmount > 0;
        const price = explicitPrice ? {amount: item.unitAmount, from: item.priceFrom}
            : /м²|м2/i.test(item.priceLabel || '') ? null : shopPriceFromLabel(item.priceLabel);
        if (!price?.amount) continue;
        subtotal += Math.round(price.amount * 100) * item.quantity;
        priced++;
        from ||= price.from;
    }
    const unpriced = items.length - priced;
    document.getElementById('cart-unpriced-row').hidden = !unpriced || !priced;
    document.getElementById('cart-unpriced').textContent = cartNumber.format(unpriced);
    document.getElementById('cart-total').textContent = priced
        ? (from || unpriced ? 'от ' : '') + cartNumber.format(subtotal / 100) + ' ₽'
        : items.length ? 'По запросу' : '—';
    cartQuote.href = shopConsultationLink({request: 'cart'});
    if (focusKey) {
        const row = rows[items.findIndex(item => item.key === focusKey)];
        const stepButton = step && row?.querySelector('[data-step="' + step + '"]:not(:disabled)');
        (stepButton || row?.querySelector('[data-step="1"]') || rows[0]?.querySelector('.cart-remove') ||
            emptyCart.querySelector('a')).focus();
    }
}

renderShopCart();
