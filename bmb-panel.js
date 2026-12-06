const panelId = new URLSearchParams(location.search).get('id');
const isWallpaperProduct = document.body.dataset.category === 'wallpaper';
const record = (isWallpaperProduct ? wallpaperProducts : bmbProducts).find(item => item.id === panelId);

if (record) renderPanel(record);
else document.getElementById('panel-missing').hidden = false;

function renderPanel(item) {
    document.title = item.title + ' — Panorama Decor';
    document.getElementById('panel-title').textContent = item.title;
    document.getElementById('panel-type').textContent = item.kind || (isWallpaperProduct ? 'Обои' : 'Бамбуковые панели');
    document.getElementById('panel-brand').textContent = [item.brand || (!isWallpaperProduct && 'BMB Home'), item.collection].filter(Boolean).join(' · ');
    const article = document.getElementById('panel-article');
    article.textContent = item.sku ? 'Артикул ' + item.sku : '';
    article.hidden = !item.sku;
    document.getElementById('panel-code').textContent = item.sku ? ' / ' + item.sku : '';
    document.getElementById('panel-price').textContent = item.availability || item.retailPrice ||
        (item.showReferencePrices && item.supplierPrice ? 'Ориентир ' + item.supplierPrice : 'Стоимость по запросу');
    if (isWallpaperProduct) {
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?' + new URLSearchParams({category: 'wallpaper', view: 'products', brand: item.brand, collection: item.collectionId});
        categoryLink.textContent = item.collection;
    }
    const specs = document.getElementById('panel-specs');
    for (const [label, value] of [
        ['Артикул', item.sku], ['Тип', item.kind], ['Бренд', isWallpaperProduct && item.brand],
        ['Коллекция', item.collection], [isWallpaperProduct ? 'Размер рулона' : 'Размер', item.size],
        ...(item.specs ? Object.entries(item.specs) : [['Фактура', item.texture]])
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
    renderShopDescription(document.getElementById('panel-description'), item.description);
    if (!isWallpaperProduct && item.kind !== 'Профиль') renderPanelInstallation();
    const related = (isWallpaperProduct ? wallpaperProducts : bmbProducts)
        .filter(row => row !== item && row.img && (isWallpaperProduct
            ? row.collectionId === item.collectionId && row.brand === item.brand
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
            sku: item.sku, kind: item.kind, size: item.size, texture: item.texture
        }, document.getElementById('panel-cart-status'));
    });
    const subject = 'Panorama Decor — расчёт ' + (item.sku || item.title);
    const quantityLabel = isWallpaperProduct ? 'Количество рулонов:' : 'Размеры стены:';
    const body = ['Хочу рассчитать: ' + item.title, item.sku && 'Артикул: ' + item.sku, quantityLabel, 'Город:'].filter(Boolean).join('\r\n');
    request.href = 'mailto:lili.mulahanova@yandex.ru?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.getElementById('panel').hidden = false;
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
