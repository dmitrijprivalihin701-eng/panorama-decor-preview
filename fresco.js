const query = new URLSearchParams(location.search);
const item = frescoProducts.find(row => row.brand === query.get('brand') && row.sku === query.get('sku'));
const product = document.getElementById('product');

if (item) showProduct(frescoInfo(item), frescoDetails[item.brand + ':' + item.sku]?.description ?? item.description);
else document.getElementById('product-missing').hidden = false;

function productPriceLabel(info, reference = info.supplierPrice) {
    if (info.retailPrice) return info.retailPrice;
    if (!info.showReferencePrices || !reference) return 'Стоимость по размерам';
    return info.brand === 'Ортограф' ? reference : 'Ориентир ' + reference;
}

function showProduct(info, description) {
    document.title = info.title + ' — Panorama Decor';
    document.getElementById('product-code').textContent = info.sku;
    document.getElementById('product-name-crumb').textContent = info.title;
    const category = wallArtCategory(info);
    const categoryLink = document.getElementById('product-category');
    const categoryParams = new URLSearchParams({category});
    if (category === 'fresco' || category === 'panno') categoryParams.set('brand', info.brand);
    categoryLink.href = 'catalog.html?' + categoryParams;
    categoryLink.textContent = {panno: 'Панно', fresco: 'Фрески', wallpaper: 'Обои'}[category];
    const productKind = ['Панно под заказ', photoPannoTitle].includes(info.kind)
        ? wallArtBrandTitle(info.brand, category)
        : categoryLink.textContent;
    document.getElementById('product-type').textContent = {fresco: 'Фреска', panno: 'Панно', wallpaper: 'Обои'}[category];
    document.getElementById('product-kind').textContent = [info.brand, info.collection].filter(Boolean).join(' · ');
    document.getElementById('product-title').textContent = info.title;
    document.getElementById('product-price').textContent = productPriceLabel(info);
    renderShopDescription(document.getElementById('product-description'), description);
    const photos = info.photos?.length
        ? [...new Set([...info.photos, info.img].filter(Boolean))]
        : [info.largeImage || info.img].filter(Boolean);
    const showPhoto = setupShopGallery(document.getElementById('product-image'), document.getElementById('product-gallery'),
        document.getElementById('product-image-missing'), info.title, photos, info.imageBackup || info.img);
    const selectedColor = configureColors(info.colorOptions, showPhoto);

    const specs = document.getElementById('product-specs');
    for (const [label, value] of [
        ['Артикул', info.sku], ['Тип', info.kind || 'Фреска'], ['Серия', info.collection], ['Дизайн', info.author],
        ['Сюжет', (info.themes || info.tags)?.join(', ')], ['Материал', info.material], ['Размер полотна', 'По ширине и высоте стены'], ['Размер сюжета', info.referenceSize],
        ['Минимальный метраж', info.minimumArea],
        ['Фактура', !info.textures?.length && info.texture],
        ...Object.entries(info.specifications || {})
    ]) {
        if (!value) continue;
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        specs.append(row);
    }
    for (const [label, href] of Object.entries(info.specificationImages || {})) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        const link = document.createElement('a');
        term.textContent = label;
        link.textContent = 'Посмотреть';
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        detail.append(link);
        row.append(term, detail);
        specs.append(row);
    }
    if (info.variantSkus?.length) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = 'Другие оттенки';
        for (const [index, sku] of info.variantSkus.entries()) {
            const link = document.createElement('a');
            link.href = frescoLink({brand: info.brand, sku});
            link.textContent = sku;
            if (index) detail.append(' · ');
            detail.append(link);
        }
        row.append(term, detail);
        specs.append(row);
    }
    product.hidden = false;
    if (info.kind !== 'Фактура фрески') {
        const candidates = frescoProducts.filter(row => row.sku !== info.sku && row.brand === info.brand &&
            row.kind !== 'Фактура фрески' && wallArtCategory(row) === category && row.img);
        const related = candidates.filter(row => row.collection === info.collection);
        renderShopRelated(document.getElementById('product-related'), related.length >= 3 ? related : candidates,
            frescoLink, categoryLink.href);
    }
    configureRequest(info, selectedColor, productKind);
}

