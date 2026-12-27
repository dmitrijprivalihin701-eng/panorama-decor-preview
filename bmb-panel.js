const panelParams = new URLSearchParams(location.search);
const panelId = panelParams.get('id');
const isWallpaperProduct = document.body.dataset.category === 'wallpaper';
const panelProducts = isWallpaperProduct ? wallpaperProducts : bmbProducts.concat(standartProducts, panels260518Products, slatPanelProducts, newWallPanelProducts);
const record = panelProducts.find(item => item.id === panelId);

if (record) renderPanel(record);
else document.getElementById('panel-missing').hidden = false;

function renderPanel(item) {
    item = catalogStockRecord(item,item.id);
    const isStandartPanel = item.id.startsWith('dzsp-standart-');
    const isSupplierPanel = !isWallpaperProduct && item.collection === panels260518Collection.title;
    const supplierCollection = isWallpaperProduct ? null : [slatPanelsCollection, newWallPanelsCollection]
        .find(collection => collection.title === item.collection);
    const profileOffer = bmbProfileOffer(item);
    document.title = item.title + ' — Panorama Decor';
    setShopProductConsultation(item.title);
    document.getElementById('panel-title').textContent = item.title;
    document.getElementById('panel-type').textContent = item.kind || (isWallpaperProduct ? 'Обои' : 'Бамбуковые панели');
    document.getElementById('panel-brand').textContent = [item.brand || (!isWallpaperProduct && !isSupplierPanel && 'BMB Home'), item.collection].filter(Boolean).join(' · ');
    const article = document.getElementById('panel-article');
    article.textContent = item.sku ? 'Артикул ' + item.sku : '';
    article.hidden = !item.sku;
    document.getElementById('panel-code').textContent = item.sku ? ' / ' + item.sku : '';
    document.getElementById('panel-price').textContent = item.retailPrice || profileOffer?.priceLabel ||
        (item.showReferencePrices && item.supplierPrice ? item.supplierPrice : 'Стоимость по запросу');
    productStock(document.getElementById('panel-price'),item);
    const dimensions = item.size?.match(/^(\d+)\s*×\s*(\d+)\s*×\s*\d+(?:[.,]\d+)?\s*мм/);
    if (supplierCollection && dimensions && !item.width && !item.height && Number(dimensions[1]) > Number(dimensions[2])) {
        item = {...item,width:Number(dimensions[2])/10,height:Number(dimensions[1])/10};
    }
    const mobileFacts = document.getElementById('panel-mobile-facts');
    if (mobileFacts) {
        for (const value of [!isStandartPanel && item.size, item.texture].filter(Boolean)) {
            const fact = document.createElement('span');
            fact.textContent = value;
            mobileFacts.append(fact);
        }
        mobileFacts.hidden = !mobileFacts.childElementCount;
    }
    if (isWallpaperProduct) {
        recordCatalogView(item);
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?' + new URLSearchParams({category: 'wallpaper', view: 'products', brand: item.brand, collection: item.collectionId});
        categoryLink.textContent = item.collection;
    } else if (isStandartPanel) {
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?category=bamboo&line=standart';
        categoryLink.textContent = 'Бамбуковые панели / Standart';
    } else if (isSupplierPanel) {
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?' + new URLSearchParams({category: 'bamboo', line: panels260518Collection.line});
        categoryLink.textContent = 'Бамбуковые панели / ' + panels260518Collection.title;
    }
    if (supplierCollection) {
        const categoryLink = document.getElementById('panel-category');
        categoryLink.href = 'catalog.html?' + new URLSearchParams({category: 'bamboo', line: supplierCollection.line});
        categoryLink.textContent = 'Бамбуковые панели / ' + supplierCollection.title;
    }
    const specs = document.getElementById('panel-specs');
    for (const [label, value] of [
        ['Артикул', item.sku], ['Тип', item.kind], ['Бренд', isWallpaperProduct && item.brand],
        ['Коллекция', item.collection], ['Материал', supplierCollection && item.material], [isWallpaperProduct ? 'Размер рулона' : 'Размер', !isStandartPanel && item.size],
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
    if (item.specsSource || item.providerUrl) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const description = document.createElement('dd');
        const source = document.createElement('a');
        term.textContent = 'Источник характеристик';
        source.textContent = item.providerUrl ? item.brand : 'Bamburum · артикул ' + item.specs['Артикул поставщика'];
        source.href = item.providerUrl || item.specsSource;
        source.target = '_blank';
        source.rel = 'noopener';
        description.append(source);
        row.append(term, description);
        specs.append(row);
    }
    if (profileOffer) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        const source = document.createElement('a');
        term.textContent = 'Цена поставщика';
        source.textContent = 'Прайс Bamburum · ' + item.sku;
        source.href = profileOffer.priceSource;
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
        detail.append(source);
        row.append(term, detail);
        specs.append(row);
    }
    const about = document.createElement('details');
    const heading = document.createElement('summary');
    heading.textContent = 'Описание';
    about.append(heading);
    renderShopDescription(about, item.description?.length ? item.description : productSummary(item));
    document.getElementById('panel-title').after(about);
    const supplierGallery = isSupplierPanel ? setupSupplierInstallation() : null;
    if (!isWallpaperProduct && !isStandartPanel && !isSupplierPanel && !supplierCollection && item.kind !== 'Профиль') renderPanelInstallation();
    const selectedStandart = isStandartPanel ? setupStandartPanel(item) : null;
    const related = panelProducts.filter(row => row !== item && row.img && row.brand === item.brand &&
        (isWallpaperProduct ? row.collectionId === item.collectionId
            : row.collection === item.collection && row.kind === item.kind));
    renderShopRelated(document.getElementById('panel-related'), related,
        row => location.pathname.split('/').pop() + '?' + new URLSearchParams({id: row.id}),
        document.getElementById('panel-category').href);
    const image = document.getElementById('panel-img');
    const gallery = document.getElementById('panel-gallery');
    setupShopGallery(image, gallery,
        document.getElementById('panel-image-missing'), item.title, item.photos || [item.img].filter(Boolean), item.img);
    const addToCart = document.getElementById('panel-add');
    const request = document.getElementById('panel-request');
    addToCart.hidden = catalogStockBlocksOrder(item);
    request.hidden = catalogStockBlocksOrder(item);
    const orderContainer = document.getElementById('panel-order-tools');
    const installationId = isStandartPanel ? 'standart-installation' :
        isSupplierPanel ? 'supplier-installation' : 'panel-installation';
    const hasInstallation = document.getElementById(installationId)?.hidden === false;
    const mediaDetails = document.getElementById('panel-media-details');
    const order = orderContainer && item.kind !== 'Профиль' && !catalogStockBlocksOrder(item)
        ? setupPanelOrder(orderContainer, hasInstallation ? installationId : '', updateRequestLink)
        : null;
    setupPanelOrderAction(orderContainer, addToCart);
    if (!isWallpaperProduct) addPanelFavorite(image, item.title, item.img);
    if (mediaDetails) {
        addPanelGalleryArrows(image, gallery);
        mediaDetails.append(specs.closest('section'));
        if (hasInstallation && !isSupplierPanel) {
            addPanelProfilePreview(mediaDetails, installationId);
        }
        const profileGallery = supplierGallery || (isStandartPanel && document.getElementById('standart-profile-gallery'));
        if (profileGallery && order) addPanelProfileOrdering(profileGallery, order,
            isSupplierPanel ? 'bamburum' : 'standart', isSupplierPanel ? panels260518Profiles : []);
    }
    if (mediaDetails) {
        const details = document.querySelector('#panel .shop-product-details');
        details.insertAdjacentHTML('beforeend', addPanelDelivery('panel-delivery'));
        setupPanelDetailTabs(hasInstallation ? document.getElementById(installationId) : null, document.getElementById('panel-delivery'));
    }
    function currentCartLine() {
        const variant = selectedStandart?.();
        return {
            href: shopProductHref(), image: item.img || item.photos[0], title: item.title,
            sku: item.sku, kind: item.kind, size: item.size, texture: item.texture,
            priceLabel: isSupplierPanel || supplierCollection ? item.supplierPrice : undefined,
            width: item.width, height: item.height,
            priceFrom: Boolean(variant), unitAmount: variant ? variant.unitPrice * variant.width * variant.height / 10000 : item.supplierUnitPrice,
            ...variant, ...profileOffer,
            options: order?.serviceLabel() || undefined
        };
    }
    function syncPriceAction() {
        if (catalogStockBlocksOrder(item)) return;
        addToCart.textContent = shopCanOrder(currentCartLine()) ? 'В корзину' : 'Узнать стоимость';
    }
    addToCart.addEventListener('click', () => {
        const line=currentCartLine(), accessories=order?.profileCartItems() || [];
        if (!shopCanOrder(line) || accessories.some(a=>!shopCanOrder(a))) {
            shopRequestPrice({...item,...line}, ['Количество: '+(order?.count() ?? 1),order?.serviceLabel(),...accessories.map(a=>[a.title,a.sku,a.quantity].filter(Boolean).join(' · '))].filter(Boolean).join('\n'));return;
        }
        putInShopCart(line, document.getElementById('panel-cart-status'), order?.count() ?? 1, accessories);
    });
    syncPriceAction();
    document.addEventListener('change',syncPriceAction);
    const quantityLabel = isWallpaperProduct ? 'Количество рулонов:' : 'Размеры стены:';
    function updateRequestLink(orderDetails = []) {
        const variant = selectedStandart?.();
        const body = [
            'Хочу рассчитать: ' + item.title,
            item.sku && 'Артикул: ' + item.sku,
            variant && 'Панель: ' + variant.size + ' · ' + variant.texture,
            ...orderDetails, quantityLabel, 'Город:'
        ].filter(Boolean).join('\r\n');
        request.href = shopConsultationLink({product: item.title, details: body, source: variant?.href || shopProductHref()});
    }
    if (order) {
        const refreshOrder = () => {
            const variant = selectedStandart?.();
            const areaRate = document.getElementById('panel-area-rate');
            if (variant) {
                areaRate.textContent = panelMoney(variant.unitPrice) + ' / м²';
                areaRate.hidden = false;
            }
            order.update(variant ? {
                width: variant.width, height: variant.height,
                price: variant.unitPrice * variant.width * variant.height / 10000,
                from: true, image: item.img
            } : {width: item.width, height: item.height, price: item.supplierUnitPrice ?? null, image: item.img});
        };
        if (selectedStandart) document.getElementById('standart-panel-options').addEventListener('change', refreshOrder);
        refreshOrder();
    } else {
        updateRequestLink();
    }
    document.getElementById('panel').hidden = false;
}

