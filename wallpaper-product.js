const wallpaperParams = new URLSearchParams(location.search);

(async () => {
    const id = wallpaperParams.get('id');
    try {
        const entry = id ? await loadShopProduct('wallpaper', id) : null;
        if (entry) renderWallpaperProduct(entry.item, entry.related);
        else showShopProductUnavailable('panel-missing');
    } catch (error) {
        showShopProductUnavailable('panel-missing', error);
    }
})();

function wallpaperLink(item) {
    return 'wallpaper.html?' + new URLSearchParams({id: item.id});
}

function renderWallpaperProduct(item, related) {
    const node = id => document.getElementById(id);
    const product = node('panel');
    const specs = item.specs || {};
    const collection = node('panel-category');
    const size = parseWallpaperSize(item);
    const price = item.retailPrice || (item.showReferencePrices && item.supplierPrice) || '';
    const unitPrice = shopPriceFromLabel(price);
    const amount = unitPrice?.amount ?? null;

    recordCatalogView(item);
    document.title = item.title + ' — Panorama Decor';
    setShopProductConsultation(item.title);
    collection.href = 'catalog.html?' + new URLSearchParams({
        category: 'wallpaper', view: 'products', brand: item.brand, collection: item.collectionId
    });
    collection.textContent = item.collection || item.brand;
    node('panel-code').textContent = ' / ' + item.sku;
    node('panel-brand').textContent = item.brand;
    node('panel-title').textContent = item.title;
    node('panel-collection').textContent = item.collection;
    node('panel-article').textContent = 'Артикул ' + item.sku;
    node('panel-price').textContent = item.availability || price || 'Стоимость по запросу';
    node('wallpaper-roll-width').textContent = size.width ? panelNumber.format(size.width / 1000) + ' м' : 'Уточнить';
    node('wallpaper-roll-length').textContent = size.length ? panelNumber.format(size.length / 1000) + ' м' : 'Уточнить';
    node('wallpaper-roll-width').setAttribute('aria-label', 'Ширина: ' + node('wallpaper-roll-width').textContent);
    node('wallpaper-roll-length').setAttribute('aria-label', 'Длина: ' + node('wallpaper-roll-length').textContent);
    node('wallpaper-ask-repeat').hidden = size.repeat !== null;
    node('wallpaper-repeat').hidden = size.repeat === null;
    if (size.repeat !== null) node('wallpaper-repeat').textContent =
        size.repeat === 0 ? 'Без подгонки' : panelNumber.format(size.repeat / 10) + ' см';
    node('wallpaper-rapport-note').textContent = size.repeat === null ? 'Уточните шаг повторения у специалиста.' :
        size.repeat === 0 ? 'Для этого рисунка подгонка не требуется.' : 'Шаг для этого артикула — ' + panelNumber.format(size.repeat / 10) + ' см.';
    if (size.repeat === null) setupWallpaperRepeatRequest(item);

    const photos = [...new Set([...(item.photos || []), item.img].filter(Boolean))];
    const image = node('panel-img');
    const gallery = node('panel-gallery');
    setupShopGallery(image, gallery, node('panel-image-missing'), item.title, photos, item.imageBackup || item.img);
    addPanelGalleryArrows(image, gallery);
    setupProductFavorite(node('wallpaper-favorite'), wallpaperLink(item), item.title, item.img);
    renderShopDescription(node('panel-description'), item.description);
    const overview = ['Вид обоев', 'Основа', 'Рисунок', 'Цвет', 'Тип обоев', 'Помещение', 'Стиль', 'Год', 'Тон', 'Покрытие'];
    const overviewSpecs = overview.map(label => [label, specs[label]]);
    renderWallpaperSpecs(node('panel-specs'), overviewSpecs);
    renderWallpaperSpecs(node('wallpaper-specs').querySelector('dl'), [
        ['Бренд', item.brand], ['Коллекция', item.collection], ['Артикул', item.sku], ['Размер рулона', item.size],
        ...overviewSpecs
    ]);

    for (const [icon, label, value] of [
        ['◇', 'Стиль', specs['Стиль']], ['▱', 'Основа', specs['Основа'] || item.material],
        ['⌂', 'Помещение', specs['Помещение']], ['↔', 'Ширина рулона', size.width && panelNumber.format(size.width / 1000) + ' м']
    ]) {
        if (!value) continue;
        const fact = document.createElement('li');
        const symbol = document.createElement('span');
        symbol.textContent = icon;
        symbol.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        const name = document.createElement('strong');
        name.textContent = label;
        text.append(name, value);
        fact.append(symbol, text);
        node('wallpaper-facts').append(fact);
    }
    const tablist = product.querySelector('.product-info-tabs');
    setupProductInfoTabs(tablist, location.hash === '#panel-details-title' ? 1 : 0);
    for (const button of product.querySelectorAll('[data-show-info]')) {
        button.addEventListener('click', () => {
            const tab = node(button.dataset.showInfo);
            tab.click();
            tab.focus({preventScroll: true});
            tablist.scrollIntoView({
                block: 'nearest',
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
            });
        });
    }

    setupWallpaperOrder(item, price, amount, Boolean(unitPrice?.from), size);
    renderShopRelated(node('panel-related'), related, wallpaperLink, collection.href);
    product.hidden = false;
}

