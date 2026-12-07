const panelParams = new URLSearchParams(location.search);
const panelId = panelParams.get('id');
const isWallpaperProduct = document.body.dataset.category === 'wallpaper';
const panelProducts = isWallpaperProduct ? wallpaperProducts : bmbProducts.concat(standartProducts);
const record = panelProducts.find(item => item.id === panelId);

if (record) renderPanel(record);
else document.getElementById('panel-missing').hidden = false;

function renderPanel(item) {
    const isStandartPanel = item.id.startsWith('dzsp-standart-');
    document.title = item.title + ' — Panorama Decor';
    document.getElementById('panel-title').textContent = item.title;
    document.getElementById('panel-type').textContent = item.kind || (isWallpaperProduct ? 'Обои' : 'Бамбуковые панели');
    document.getElementById('panel-brand').textContent = [item.brand || (!isWallpaperProduct && 'BMB Home'), item.collection].filter(Boolean).join(' · ');
    const article = document.getElementById('panel-article');
    article.textContent = item.sku ? 'Артикул ' + item.sku : '';
    article.hidden = !item.sku;
    document.getElementById('panel-code').textContent = item.sku ? ' / ' + item.sku : '';
    document.getElementById('panel-price').textContent = item.availability || item.retailPrice ||
        (item.showReferencePrices && item.supplierPrice ? item.supplierPrice : 'Стоимость по запросу');
    if (isWallpaperProduct) {
        recordCatalogView(item);
        addInteriorPreview(document.getElementById('panel'), item, () => item.img || item.photos[0]);
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?' + new URLSearchParams({category: 'wallpaper', view: 'products', brand: item.brand, collection: item.collectionId});
        categoryLink.textContent = item.collection;
    } else if (isStandartPanel) {
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?category=bamboo&line=standart';
        categoryLink.textContent = 'Бамбуковые панели / Standart';
        document.getElementById('panel-source').href = item.source;
        document.getElementById('panel-source-line').hidden = false;
    }
    const specs = document.getElementById('panel-specs');
    for (const [label, value] of [
        ['Артикул', item.sku], ['Тип', item.kind], ['Бренд', isWallpaperProduct && item.brand],
        ['Коллекция', item.collection], [isWallpaperProduct ? 'Размер рулона' : 'Размер', !isStandartPanel && item.size],
        ...(item.specs ? Object.entries(item.specs) : [['Фактура', item.texture]])
    ]) {
        if (!value || (isStandartPanel && label === 'Толщина')) continue;
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        specs.append(row);
    }
    if (!isStandartPanel) renderShopDescription(document.getElementById('panel-description'), item.description);
    if (!isWallpaperProduct && !isStandartPanel && item.kind !== 'Профиль') renderPanelInstallation();
    const selectedStandart = isStandartPanel ? setupStandartPanel(item, specs) : null;
    const related = panelProducts.filter(row => row !== item && row.img && row.brand === item.brand &&
        (isWallpaperProduct ? row.collectionId === item.collectionId
            : isStandartPanel ? row.collection === item.collection && row.texture === item.texture
            : row.kind === item.kind));
    renderShopRelated(document.getElementById('panel-related'), related,
        row => location.pathname.split('/').pop() + '?' + new URLSearchParams({id: row.id}),
        document.getElementById('panel-category').href);
    setupShopGallery(document.getElementById('panel-img'), document.getElementById('panel-gallery'),
        document.getElementById('panel-image-missing'), item.title, item.photos, item.img);
    const addToCart = document.getElementById('panel-add');
    const request = document.getElementById('panel-request');
    addToCart.hidden = Boolean(item.availability);
    request.hidden = Boolean(item.availability);
    addToCart.addEventListener('click', () => {
        putInShopCart({
            href: shopProductHref(), image: item.img || item.photos[0], title: item.title,
            sku: item.sku, kind: item.kind, size: item.size, texture: item.texture,
            ...selectedStandart?.()
        }, document.getElementById('panel-cart-status'));
    });
    const subject = 'Panorama Decor — расчёт ' + (item.sku || item.title);
    const quantityLabel = isWallpaperProduct ? 'Количество рулонов:' : 'Размеры стены:';
    function updateRequestLink() {
        const variant = selectedStandart?.();
        const body = [
            'Хочу рассчитать: ' + item.title,
            item.sku && 'Артикул: ' + item.sku,
            variant && 'Панель: ' + variant.size + ' · ' + variant.texture,
            quantityLabel, 'Город:'
        ].filter(Boolean).join('\r\n');
        request.href = 'mailto:lili.mulahanova@yandex.ru?subject=' +
            encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    }
    if (selectedStandart) document.getElementById('standart-panel-options').addEventListener('change', updateRequestLink);
    updateRequestLink();
    document.getElementById('panel').hidden = false;
}

function setupStandartPanel(item, specs) {
    const panel = document.getElementById('panel');
    const options = document.getElementById('standart-panel-options');
    const length = document.getElementById('standart-length');
    const thickness = document.getElementById('standart-thickness');
    const price = document.getElementById('panel-price');
    if (panelParams.get('length') === '3300') length.value = '3300';
    if (panelParams.get('thickness') === '8') thickness.value = '8';
    panel.classList.add('standart-panel');
    const characteristics = specs.closest('section');
    characteristics.classList.add('standart-panel-specs');
    options.before(characteristics);
    panel.querySelector('.product-detail-grid').hidden = true;
    panel.querySelector('.panel-description-link').hidden = true;
    panel.querySelector('.panel-specs-link').hidden = true;
    const installationLink = document.getElementById('panel-installation-link');
    installationLink.href = '#standart-installation';
    installationLink.hidden = false;
    document.getElementById('standart-installation').hidden = false;
    renderPanelProfileGallery(document.getElementById('standart-profile-gallery'));

    function currentVariant() {
        return {
            href: 'panel.html?' + new URLSearchParams({id: item.id, length: length.value, thickness: thickness.value}),
            width: standartPanelWidth / 10,
            height: Number(length.value) / 10,
            size: length.selectedOptions[0].textContent,
            texture: item.texture + ' · ' + thickness.value + ' мм',
            priceLabel: standartPanelPrice(Number(length.value), thickness.value)
        };
    }

    function updatePrice() {
        price.textContent = currentVariant().priceLabel;
    }

    options.hidden = false;
    options.addEventListener('change', updatePrice);
    updatePrice();
    return currentVariant;
}

function renderPanelInstallation() {
    const list = document.getElementById('panel-mounting-profiles');
    const profiles = bmbProducts.filter(item => item.kind === 'Профиль');
    if (!profiles.length) return;
    for (const profile of profiles) {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = 'panel.html?' + new URLSearchParams({id: profile.id});
        const image = document.createElement('img');
        image.src = profile.img;
        image.alt = '';
        image.referrerPolicy = 'no-referrer';
        image.loading = 'lazy';
        const name = document.createElement('span');
        name.textContent = profile.title.replace(' mm', ' мм').replace('наружний', 'наружный').replace(/^Cкрытый/, 'Скрытый');
        const code = document.createElement('small');
        code.textContent = profile.sku;
        const copy = document.createElement('span');
        copy.append(name, code);
        link.append(image, copy);
        row.append(link);
        list.append(row);
    }
    document.getElementById('panel-installation-link').hidden = false;
    document.getElementById('panel-installation').hidden = false;
}