function setupSupplierInstallation() {
    const installation = document.getElementById('supplier-installation');
    const tab = document.getElementById('panel-installation-link');
    const gallery = document.getElementById('supplier-profile-gallery');
    tab.setAttribute('aria-controls', installation.id);
    tab.hidden = false;
    installation.hidden = false;
    for (const {code, title, color, size, image} of panels260518Profiles) {
        const profile = document.createElement('figure');
        profile.dataset.profileCode = code;
        const caption = document.createElement('figcaption');
        caption.textContent = [title, color, code, size].join(' · ');
        const photo = document.createElement('img');
        photo.src = image;
        photo.alt = title + ' · ' + color;
        photo.loading = 'lazy';
        profile.append(caption, photo);
        gallery.append(profile);
    }
    return gallery;
}

function setupStandartPanel(item) {
    const panel = document.getElementById('panel');
    const options = document.getElementById('standart-panel-options');
    const lengths = options.querySelector('.panel-size-menu');
    const length = () => lengths.querySelector('[name=standart-length]:checked');
    const lengthLabel = document.getElementById('standart-length-value');
    const thickness = () => options.querySelector('[name=standart-thickness]:checked').value;
    const price = document.getElementById('panel-price');
    if (panelParams.get('length') === '3300') lengths.querySelector('[value="3300"]').checked = true;
    if (panelParams.get('thickness') === '8') options.querySelector('[name=standart-thickness][value="8"]').checked = true;
    panel.classList.add('standart-panel');
    panel.querySelector('.product-detail-grid').hidden = true;
    const installationLink = document.getElementById('panel-installation-link');
    installationLink.setAttribute('aria-controls', 'standart-installation');
    installationLink.hidden = false;
    document.getElementById('standart-installation').hidden = false;
    const profileGallery = document.getElementById('standart-profile-gallery');
    renderPanelProfileGallery(profileGallery);
    addPanelMountingChoice(profileGallery, 'gallery');
    renderPricedProfileLinks(document.getElementById('standart-priced-profiles'));

    function currentVariant() {
        return {
            href: 'panel.html?' + new URLSearchParams({id: item.id, length: length().value, thickness: thickness()}),
            width: standartPanelWidth / 10,
            height: Number(length().value) / 10,
            size: length().nextElementSibling.textContent,
            unitPrice: standartPricePerSquareMeter[thickness()],
            texture: item.texture + ' · ' + thickness() + ' мм',
            priceLabel: standartPanelPrice(Number(length().value), thickness())
        };
    }

    function updatePrice() {
        price.textContent = currentVariant().priceLabel;
        lengthLabel.textContent = currentVariant().size;
    }

    options.hidden = false;
    lengths.addEventListener('change', () => {
        lengths.open = false;
        lengths.querySelector('summary').focus();
    });
    lengths.addEventListener('keydown', event => {
        if (event.key === 'Escape' && lengths.open) {
            lengths.open = false;
            lengths.querySelector('summary').focus();
        }
    });
    document.addEventListener('click', event => {
        if (!lengths.contains(event.target)) lengths.open = false;
    });
    options.addEventListener('change', updatePrice);
    updatePrice();
    return currentVariant;
}

function renderPanelInstallation() {
    renderPricedProfileLinks(document.getElementById('panel-mounting-profiles'));
    document.getElementById('panel-installation-link').hidden = false;
    document.getElementById('panel-installation').hidden = false;
}

function renderPricedProfileLinks(list) {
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
        const offer = bmbProfileOffer(profile);
        if (offer) {
            const price = document.createElement('strong');
            price.className = 'panel-profile-price';
            price.textContent = offer.priceLabel;
            copy.append(price);
        }
        link.append(image, copy);
        row.append(link);
        list.append(row);
    }
}