function setupWallpaperRepeatRequest(item) {
    const dialog = document.getElementById('wallpaper-repeat-request');
    const form = document.getElementById('wallpaper-repeat-request-form');
    const {name, phone} = form.elements;
    const product = item.title + ' · Артикул ' + item.sku;

    document.getElementById('wallpaper-repeat-request-product').textContent = product;
    document.getElementById('wallpaper-ask-repeat').addEventListener('click', () => dialog.showModal());
    document.getElementById('wallpaper-repeat-request-close').addEventListener('click', () => dialog.close());
    for (const field of [name, phone]) {
        field.addEventListener('input', () => field.setCustomValidity(''));
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        const digits = phone.value.replace(/\D/g, '');
        name.setCustomValidity(name.value.trim() ? '' : 'Введите ваше имя.');
        phone.setCustomValidity(digits.length >= 10 && digits.length <= 15 ? '' : 'Введите номер телефона с кодом города или страны.');
        if (!form.reportValidity()) return;

        const subject = 'Panorama Decor — уточнить раппорт';
        const body = [
            'Подскажите, пожалуйста, шаг повторения рисунка для этих обоев.',
            product,
            new URL(wallpaperLink(item), location.href).href,
            'Имя: ' + name.value.trim(),
            'Телефон: ' + phone.value.trim()
        ].join('\r\n');
        location.href = 'mailto:lili.mulahanova@yandex.ru?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(body);
    });
}

function renderWallpaperSpecs(list, specs) {
    for (const [label, value] of specs) {
        if (!value) continue;
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        list.append(row);
    }
}

function parseWallpaperSize(item) {
    const size = item.size?.match(/([\d.,]+)\s*[×xх]\s*([\d.,]+)\s*м/i);
    const repeat = item.specs?.['Раппорт'] || item.size?.match(/подгон\w*\s+([\d.,]+)\s*[cс]м/i)?.[1];
    const length = size?.[1] || item.specs?.['Длина'];
    const width = size?.[2] || item.specs?.['Ширина'];
    const toMillimeters = (value, scale) => {
        const number = value?.match(/[\d]+(?:[,.]\d+)?/)?.[0];
        return number ? Math.round(Number(number.replace(',', '.')) * scale) : null;
    };
    return {
        length: toMillimeters(length, 1000),
        width: toMillimeters(width, 1000),
        repeat: repeat && /без подгонки/i.test(repeat) ? 0 : toMillimeters(repeat, 10)
    };
}