function configureColors(options, showPhoto) {
    let activeColor;
    if (options?.length) {
        const grid = document.getElementById('color-grid');
        for (const option of options) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'product-swatch';
            button.setAttribute('aria-pressed', 'false');
            const image = document.createElement('img');
            image.alt = '';
            image.loading = 'lazy';
            image.referrerPolicy = 'no-referrer';
            image.addEventListener('error', () => {
                if (option.thumbnail && image.src !== option.image) {
                    image.src = option.image;
                } else {
                    image.remove();
                }
            });
            image.src = option.thumbnail || option.image;
            const label = document.createElement('span');
            label.textContent = option.label;
            button.append(image, label);
            button.addEventListener('click', () => {
                activeColor = option;
                for (const choice of grid.children) choice.setAttribute('aria-pressed', String(choice === button));
                showPhoto(option.image);
            });
            grid.append(button);
        }
        document.getElementById('product-colors').hidden = false;
    }
    return () => activeColor;
}

function configureRequest(info, selectedColor, productKind) {
    const form = document.getElementById('fresco-request');
    const texture = document.getElementById('product-texture');
    const areaOutput = document.getElementById('product-area');
    const textures = productTextures(info);
    const grid = document.getElementById('swatch-grid');
    const isRoomReformPanno = info.brand === 'Room Reform' && info.kind === 'Фотопанно';
    if (textures.length) {
        if (isRoomReformPanno) document.getElementById('swatch-heading').textContent = 'Материал';
        texture.add(new Option(isRoomReformPanno ? 'Выбрать материал' : 'Выбрать фактуру', ''));
        for (const option of textures) {
            texture.add(new Option(option.name, option.name));
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'product-swatch';
            button.dataset.texture = option.name;
            button.setAttribute('aria-pressed', 'false');
            const fallback = document.createElement('small');
            fallback.textContent = option.image ? '' : 'Фото по запросу';
            button.append(fallback);
            if (option.image) {
                const image = document.createElement('img');
                image.alt = '';
                image.loading = 'lazy';
                image.referrerPolicy = 'no-referrer';
                image.addEventListener('load', () => fallback.remove(), {once: true});
                image.addEventListener('error', () => {
                    image.remove();
                    fallback.textContent = 'Фото по запросу';
                }, {once: true});
                image.src = option.image;
                button.prepend(image);
            }
            const label = document.createElement('span');
            label.textContent = option.name;
            button.append(label);
            if (info.showReferencePrices && option.price) {
                const rate = document.createElement('span');
                rate.className = 'product-swatch-rate';
                rate.textContent = frescoPricePerMeter(option.price);
                button.append(rate);
            }
            button.addEventListener('click', () => {
                texture.value = option.name;
                texture.dispatchEvent(new Event('change'));
            });
            grid.append(button);
        }
        document.getElementById('texture-choice').hidden = false;
        document.getElementById('product-swatches').hidden = false;
        document.getElementById('product-texture-link').hidden = false;
    }
    const numberFormat = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});
    function dimensions() {
        return [form.elements.width.valueAsNumber, form.elements.height.valueAsNumber];
    }
    form.addEventListener('input', () => {
        const [width, height] = dimensions();
        areaOutput.textContent = width > 0 && height > 0
            ? 'Площадь: ' + numberFormat.format(width * height / 10000) + ' м²'
            : '';
    });
    texture.addEventListener('change', () => {
        for (const swatch of grid.children) swatch.setAttribute('aria-pressed', String(swatch.dataset.texture === texture.value));
        const option = textures.find(entry => entry.name === texture.value);
        const reference = option?.price ? frescoPricePerMeter(option.price) : info.supplierPrice;
        document.getElementById('product-price').textContent = option?.retailPrice || productPriceLabel(info, reference);
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const [width, height] = dimensions();
        const color = selectedColor();
        if (event.submitter?.value === 'cart') {
            putInShopCart({
                href: shopProductHref(), image: color?.image || info.img || info.photos?.[0], title: info.title, sku: info.sku,
                kind: productKind,
                width, height, texture: texture.value, color: color?.label
            }, document.getElementById('product-cart-status'));
            return;
        }
        const subject = 'Panorama Decor — расчёт ' + info.sku;
        const lines = [
            'Хочу рассчитать: ' + info.title,
            'Артикул: ' + info.sku,
            'Коллекция: ' + info.brand,
            'Размер стены: ' + width + ' × ' + height + ' см',
            color && color.label,
            texture.value && (isRoomReformPanno ? 'Материал: ' : 'Фактура: ') + texture.value
        ].filter(Boolean);
        location.href = 'mailto:lili.mulahanova@yandex.ru?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(lines.join('\r\n'));
    });
}