function setupWallpaperOrder(item, price, amount, from, size) {
    const node = id => document.getElementById(id);
    const quantity = node('wallpaper-count');
    const less = node('wallpaper-less');
    const more = node('wallpaper-more');
    const cart = node('panel-add');
    const trigger = node('wallpaper-wall-open');
    const consult = node('panel-request');
    const max = Number(quantity.max);
    const services = Array.from(document.querySelectorAll('.wallpaper-services input'));
    const selectedServices = () => services.filter(input => input.checked).map(input => input.value).join(', ');
    const count = () => Math.min(max, Math.max(1, Math.floor(quantity.valueAsNumber || 1)));
    node('wallpaper-unit-price').textContent = amount === null ? price || 'По запросу' : panelMoney(amount, from);
    cart.hidden = Boolean(item.availability);
    moveShopActionsOnDesktop(node('wallpaper-desktop-actions'), cart.closest('.shop-product-actions'), node('panel-cart-status'));
    const action = cart.hidden ? null : setupMobileProductAction({
        target: size.width && size.length ? trigger : quantity,
        submit: cart,
        label: size.width && size.length ? 'Рассчитать по стене' : 'Выбрать количество'
    });
    function update() {
        const rolls = count();
        less.disabled = rolls === 1;
        more.disabled = rolls === max;
        node('wallpaper-total-row').hidden = rolls === 1;
        node('wallpaper-total-label').textContent = 'Стоимость · ' + panelNumber.format(rolls) + ' шт.';
        node('wallpaper-total').textContent = amount === null ? 'По запросу' : panelMoney(rolls * amount, from);
        const message = [
            item.title, 'Артикул ' + item.sku, 'Количество рулонов: ' + rolls,
            selectedServices() && 'Нужен расчёт: ' + selectedServices()
        ].filter(Boolean).join('\r\n');
        consult.href = shopConsultationLink({product: item.title, details: message, source: wallpaperLink(item)});
        action?.update(rolls + ' рул. · ' + node('wallpaper-total').textContent);
    }
    function setCount(rolls) {
        quantity.value = rolls;
        action?.complete();
        update();
    }
    less.addEventListener('click', () => setCount(count() - 1));
    more.addEventListener('click', () => setCount(count() + 1));
    quantity.addEventListener('input', () => {
        action?.complete();
        update();
    });
    quantity.addEventListener('change', () => setCount(count()));
    services.forEach(input => input.addEventListener('change', update));
    cart.addEventListener('click', () => {
        putInShopCart({
            href: wallpaperLink(item), image: item.img || item.photos?.[0], title: item.title,
            sku: item.sku, kind: item.kind, size: item.size, priceLabel: price,
            unitAmount: amount, priceFrom: from, options: selectedServices() || undefined
        }, node('panel-cart-status'), count());
    });
    update();

    const dialog = node('wallpaper-wall');
    const form = node('wallpaper-wall-form');
    const result = node('wallpaper-wall-result');
    const apply = node('wallpaper-apply-count');
    const repeatField = form.elements.repeat;
    let calculated = null;
    trigger.hidden = !size.width || !size.length;
    repeatField.closest('label').hidden = size.repeat !== null;
    trigger.addEventListener('click', () => dialog.showModal());
    node('wallpaper-wall-close').addEventListener('click', () => dialog.close());
    function calculate() {
        calculated = null;
        apply.disabled = true;
        result.textContent = '';
        if (!form.checkValidity()) return;
        const width = Math.round(form.elements.width.valueAsNumber * 10);
        const height = Math.round(form.elements.height.valueAsNumber * 10);
        const repeat = size.repeat ?? (repeatField.value ? Math.round(repeatField.valueAsNumber * 10) : null);
        const strip = height + 100;
        const cut = repeat ? Math.ceil(strip / repeat) * repeat : strip;
        const stripsPerRoll = Math.floor(size.length / cut);
        if (!stripsPerRoll) {
            result.textContent = 'Для этой высоты рулона не хватает на целое полотно с припуском. Уточните раскрой у специалиста.';
            return;
        }
        const strips = Math.ceil(width / size.width);
        calculated = Math.ceil(strips / stripsPerRoll);
        result.textContent = (repeat === null ? 'Минимум без подгонки: ' : 'Расчётное количество: ') +
            panelNumber.format(calculated) + ' шт. · полотен на стену: ' + panelNumber.format(strips) +
            (repeat === null ? '. Уточните раппорт перед заказом.' : '.');
        apply.disabled = calculated > max;
    }
    form.addEventListener('input', calculate);
    form.addEventListener('submit', event => {
        event.preventDefault();
        calculate();
    });
    apply.addEventListener('click', () => {
        if (calculated === null || calculated > max) return;
        dialog.close();
        if (!action?.complete(true)) quantity.focus();
        setCount(calculated);
    });
}
