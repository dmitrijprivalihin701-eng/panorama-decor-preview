const categories = {
    wallpaper: {title: 'Обои'},
    fresco: {title: 'Фрески'},
    bamboo: {title: 'Бамбуковые панели'}
};

const params = new URLSearchParams(location.search);
const selected = params.get('category');
const initialQuery = (params.get('q') || '').trim();
const searchAll = !Object.hasOwn(categories, selected) && (Boolean(initialQuery) || params.get('view') === 'search');
const categoryKey = Object.hasOwn(categories, selected) ? selected : 'wallpaper';
const category = categories[categoryKey];
const isPanelCatalog = !searchAll && categoryKey === 'bamboo';
const panelLine = params.get('line');
const isRailCatalog = isPanelCatalog && panelLine === 'slat-panels';
const isStandart = isPanelCatalog && panelLine === 'standart';
const isRoomReform = isPanelCatalog && panelLine === 'rr';
const isBmbHome = isPanelCatalog && panelLine === 'bmb';
const isPanels260518 = isPanelCatalog && panelLine === panels260518Collection.line;
const supplierPanelCollections = isPanelCatalog || searchAll ? [
    {details: slatPanelsCollection, products: slatPanelProducts},
    {details: newWallPanelsCollection, products: newWallPanelProducts}
] : [];
const supplierPanelCollection = isPanelCatalog ? supplierPanelCollections.find(({details}) => details.line === panelLine) : null;
const panelBrandIndex = isPanelCatalog && params.get('view') === 'brands';
const panelTextureIndex = isPanelCatalog && params.get('view') === 'textures';
const panelGroupView = panelBrandIndex || panelTextureIndex;
const isWallArt = categoryKey === 'fresco';
const showWallpaperCollections = !searchAll && categoryKey === 'wallpaper' &&
    params.get('view') === 'collections';
const filterWallpaper = !searchAll && categoryKey === 'wallpaper' && !showWallpaperCollections;
const wallpaperCollectionId = filterWallpaper ? params.get('collection') : null;
const wallpaperBrand = filterWallpaper ? params.get('brand') : null;
const wallpaperProducts = catalogData.wallpaper || [];
const artProducts = key => catalogData['art-' + key] || [];
const panelTextureAliases = {
    'Дерево': 'Древесная',
    'Камень': 'Каменная',
    'Кожа': 'Кожаная',
    'Металл': 'Металлическая',
    'Текстиль': 'Тканевая'
};
const panelTextureCovers = {
    'Древесная': 'img/collection-covers/panel-wood.webp',
    'Имитация шёлка': 'img/collection-covers/panel-silk.webp',
    'Итальянская серия': 'img/collection-covers/panel-italian.webp',
    'Каменная': 'img/collection-covers/panel-stone.webp',
    'Кожаная': 'img/collection-covers/panel-leather.webp',
    'Металлическая': 'img/collection-covers/panel-metal.webp',
    'Однотонная': 'img/collection-covers/panel-solid.webp',
    'Рельефная': 'img/panels-260518/45-panel.webp',
    'Тканевая': 'img/collection-covers/panel-textile.webp'
};
const wallpaperCollection = wallpaperCollectionId ? wallpaperProducts.find(item =>
    item.collectionId === wallpaperCollectionId && (!wallpaperBrand || item.brand === wallpaperBrand)
) : null;

function recordsFor(key) {
    if (key === 'fresco') {
        return [...artProducts('fresco'), ...artProducts('panno')].filter(publicArtwork).map(item => ({
            ...frescoInfo(item), category: key, href: frescoLink(item)
        }));
    }
    if (key === 'bamboo') {
        const panelCards = panels => panels.filter(panel => searchAll || (isRailCatalog ? panel.kind === 'Рейка' : panel.kind !== 'Рейка')).map(panel => ({
            ...panel, texture: panelTextureAliases[panel.texture] || panel.texture,
            category: key, href: 'panel.html?' + new URLSearchParams({id: panel.id})
        }));
        const bmbCards = () => panelCards(bmbProducts.filter(item => item.kind !== 'Профиль'));
        if (isRailCatalog) return panelCards([...slatPanelProducts,...panels260518Products]);
        if (isBmbHome) return bmbCards();
        if (isStandart) return panelCards(standartProducts);
        if (isPanels260518) return panelCards(panels260518Products);
        if (supplierPanelCollection) return panelCards(supplierPanelCollection.products);
        const panelTextures = {
            silk: 'Имитация шёлка', wood: 'Древесная', metal: 'Металлическая', stone: 'Каменная',
            leather: 'Кожаная', textile: 'Тканевая', solid: 'Однотонная', italian: 'Итальянская серия'
        };
        const roomReform = roomReformSeries.map(series => ({
            ...series, material: 'Бамбуковая основа', texture: series.title, img: roomReformImage(series.cover),
            category: key, brand: 'Room Reform', href: roomReformLink(series)
        }));
        if (isRoomReform) return roomReform;
        const standart = panelCards(standartProducts);
        const newCollection = panelCards(panels260518Products);
        const bmbHome = bmbCards();
        const decors = roomReform.flatMap(series => series.samples.map(sku => ({
            id: 'rr-' + sku, sku, title: 'Панель ' + sku, collection: series.title, category: key,
            kind: 'Стеновая панель', material: series.material, brand: series.brand, texture: panelTextures[series.id],
            img: roomReformSampleImagePath(sku),
            retailPrice: roomReformPanelPrice(roomReformPriceOptions(series.id, sku)),
            href: series.href + '&' + new URLSearchParams({sku})
        })));
        const collections = [decors, standart, newCollection, bmbHome,
            ...supplierPanelCollections.map(({products}) => panelCards(products))];
        return Array.from({length: Math.max(...collections.map(items => items.length))}, (_, index) =>
            collections.map(items => items[index]).filter(Boolean)).flat();
    }
    return wallpaperProducts.map(item => ({
        ...item, category: key, href: 'wallpaper.html?' + new URLSearchParams({id: item.id})
    }));
}

const categoryRecords = searchAll
    ? Object.keys(categories).flatMap(recordsFor)
    : recordsFor(categoryKey).filter(item =>
        (!wallpaperBrand || item.brand === wallpaperBrand) &&
        (!wallpaperCollectionId || item.collectionId === wallpaperCollectionId));
if (!searchAll && categoryKey === 'wallpaper') {
    configureWallpaperCollections(showWallpaperCollections);
}
const artBrands = new Map();
if (isWallArt) {
    for (const item of categoryRecords) {
        if (!artBrands.has(item.brand)) artBrands.set(item.brand, []);
        artBrands.get(item.brand).push(item);
    }
}
const artBrand = artBrands.has(params.get('brand')) ? params.get('brand') : '';
const showBrandIndex = false;
const records = (artBrand ? artBrands.get(artBrand) : categoryRecords)
    .map(item => {
        const groupKey = item.category === 'fresco' ? 'art' : item.category === 'bamboo' ? 'panel' : 'wallpaper';
        const id = groupKey === 'art' ? item.brand + ':' + item.sku : item.id;
        const extra = catalogData['extra-' + groupKey]?.[id];
        if (extra) item = {...item, specs:{...item.specs,...extra}};
        item = groupKey === 'wallpaper' ? wallpaperFacts(item) : catalogStockRecord(item,id);
        const [colors = [], themes = []] = item.category === 'fresco'
            ? pannoFacets[item.brand]?.[item.sku] || []
            : [];
        const swatches = item.category === 'bamboo' && (item.sku || item.providerUrl) && item.texture
            ? [{name: item.texture, image: item.img}]
            : productTextures(item);
        const record = {...item, colors: [...new Set([...(item.colors || []), ...colors])], themes: item.themes || themes, swatches};
        const discovery = catalogDiscovery(record);
        if (groupKey === 'wallpaper') discovery.price = shopPriceFromLabel(record.retailPrice || (record.showReferencePrices && record.supplierPrice))?.amount || null;
        if (!(Number.isFinite(discovery.price) && discovery.price > 0)) discovery.price = null;
        return {...record, discovery, facets:{...catalogAttributes(record,discovery),priceStatus:[discovery.price === null ? 'Цена по запросу' : 'С ценой']}};
    });

const search = document.getElementById('search');
search.value = initialQuery;
const filterForm = document.getElementById('catalog-filters');
const filterFields = document.getElementById('filter-fields');
const appliedChips = document.getElementById('applied-filters');
const searchToggle = document.getElementById('catalog-search-toggle');
const filtersToggle = document.getElementById('catalog-filters-toggle');
const searchPanel = document.getElementById('catalog-search-panel');
const inlineSearch = ['wallpaper','fresco'].includes(categoryKey) && !showWallpaperCollections && !searchAll;
if (inlineSearch) {
    searchToggle.replaceWith(searchPanel);
    searchPanel.classList.add('catalog-search-inline');
    searchPanel.hidden = false;
}
let appliedFilters = {group: [], material: [], texture: [], author: [], color: [], theme: [], brand: [], collection: [],
    coating: [], subject: [], room: [], style: [], priceBand: []};
const extraNames = {kind:'Тип товара',base:'Основа',coat:'Покрытие',country:'Страна',rollWidth:'Ширина рулона',
    rollLength:'Длина рулона',repeat:'Раппорт',features:'Свойства',stock:'Наличие',thickness:'Толщина',tone:'Тон',
    custom:'Изготовление',panelSize:'Размер',imitation:'Имитация материала',photoShade:'Оттенок по фото'};
if (categoryKey === 'wallpaper' && !searchAll) extraNames.priceStatus = 'Наличие цены';
for (const name of Object.keys(extraNames)) appliedFilters[name]=[];
const priceMin = document.getElementById('price-min'), priceMax = document.getElementById('price-max');
const validBudget = s => s && Number.isFinite(Number(s)) && Number(s)>=0 ? s : '';
let priceLow = priceMin.value = validBudget(params.get('min'));
let priceHigh = priceMax.value = validBudget(params.get('max'));
const searchCache = new WeakMap();
let appliedSort = '';
const cards = document.getElementById('cards');
if (isRoomReform || panelGroupView) cards.classList.add('art-cover-grid', 'panel-series-grid');
const count = document.getElementById('count');
const sort = document.getElementById('sort');
const browseActions = document.getElementById('catalog-browse-actions');
browseActions.prepend(filtersToggle);
filtersToggle.hidden = panelGroupView;
sort.hidden = panelGroupView;
browseActions.hidden = false;
const mobileCatalog = matchMedia('(max-width:760px)');
const searchControls = document.querySelector('.catalog-controls');
function positionSearchToggle() {
    if (showWallpaperCollections) {
        browseActions.hidden = true;
        return;
    }
    const showInline = inlineSearch && !mobileCatalog.matches;
    if (showInline) {
        searchToggle.remove();
        browseActions.prepend(searchPanel);
    } else {
        browseActions.prepend(searchToggle);
        browseActions.after(searchPanel);
    }
    searchControls.hidden = true;
    searchPanel.classList.toggle('catalog-search-inline', showInline);
    searchPanel.hidden = !showInline;
    searchToggle.setAttribute('aria-expanded', String(!searchPanel.hidden));
}
mobileCatalog.addEventListener('change', positionSearchToggle);
positionSearchToggle();
const showInlineSearch = () => inlineSearch && !mobileCatalog.matches;

if (Array.from(sort.options).some(option => option.value === params.get('sort'))) {
    sort.value = params.get('sort');
    appliedSort = sort.value;
}
sort.addEventListener('change', () => {
    appliedSort = sort.value;
    render();
});
const pagination = document.getElementById('pagination');
const topics = document.getElementById('catalog-topics');
const collator = new Intl.Collator('ru', {numeric: true});
const pageSize = 18;
const twoColumns = matchMedia('(max-width: 960px)');
let activeTopic = !isPanelCatalog && Object.hasOwn(catalogSubjects, params.get('topic')) ? params.get('topic') : '';

function saveCatalogState(page) {
    const url = new URL(location.href);
    if (searchAll) url.searchParams.set('view', 'search');
    for (const [key, value] of Object.entries({min:priceLow,max:priceHigh,q: search.value.trim(), sort: appliedSort, topic: activeTopic, page: page > 1 ? page : ''})) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
    }
    for (const [facet, values] of Object.entries(appliedFilters)) {
        const key = 'f-' + facet;
        url.searchParams.delete(key);
        for (const value of values) url.searchParams.append(key, value);
    }
    for (const key of isPanelCatalog ? ['brand', 'texture'] : ['subject']) {
        url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
}

const restoredScroll = history.state?.catalogScroll;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('pagehide', () => {
    history.replaceState({...history.state, catalogScroll: scrollY}, '');
});

function createFeature() {
    let feature;
    if (categoryKey === 'fresco' && (!artBrand || artBrand === 'Affresco')) {
        feature = {
            label: 'Коллекция фресок',
            title: 'Сады',
            description: 'Плакучие ивы, цветущие ветви и птицы среди листвы. Выберите сюжет и закажите фреску по размерам вашей стены.',
            image: 'img/textures/photo-affresco-id139729.jpg',
            alt: 'Фреска «Плакучая ива» из коллекции «Сады»',
            fallback: 'img/int_chinoiserie.jpg',
            href: '?category=fresco&q=' + encodeURIComponent('Сады'),
            action: 'Смотреть коллекцию'
        };
    }
    if (!feature) return null;

    const section = document.createElement('section');
    section.className = 'catalog-feature';
    const media = document.createElement('div');
    media.className = 'catalog-feature-media';
    const image = document.createElement('img');
    image.alt = feature.alt;
    image.loading = 'lazy';
    image.referrerPolicy = 'no-referrer';
    if (feature.fallback) {
        image.addEventListener('error', () => {
            image.alt = 'Пример отделки в интерьере';
            image.src = feature.fallback;
        }, {once: true});
    }
    image.src = feature.image;
    media.append(image);

    const copy = document.createElement('div');
    copy.className = 'catalog-feature-copy';
    const label = document.createElement('small');
    label.textContent = feature.label;
    const title = document.createElement('h2');
    title.textContent = feature.title;
    const description = document.createElement('p');
    description.textContent = feature.description;
    const link = document.createElement('a');
    link.href = feature.href;
    link.textContent = feature.action;
    copy.append(label, title, description, link);
    section.append(media, copy);
    return section;
}

const collectionFeature = searchAll ? null : createFeature();

function positionFeature() {
    collectionFeature.remove();
    cards.insertBefore(collectionFeature, cards.children[twoColumns.matches ? 2 : 3] || null);
}

twoColumns.addEventListener('change', () => {
    if (collectionFeature?.isConnected) positionFeature();
});

function renderPagination(totalPages, currentPage) {
    pagination.hidden = totalPages <= 1;
    pagination.replaceChildren();
    if (pagination.hidden) return;
    const shownPages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
        .filter(page => page >= 1 && page <= totalPages).sort((a, b) => a - b);
    let previous = 0;
    for (const page of shownPages) {
        if (previous && page - previous > 1) {
            const gap = document.createElement('span');
            gap.textContent = '…';
            gap.setAttribute('aria-hidden', 'true');
            pagination.append(gap);
        }
        previous = page;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = String(page);
        button.setAttribute('aria-label', 'Страница ' + page);
        if (page === currentPage) button.setAttribute('aria-current', 'page');
        button.addEventListener('click', () => {
            render(page);
            count.focus();
        });
        pagination.append(button);
    }
}

const pageTitle = searchAll ? 'Поиск по каталогу' : isStandart ? 'Standart · ДЗСП' :
    isRailCatalog ? 'Декоративные рейки' : isPanels260518 ? panels260518Collection.title : isBmbHome ? 'BMB Home' :
    supplierPanelCollection?.details.title || (isWallArt && params.get('f-collection')) || artBrand || wallpaperCollection?.collection || (wallpaperCollectionId && 'Коллекция обоев') || wallpaperBrand || (categoryKey === 'wallpaper' && typeof wallpaperDiscovery !== 'undefined' && wallpaperDiscovery.resultTitle(params)) || (isWallArt && frescoDiscovery.resultTitle(params)) || category.title;
document.title = pageTitle + ' — Panorama Decor';
document.getElementById('category-title').textContent = pageTitle;
document.getElementById('breadcrumb-category').textContent = artBrand || isStandart || isPanels260518 || supplierPanelCollection
    ? ' / ' + category.title + ' / ' + pageTitle : ' / ' + pageTitle;
const panelCollections = document.getElementById('panel-collections');
if (isPanelCatalog) {
    panelCollections.hidden = isRailCatalog;
    panelCollections.classList.toggle('catalog-panel-line-nav', Boolean(panelLine));
    const currentView = panelBrandIndex || panelLine ? 'brands' :
        panelTextureIndex || params.has('texture') || params.has('f-texture') ? 'textures' : null;
    for (const link of panelCollections.querySelectorAll('a')) {
        if (new URL(link.href).searchParams.get('view') === currentView) link.setAttribute('aria-current', 'page');
    }
    document.getElementById('panel-catalog-offer').hidden = !isStandart;
}
document.getElementById('catalog-custom-art').hidden = categoryKey !== 'fresco';
const brandNavigation = document.querySelector('.catalog-fresco-navigation');
brandNavigation.hidden = !isWallArt || Boolean(params.get('from'));
brandNavigation.setAttribute('aria-label', 'Навигация по брендам');
document.getElementById('fresco-return').href = '?' + new URLSearchParams({category: categoryKey});
search.placeholder = (inlineSearch || searchAll || isWallArt || isStandart) ? 'Название или артикул' : isRoomReform ? 'Например, имитация шёлка' : 'По названию, материалу или фактуре';
for (const link of document.querySelectorAll('#categories [data-category]')) {
    const key = link.dataset.category;
    const categoryParams = new URLSearchParams({category: key});
    if (link.dataset.line) categoryParams.set('line',link.dataset.line);
    if (initialQuery) categoryParams.set('q', initialQuery);
    link.href = '?' + categoryParams;
    if (!searchAll && key === categoryKey && Boolean(link.dataset.line) === isRailCatalog) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
}

function createCoverCard(titleText, source, href, actionText, fallback) {
    const link = document.createElement('a');
    link.className = 'catalog-brand-card';
    link.href = href;
    const media = document.createElement('div');
    media.className = 'catalog-brand-image';
    if (source) {
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('error', () => {
            if (fallback && fallback !== source) {
                image.addEventListener('error', () => image.remove(), {once: true});
                image.src = fallback;
            } else {
                image.remove();
            }
        }, {once: true});
        image.src = source;
        media.append(image);
    }
    const copy = document.createElement('div');
    copy.className = 'catalog-brand-copy';
    const title = document.createElement('h2');
    title.textContent = titleText;
    const action = document.createElement('span');
    action.textContent = actionText;
    copy.append(title, action);
    link.append(media, copy);
    return link;
}

const brandIndex = document.getElementById('fresco-brands');
if (showBrandIndex) {
    const covers = {
        'Room Reform': 'img/panno-cover-room-reform.webp?v=olive-landscape',
        FACTURA: 'img/panno-cover-factura.webp',
        Creativille: 'img/panno-cover-creativille.webp',
        Affresco: 'img/fresco-cover-affresco.webp',
        Alltowall: 'img/fresco-cover-alltowall.webp',
        'Ортограф': 'img/fresco-cover-ortograf.webp',
        RFresco: 'img/fresco-cover-rfresco.webp'
    };
    brandIndex.setAttribute('aria-label', 'Бренды фресок');
    const grid = document.getElementById('fresco-brand-cards');
    grid.classList.add('art-cover-grid');
    for (const [brand, items] of artBrands) {
        const fallback = items.find(item => item.img)?.img;
        grid.append(createCoverCard(brand, covers[brand] || fallback,
            '?' + new URLSearchParams({category: categoryKey, brand}),
            items.length.toLocaleString('ru-RU') + ' в каталоге →', fallback));
    }
    const all = createCoverCard('Смотреть все фрески', 'img/fresco-cover-all.webp',
        '?' + new URLSearchParams({category: categoryKey, view: 'all'}), 'Открыть каталог →', 'img/custom-art-panno.webp');
    all.classList.add('catalog-all-cover');
    grid.append(all);
}
function itemGroup(item) {
    if (item.category === 'fresco') return item.kind === 'Фактура фрески' ? 'Образцы фактур' : wallArtCategory(item)==='panno' ? 'Панно' : 'Сюжеты фресок';
    if (item.category === 'bamboo') return item.kind === 'Профиль' ? 'Профили' : item.kind === 'Рейка' ? 'Рейки' : 'Панели';
    return '';
}

function itemTextureNames(item) {
    const recorded = [item.texture, item.specs?.['Фактура'], item.specifications?.['Фактура'],
        ...item.swatches.map(option => option.name)].filter(Boolean);
    return recorded.length ? recorded : ['Не указана'];
}

function createFilter(name, title, emptyLabel, values, images) {
    const options = [...new Set(values.filter(Boolean))];
    if (!options.length) return;
    const field = document.createElement('details');
    field.className = 'filter-field';
    const summary = document.createElement('summary');
    const heading = document.createElement('strong');
    heading.textContent = title;
    const value = document.createElement('span');
    value.className = 'filter-value';
    summary.append(heading, value);

    const panel = document.createElement('div');
    panel.className = 'filter-options';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', title);
    const panelTitle = document.createElement('div');
    panelTitle.className = 'filter-options-title';
    panelTitle.textContent = title;
    panelTitle.setAttribute('aria-hidden', 'true');
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'filter-all';
    all.textContent = emptyLabel;
    panel.append(panelTitle, all);
    for (const option of options) {
        const label = document.createElement('label');
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.name = name;
        check.value = option;
        label.append(check);
        const source = images?.get(option);
        if (source) {
            const image = document.createElement('img');
            image.alt = '';
            image.loading = 'lazy';
            image.referrerPolicy = 'no-referrer';
            image.addEventListener('error', () => image.remove(), {once: true});
            image.src = source;
            label.append(image);
        }
        const text = document.createElement('span');
        text.textContent = option;
        label.append(text);
        panel.append(label);
    }

    function updateSummary() {
        const selected = [...panel.querySelectorAll('input:checked')].map(input => input.value);
        value.textContent = selected.length > 1 ? 'Выбрано: ' + selected.length : selected[0] || emptyLabel;
        all.setAttribute('aria-pressed', String(!selected.length));
    }
    panel.addEventListener('change', updateSummary);
    all.addEventListener('click', () => {
        for (const input of panel.querySelectorAll('input:checked')) input.checked = false;
        updateSummary();
    });
    updateSummary();
    summary.addEventListener('click', () => closeFilters(field));
    field.append(summary, panel);
    filterFields.append(field);
    return updateSummary;
}

function closeFilters(except) {
    for (const field of filterForm.querySelectorAll('.filter-field[open]')) {
        if (field !== except) field.open = false;
    }
}

const textureImages = new Map();
for (const item of records) {
    for (const swatch of item.swatches) {
        if (swatch.image && !textureImages.has(swatch.name)) textureImages.set(swatch.name, swatch.image);
    }
}
const updateFilterSummaries = [];
const collectionNames = item => item.collections?.length ? item.collections : [item.collection].filter(Boolean);
if (!panelGroupView && !showWallpaperCollections && !isRoomReform) {
    updateFilterSummaries.push(createFilter('brand', 'Бренд', 'Все бренды', records.map(item => item.brand).filter(Boolean).sort(collator.compare)));
}
if (!panelGroupView && !showWallpaperCollections) {
    updateFilterSummaries.push(createFilter('collection', 'Коллекция', 'Все коллекции', records.flatMap(collectionNames).sort(collator.compare)));
}
const authorName = item => item.author || 'Автор не указан';
if (isWallArt) {
    updateFilterSummaries.push(
        createFilter('author', 'Автор работы', 'Все авторы', records.map(authorName).sort(collator.compare)),
        createFilter('theme', 'Тематика', 'Все темы', records.flatMap(item => item.themes).sort(collator.compare))
    );
}
if (!panelGroupView && !isRoomReform) {
    updateFilterSummaries.push(

        createFilter('color', 'Цвет', 'Все цвета', records.flatMap(item => item.discovery.colors).sort(collator.compare)),
        createFilter('subject', 'Сюжет', 'Все сюжеты', records.flatMap(item=>item.discovery.subjects)),
        createFilter('room', 'Помещение', 'Все помещения', records.flatMap(item=>item.discovery.rooms)),
        createFilter('style', 'Стиль интерьера', 'Все стили', records.flatMap(item=>item.discovery.styles)),
        createFilter('priceBand', 'Стоимость', 'Любая стоимость', records.map(item=>catalogPriceBand(item.discovery.price,item.discovery.priceUnit)))
    );
}
if (isWallArt) {
    updateFilterSummaries.push(createFilter('group', 'Группа', 'Все группы', records.map(itemGroup)));
}
updateFilterSummaries.push(createFilter('material', 'Материал', 'Все материалы', records.map(item => item.material)));
updateFilterSummaries.push(createFilter('texture', isRoomReform ? 'Серия' : 'Фактура',
    isRoomReform ? 'Все серии' : 'Все фактуры', records.flatMap(itemTextureNames), textureImages));
if (!isRoomReform && !panelGroupView) for (const [name,label] of Object.entries(extraNames)) {
    const values = [...new Set(records.flatMap(row=>row.facets[name]))].sort(collator.compare);
    if (values.length) updateFilterSummaries.push(createFilter(name,label,'Все варианты',values));
}
priceMin.closest('div').hidden = !records.some(row => row.discovery.price>0);
if (isWallArt) {
    priceMin.closest('label').firstChild.textContent='Цена за м² от, ₽';
    priceMax.closest('label').firstChild.textContent='до, ₽';
    for (const opt of sort.options) if (opt.value==='price-low'||opt.value==='price-high') opt.textContent += ' за м²';
}
const linkedFilters = isPanelCatalog ? ['brand', 'texture'] : ['subject'];
for (const field of filterFields.querySelectorAll('input[type="checkbox"]')) {
    const values = params.getAll('f-' + field.name);
    if (linkedFilters.includes(field.name)) values.push(...params.getAll(field.name));
    const matches = isPanelCatalog && field.name === 'texture' && !isRoomReform
        ? values.map(value => panelTextureAliases[value] || value)
        : values;
    if (matches.includes(field.value)) {
        field.checked = true;
        appliedFilters[field.name].push(field.value);
    }
}
for (const update of updateFilterSummaries) update?.();


document.addEventListener('click', event => {
    if (!event.target.closest('.filter-field')) closeFilters();
});
filterForm.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = filterForm.querySelector('.filter-field[open]');
    if (open) {
        event.preventDefault();
        open.open = false;
        open.querySelector('summary').focus();
    }
});

if (['fresco', 'wallpaper'].includes(categoryKey)) {
    topics.hidden = false;
    for (const [label, value] of [['Все', ''], ...Object.keys(catalogSubjects).filter(label=>records.some(r=>r.discovery.subjects.includes(label))).map(label => [label, label])]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.dataset.topic = value;
        button.setAttribute('aria-pressed', String(value === activeTopic));
        topics.append(button);
    }
    topics.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        activeTopic = button.dataset.topic;
        updateTopicButtons();
        render();
    });
}

function updateTopicButtons() {
    for (const button of topics.children) {
        button.setAttribute('aria-pressed', String(button.dataset.topic === activeTopic));
    }
}

function updateAppliedChips() {
    if (['wallpaper','fresco'].includes(categoryKey) && !searchAll) {
        const visual = isWallArt ? frescoDiscovery : wallpaperDiscovery;
        const back = document.getElementById('wp-results-back');
        const from = params.get('from');
        const label = Object.hasOwn(visual.groups,from) && visual.groups[from];
        if (back && label) {
            back.hidden = false;
            back.href = visual.url({view:from});
            back.textContent = '← ' + label;
        }
        if (isWallArt && from === 'collections') {
            const title = appliedFilters.collection.length===1 ? appliedFilters.collection[0] : artBrand || category.title;
            document.getElementById('category-title').textContent=title;
            document.getElementById('breadcrumb-category').textContent=' / Фрески / '+title;
            document.title=title+' — Panorama Decor';
        }
        if (from === 'rooms') {
            const title = visual.resultTitle(new URLSearchParams({from, ...(appliedFilters.room.length===1?{'f-room':appliedFilters.room[0]}:{})})) || category.title;
            document.getElementById('category-title').textContent = title;
            document.getElementById('breadcrumb-category').textContent = ' / ' + title;
            document.title = title + ' — Panorama Decor';
        }
    }
    const chips = [];
    function add(label, dismiss) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'applied-chip';
        chip.setAttribute('aria-label', 'Снять условие: ' + label);
        const text = document.createElement('span');
        text.textContent = label;
        const close = document.createElement('span');
        close.textContent = '×';
        close.setAttribute('aria-hidden', 'true');
        chip.append(text, close);
        const index = chips.length;
        chip.addEventListener('click', () => {
            dismiss();
            render();
            (appliedChips.children[index] || appliedChips.lastElementChild || filtersToggle).focus();
        });
        chips.push(chip);
    }
    if (search.value.trim()) add('Поиск: ' + search.value.trim(), () => { search.value = ''; });
    for (const [facet, values] of Object.entries(appliedFilters)) {
        for (const value of values) {
            add(value, () => {
                appliedFilters[facet] = appliedFilters[facet].filter(choice => choice !== value);
                for (const input of filterFields.querySelectorAll('input:checked')) {
                    if (input.name === facet && input.value === value) input.checked = false;
                }
                for (const update of updateFilterSummaries) update?.();
            });
        }
    }
    if (activeTopic) {
        const label = activeTopic;
        add(label, () => {
            activeTopic = '';
            updateTopicButtons();
        });
    }
    if (priceLow) add('От ' + priceLow + ' ₽',()=>{priceLow=priceMin.value='';});
    if (priceHigh) add('До ' + priceHigh + ' ₽',()=>{priceHigh=priceMax.value='';});
    if (appliedSort) {
        const label = sort.selectedOptions[0].textContent;
        add(label, () => {
            sort.value = '';
            appliedSort = '';
        });
    }
    appliedChips.replaceChildren(...chips);
    appliedChips.hidden = !chips.length;
}

function addWallpaperPreview(media, item) {
    const gallery = [...new Set(item.photos?.filter(url => url && url !== item.img) || [])];
    if (!gallery.length) return;
    const interior = gallery.find(url => url.includes('/preview_slide_'));
    const photos = interior ? [interior, ...gallery.filter(url => url !== interior)] : gallery;
    function loadPreview() {
        media.removeEventListener('pointerenter', onPointerEnter);
        media.removeEventListener('focus', loadPreview);
        const preview = document.createElement('img');
        preview.className = 'catalog-wall-preview';
        preview.alt = '';
        preview.referrerPolicy = 'no-referrer';
        const sources = photos.values();
        function tryNextPhoto() {
            const {value} = sources.next();
            if (value) preview.src = value;
        }
        preview.addEventListener('error', tryNextPhoto);
        preview.addEventListener('load', () => {
            preview.removeEventListener('error', tryNextPhoto);
            media.append(preview);
        }, {once: true});
        tryNextPhoto();
    }

    function onPointerEnter(event) {
        if (event.pointerType === 'mouse') loadPreview();
    }
    media.addEventListener('pointerenter', onPointerEnter);
    media.addEventListener('focus', loadPreview);
}

function catalogThumbnail(source) {
    if (source.startsWith('img/wallpaper/') || source.startsWith('img/factura/panels/') ||
        source.startsWith('img/panels-new-wall/')) {
        return 'img/catalog-thumbnails/' + source.slice('img/'.length);
    }
    const fresh = source.match(/^img\/room-reform\/samples\/([^/]+\.webp)(?:\?.*)?$/);
    if (fresh) return roomReformSampleImagePath(fresh[1].slice(0,-5),true);
    const match = source.match(/^img\/room-reform\/(?:samples\/)?([^/]+\.webp)$/);
    return match ? 'img/catalog-thumbnails/room-reform/' + match[1] : source;
}

// Quick-cart uses the same cart schema and default variant as product pages.
function catalogQuickCartOptions(item) {
    if (!item.href || !['wallpaper','bamboo'].includes(item.category)) return [];
    if (item.category === 'bamboo' && item.id?.startsWith('rr-')) {
        const series = roomReformSeries.find(entry => entry.samples.includes(item.sku));
        return roomReformQuickOptions(series,item.sku);
    }
    if (item.category === 'bamboo' && (item.samples || item.brand === 'Room Reform' || item.author || !item.href.startsWith('panel.html?'))) return [];
    const raw = item.category === 'bamboo' ? [
        ...(typeof standartProducts === 'undefined' ? [] : standartProducts),
        ...(typeof bmbProducts === 'undefined' ? [] : bmbProducts),
        ...(typeof panels260518Products === 'undefined' ? [] : panels260518Products),
        ...(typeof slatPanelProducts === 'undefined' ? [] : slatPanelProducts),
        ...(typeof newWallPanelProducts === 'undefined' ? [] : newWallPanelProducts)
    ].find(row => row.id === item.id) || item : item;
    const line = {href:item.href, image:raw.img || raw.photos?.[0], title:item.title,
        sku:item.sku, kind:item.kind, size:item.size};
    if (item.category === 'wallpaper') {
        const price = item.retailPrice || (item.showReferencePrices && item.supplierPrice) || '';
        const offer = shopPriceFromLabel(price);
        return [{label:'Рулон',line:{...line,priceLabel:price,unitAmount:offer?.amount ?? null,priceFrom:Boolean(offer?.from)}}];
    }
    if (item.id?.startsWith('dzsp-standart-')) {
        return [5,8].flatMap(thickness => [3000,3300].map(length => {
            const width=standartPanelWidth/10, height=length/10, unitPrice=standartPricePerSquareMeter[thickness];
            const size=length.toLocaleString('ru-RU')+' × 1 100 мм';
            return {label:thickness+' мм · '+size,line:{...line,href:'panel.html?' + new URLSearchParams({id:item.id,length,thickness}),
                width,height,size,texture:raw.texture+' · '+thickness+' мм',unitPrice,
                unitAmount:unitPrice*width*height/10000,priceLabel:standartPanelPrice(length,thickness),priceFrom:true}};
        }));
    }
    let width=raw.width,height=raw.height;
    const dimensions=raw.size?.match(/^(\d+)\s*×\s*(\d+)\s*×\s*\d+(?:[.,]\d+)?\s*мм/);
    const supplier=[typeof slatPanelsCollection==='undefined'?null:slatPanelsCollection,typeof newWallPanelsCollection==='undefined'?null:newWallPanelsCollection].some(c=>c?.title===raw.collection);
    if(supplier && dimensions && !width && !height && Number(dimensions[1])>Number(dimensions[2])) {
        width=Number(dimensions[2])/10;height=Number(dimensions[1])/10;
    }
    const thickness=item.specs?.['Толщина'] || item.specifications?.['Толщина'] || raw.specs?.['Толщина'] || raw.specifications?.['Толщина'] || (raw.size?.match(/×\s*(\d+(?:[.,]\d+)?)\s*мм$/)?.[1] && dimensions ? dimensions[0].split('×').pop().trim() : '');
    return [{label:thickness || 'Толщина по запросу', line:{...line,texture:raw.texture,width,height,
        priceLabel:raw.supplierPrice || raw.retailPrice || 'По запросу',unitAmount:raw.supplierUnitPrice ?? null,priceFrom:false}}];
}

function catalogQuickCartControl(item,details,actions) {
    const options=catalogQuickCartOptions(item);
    const sizeHref = item.category === 'fresco' && shopCanCalculateFresco(item, item.swatches)
        ? item.href + '#fresco-request' : '';
    shopAttachQuickCart(details,actions,options,{title:item.title,panels:item.category==='bamboo',disabled:catalogStockBlocksOrder(item),sizeHref});
}

function createCard(item, index) {
    if (isRoomReform) {
          const cover = `img/collection-covers/panel-${item.id}.webp`;
          const link = createCoverCard(item.title, cover, item.href, 'Смотреть серию →', roomReformImage('cover-' + item.id));
          if (item.samples?.length) shopPromoBadge(link.querySelector('.catalog-brand-image'));
          return link;
    }
    const card = document.createElement('article');
    card.className = 'card';
    const media = document.createElement(item.href ? 'a' : 'div');
    media.className = 'catalog-card-media';
    if (item.href) {
        media.href = item.href;
        media.setAttribute('aria-label', item.title);
    }
    const placeholder = document.createElement('div');
    placeholder.className = 'card-image-fallback';
    placeholder.textContent = item.img ? '' : 'Фото пока недоступно';
    media.append(placeholder);
    if (item.img) {
        const image = document.createElement('img');
        image.alt = item.title;
        image.loading = index < 3 ? 'eager' : 'lazy';
        image.decoding = 'async';
        image.referrerPolicy = 'no-referrer';
        const thumbnail = item.thumbnail || (item.id?.startsWith('rr-') ? roomReformSampleImagePath(item.sku,true) : catalogThumbnail(item.img));
        image.addEventListener('error', function recoverImage() {
            if (thumbnail !== item.img && image.getAttribute('src') === thumbnail) {
                image.src = item.img;
                return;
            }
            if (item.imageBackup && image.src !== new URL(item.imageBackup, location.href).href) {
                image.src = item.imageBackup;
                return;
            }
            image.removeEventListener('error', recoverImage);
            image.remove();
            placeholder.textContent = 'Фото пока недоступно';
        });
        image.addEventListener('load', () => placeholder.remove(), {once: true});
        image.src = thumbnail;
        media.prepend(image);
        if (item.category === 'wallpaper') addWallpaperPreview(media, item);
    }
    if (item.id?.startsWith('rr-')) shopPromoBadge(media);
    const meta = document.createElement('dl');
    meta.className = 'catalog-card-meta';
    const categoryValue = addCardFact(meta, item.author && item.category !== 'fresco' ? 'Дизайн' : 'Категория');
    const categoryName = categories[item.category].title;
    const collection = item.collection || item.kind;
    categoryValue.textContent = (item.category === 'fresco' ? (item.discovery.subjects[0] || item.collection || 'Фрески') : item.author) ||
        (searchAll && collection ? categoryName + ' · ' + collection : collection || categoryName);
    if (item.category === 'wallpaper') {
        meta.classList.add('catalog-card-pattern');
        const pattern = addCardFact(meta, 'Категория рисунка');
        const specifiedPattern = item.specifications?.['Рисунок']?.trim() || item.specs?.['Рисунок']?.trim();
        pattern.textContent = specifiedPattern || item.discovery.subjects.join(', ') || 'Не указана';
    } else {
        const texture = addCardFact(meta, 'Фактура');
        texture.className = 'catalog-card-texture';
        const swatch = item.swatches.find(option => option.image) || item.swatches[0];
        if (swatch?.image) {
            const sample = document.createElement('img');
            sample.alt = '';
            sample.loading = 'lazy';
            sample.referrerPolicy = 'no-referrer';
            sample.addEventListener('error', () => sample.remove(), {once: true});
            sample.src = catalogThumbnail(swatch.image);
            texture.append(sample);
        }
        const textureLabel = swatch?.sheet ? 'Листы фактур' : swatch?.name || item.texture || 'Фактура по запросу';
        texture.append(textureLabel + (item.swatches.length > 1 ? ' +' + (item.swatches.length - 1) : ''));
    }
    const copy = document.createElement('div');
    copy.className = 'card-copy';
    const heading = document.createElement('h3');
    heading.title = item.title;
    if (item.href) {
        const productLink = document.createElement('a');
        productLink.href = item.href;
        productLink.textContent = item.title;
        heading.append(productLink);
    } else {
        heading.textContent = item.title;
    }
    copy.append(heading);
    const mobileFact = document.createElement('p');
    mobileFact.className = 'catalog-mobile-fact';
    mobileFact.textContent = item.size || (searchAll ? categoryName : item.collection || item.sku || item.brand) || categoryName;
    copy.append(mobileFact);
    if (item.sku) {
        const code = document.createElement('p');
        code.className = 'catalog-card-code';
        code.textContent = item.sku;
        code.setAttribute('aria-label', 'Артикул ' + item.sku);
        copy.append(code);
    }
    const actions = document.createElement('div');
    actions.className = 'catalog-card-actions';
    if (item.availability) {
        const status = document.createElement('span');
        status.textContent = item.availability;
        actions.append(status);
    }
    const wallpaperPrice = item.retailPrice || (item.showReferencePrices && item.supplierPrice);
    if (item.category === 'wallpaper' && shopPriceFromLabel(wallpaperPrice)) {
        const price = document.createElement('strong');
        const amount = wallpaperPrice;
        price.textContent = amount;
        actions.append(price);
    } else if (item.category !== 'wallpaper' && item.retailPrice) {
        const price = document.createElement('strong');
        price.textContent = item.retailPrice;
        actions.append(price);
    } else if (item.category !== 'wallpaper') {
        if (item.showReferencePrices && item.supplierPrice) {
            const price = document.createElement('strong');
            price.className = 'catalog-card-price';
            price.textContent = item.supplierPrice;
            actions.append(price);
        }
        if (item.category === 'fresco' && !(item.showReferencePrices && item.supplierPrice)) {
            const price = document.createElement('strong');
            price.textContent = 'Цена по запросу';
            actions.append(price);
        }
        const request = document.createElement('a');
        let anchor = '#fresco-request';
        if ((item.samples || item.id?.startsWith('rr-')) && item.category === 'bamboo') anchor = '#series-request';
        else if (item.category === 'bamboo' || item.collectionId) anchor = '#panel-request';
        request.href = item.href ? item.href + anchor : 'index-minimal.html#form';
        request.textContent = 'Рассчитать стоимость';
        actions.append(request);
    }
    if (!actions.querySelector('strong')) {
        const price = document.createElement('strong');
        price.className = 'catalog-card-price';
        price.textContent = 'Цена по запросу';
        actions.append(price);
    }
    if (!actions.querySelector('span')) {
        const status=document.createElement('span'); status.className='catalog-status-placeholder'; status.setAttribute('aria-hidden','true'); status.textContent='—'; actions.prepend(status);
    }
    if (!actions.querySelector('a')) {
        const spacer=document.createElement('div'); spacer.className='catalog-calc-spacer'; spacer.setAttribute('aria-hidden','true'); actions.append(spacer);
    }
    for (const value of meta.querySelectorAll('dd')) value.title=value.textContent;
    if (item.href) {
        const details = document.createElement('a');
        details.className = 'catalog-card-more';
        details.href = item.href;
        details.textContent = 'Подробнее';
        details.setAttribute('aria-label', 'Подробнее: ' + item.title);
        catalogQuickCartControl(item,details,actions);
    } else {
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.className = 'catalog-card-more';
        summary.textContent = 'Подробнее';
        const note = document.createElement('p');
        note.textContent = [item.material, item.texture].filter(Boolean).join(' · ');
        details.append(summary, note);
        actions.append(details);
    }
    copy.append(meta, actions);
    if (item.href) compareControl(copy,item);
    card.append(media, copy);
    return card;
}

function addCardFact(meta, name) {
    const fact = document.createElement('div');
    const label = document.createElement('dt');
    label.textContent = name;
    const value = document.createElement('dd');
    fact.append(label, value);
    meta.append(fact);
    return value;
}

function normalize(value) {
    return value.normalize('NFKC').toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

const articleLetters = Object.fromEntries([...'авекмнорстух'].map((letter, index) => [letter, 'abekmhopctyx'[index]]));
function articleTokens(value) {
    return normalize(value).replace(/[авекмнорстух]/g, letter => articleLetters[letter]).match(/[\p{L}\p{N}]+/gu) || [];
}

function renderPanelGroupIndex(query) {
    const groups = panelBrandIndex ? [
        ['Room Reform', 'img/collection-covers/panel-author.webp', '?category=bamboo&line=rr', 'Смотреть коллекции →'],
        ['Standart · ДЗСП', 'img/collection-covers/panel-standart.webp', '?category=bamboo&line=standart', 'Смотреть панели →'],
        [
            panels260518Collection.title, panels260518Collection.cover,
            '?' + new URLSearchParams({category: 'bamboo', line: panels260518Collection.line}),
            'Смотреть панели →'
        ],
        ['BMB Home', 'img/collection-covers/panel-wood.webp', '?category=bamboo&line=bmb', 'Смотреть панели →'],
        ...supplierPanelCollections.filter(({details}) => details.line !== 'slat-panels').map(({details}) => [
            details.title, details.cover, '?' + new URLSearchParams({category: 'bamboo', line: details.line}),
            'Смотреть панели →'
        ])
    ] : Array.from(new Set(records.map(item => item.texture).filter(Boolean)), texture => [
        texture, panelTextureCovers[texture] || records.find(item => item.texture === texture && item.img)?.img,
        '?' + new URLSearchParams({category: 'bamboo', texture}), 'Смотреть панели →'
    ]).sort(([first], [second]) => collator.compare(first, second));
    const visible = groups.filter(([title]) => !query || normalize(title).includes(query));
    cards.replaceChildren(...visible.map(group => { const link=createCoverCard(...group); if(group[0]==='Room Reform') shopPromoBadge(link.querySelector('.catalog-brand-image')); return link; }));
    count.hidden = Boolean(visible.length);
    count.textContent = visible.length ? '' : 'Ничего не найдено.';
    renderPagination(0, 1);
}

function render(page = 1) {
    const query = normalize(search.value.trim());
    const articleQuery = /\d/.test(query) ? articleTokens(query) : [];
    if (panelGroupView) {
        renderPanelGroupIndex(query);
        saveCatalogState(1);
        return;
    }
    const browsingBrands = showBrandIndex && !priceLow && !priceHigh && !query && !activeTopic &&
        !Object.values(appliedFilters).some(values => values.length) && !appliedSort;
    brandIndex.hidden = !browsingBrands;
    cards.hidden = browsingBrands;
    count.hidden = browsingBrands;
    if (browsingBrands) {
        updateAppliedChips();
        renderPagination(0, 1);
        saveCatalogState(1);
        return;
    }
    const selectedExtra = Object.keys(extraNames).filter(name=>appliedFilters[name].length);
    const matches = records.filter(item => {
        const group = itemGroup(item);
        if (priceLow || priceHigh) {
            const price = item.discovery.price;
            if (price === null || (priceLow && price < Number(priceLow)) || (priceHigh && price > Number(priceHigh))) return false;
        }
        for (const key of selectedExtra) if (!appliedFilters[key].some(value=>item.facets[key].includes(value))) return false;
        const collections = collectionNames(item);
        const subjects = [item.title, ...collections, ...(item.tags || []), ...item.themes];
        const textureNames = itemTextureNames(item);
        const {discovery} = item;
        if (query && !searchCache.has(item)) {
            const fields = [...subjects,item.sku,item.brand,item.material,item.author,...discovery.colors,...textureNames,categories[item.category].title];
            searchCache.set(item,{text:normalize(fields.filter(Boolean).join('\n')),words:[item.sku,item.title].map(v=>articleTokens(v || ''))});
        }
        const facetMatches = (name, values) => !appliedFilters[name].length || appliedFilters[name].some(value => values.includes(value));
        const literalMatch = !query || searchCache.get(item).text.includes(query);
        const articleMatches = !literalMatch && articleQuery.length > 0 &&
            searchCache.get(item).words.some(words=>articleQuery.every(word=>words.includes(word)));
        return (!appliedFilters.group.length || appliedFilters.group.includes(group)) &&
            (!appliedFilters.brand.length || appliedFilters.brand.includes(item.brand)) &&
            facetMatches('collection', collections) &&
            (!appliedFilters.material.length || appliedFilters.material.includes(item.material)) &&
            (!appliedFilters.author.length || appliedFilters.author.includes(authorName(item))) &&
            facetMatches('color', discovery.colors) &&
            facetMatches('coating', [discovery.coating]) &&
            facetMatches('subject', discovery.subjects) &&
            facetMatches('room', discovery.rooms) &&
            facetMatches('style', discovery.styles) &&
            facetMatches('priceBand', [catalogPriceBand(discovery.price,discovery.priceUnit)]) &&
            (!appliedFilters.theme.length || appliedFilters.theme.some(theme => item.themes.includes(theme))) &&
            (!appliedFilters.texture.length || appliedFilters.texture.some(name => textureNames.includes(name))) &&
            (!activeTopic || discovery.subjects.includes(activeTopic)) &&
            (literalMatch || articleMatches);
    });
    updateAppliedChips();
    count.classList.remove('catalog-visually-hidden');
    nearMatches(matches.length,query);
    count.textContent = matches.length ? 'Найдено: ' + matches.length : 'Ничего не найдено. Измените запрос или сбросьте фильтры.';
    if (appliedSort === 'popular') {
        const views = readCatalogViews();
        const score = item => (Number(views[item.brand + ':' + item.sku]) || 0) * 10 +
            Number(featuredCatalogCodes.includes(item.sku));
        matches.sort((a, b) => score(b) - score(a));
    } else if (appliedSort === 'new') {
        matches.sort((a, b) => b.discovery.novelty - a.discovery.novelty || b.discovery.date - a.discovery.date);
    } else if (appliedSort) {
        const direction = appliedSort === 'price-low' ? 1 : -1;
        matches.sort((a, b) => {
            const first = a.discovery.price;
            const second = b.discovery.price;
            return first === null || second === null
                ? Number(first === null) - Number(second === null)
                : direction * (first - second);
        });
    }
    const pageCount = Math.ceil(matches.length / pageSize);
    page = Math.max(1, Math.min(page, pageCount));
    const start = (page - 1) * pageSize;
    cards.replaceChildren(...matches.slice(start, start + pageSize).map(createCard));syncComparison();
    if (collectionFeature && !priceLow && !priceHigh && page === 1 && !query && !activeTopic &&
        !Object.values(appliedFilters).some(values => values.length) && !appliedSort &&
        cards.childElementCount > (twoColumns.matches ? 2 : 3)) {
        positionFeature();
    }
    renderPagination(pageCount, page);
    saveCatalogState(page);
}

search.addEventListener('input', () => render());
function showCatalogPanel(panel) {
    searchPanel.hidden = !showInlineSearch() && panel !== searchPanel;
    filterForm.hidden = panel !== filterForm;
    searchToggle.setAttribute('aria-expanded', String(!searchPanel.hidden));
    filtersToggle.setAttribute('aria-expanded', String(!filterForm.hidden));
    if (filterForm.hidden) closeFilters();
}
searchToggle.addEventListener('click', () => {
    showCatalogPanel(searchPanel.hidden ? searchPanel : null);
    if (!searchPanel.hidden) search.focus();
});
filtersToggle.addEventListener('click', () => showCatalogPanel(filterForm.hidden ? filterForm : null));
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const toggle = !filterForm.hidden ? filtersToggle : !showInlineSearch() && !searchPanel.hidden ? searchToggle : null;
    if (toggle) {
        showCatalogPanel(null);
        toggle.focus();
    }
});
function applyFilters() {
    priceMax.setCustomValidity(priceMin.value && priceMax.value && +priceMin.value > +priceMax.value ? 'Максимальная цена меньше минимальной.' : '');
    if (!filterForm.reportValidity()) return;
    priceLow = priceMin.value;
    priceHigh = priceMax.value;
    const data = new FormData(filterForm);
    appliedFilters = Object.fromEntries(Object.keys(appliedFilters).map(name => [name, data.getAll(name)]));
    showCatalogPanel(null);
    render();
    filtersToggle.focus();
}
filterForm.addEventListener('input',()=>priceMax.setCustomValidity(''));
filterForm.addEventListener('submit', event => {
    event.preventDefault();
    applyFilters();
});
document.getElementById('clear').addEventListener('click', () => {
    filterForm.reset();
    priceMax.setCustomValidity('');
    sort.value = '';
    appliedSort = '';
    for (const update of updateFilterSummaries) update?.();
    activeTopic = '';
    updateTopicButtons();
    applyFilters();
});
const finder = params.get('view');
const smartMode = finder === 'smart';
const nearby = document.getElementById('close-matches');
const smartFields = {style:'Стиль',subject:'Рисунок',room:'Помещение',color:'Цвет',material:'Материал',priceBand:'Стоимость',brand:'Бренд'};
if (inlineSearch && ['style','rooms','smart','brands'].includes(finder)) {
    const keys = {style:['style','subject'],rooms:['room'],brands:['brand'],smart:Object.keys(smartFields)}[finder];
    for (const key of [...keys].reverse()) {
        const field=filterFields.querySelector('input[name="'+key+'"]')?.closest('details');
        if(field) filterFields.prepend(field);
    }
    const note = document.getElementById('finder-note');
    if (isWallArt) note.textContent='Выберите сюжет, помещение, цвет и бюджет. Цены зависят от материала и единицы расчёта.';
    note.hidden=!smartMode;
    if (!params.has('page') && !initialQuery && !priceLow && !priceHigh && !Object.values(appliedFilters).some(a=>a.length)) {
        showCatalogPanel(filterForm);
        if (!smartMode && filterFields.querySelector('details')) filterFields.querySelector('details').open=true;
    }
}
function nearMatches(total,query) {
    nearby.replaceChildren();
    nearby.hidden=true;
    if (total || !smartMode || query || activeTopic) return;
    // Relax one aesthetic preference only. Keep budget, stock, technical constraints and room.
    const soft=['style','subject','color'].filter(k=>appliedFilters[k].length);
    if(!soft.length) return;
    const tests={
        brand:i=>[i.brand],collection:collectionNames,material:i=>[i.material],texture:itemTextureNames,
        color:i=>i.discovery.colors,subject:i=>i.discovery.subjects,room:i=>i.discovery.rooms,
        style:i=>i.discovery.styles,priceBand:i=>[catalogPriceBand(i.discovery.price,i.discovery.priceUnit)]
    };
    const seen=new Set();
    for(const i of records){
        const price=i.discovery.price;
        if(catalogStockBlocksOrder(i) || ((priceLow || priceHigh) && (price===null || (priceLow && price<+priceLow) || (priceHigh && price>+priceHigh)))) continue;
        const values=k=>tests[k]?.(i) || i.facets[k] || [];
        const misses=Object.keys(appliedFilters).filter(k=>appliedFilters[k].length && !appliedFilters[k].some(v=>values(k).includes(v)));
        const k=misses[0];
        if(misses.length!==1 || !soft.includes(k) || !values(k).length || seen.has(i.href)) continue;
        seen.add(i.href);
        const link=document.createElement('a');
        link.href=i.href;
        link.textContent=i.title+' — '+smartFields[k].toLowerCase()+' отличается ('+values(k).join(', ')+')';
        nearby.append(link);
        if(seen.size===3)break;
    }
    if(seen.size) {nearby.prepend('Близкие варианты с одним отличием'); nearby.hidden=false;}
}

const compareKey='panorama-compare-v1';
const compareButton=document.createElement('button');
compareButton.type='button';
compareButton.className='shop-button compare-open';
const comparison=document.createElement('dialog');
comparison.className='comparison';
comparison.setAttribute('aria-label','Сравнение товаров');
document.body.append(comparison);
browseActions.append(compareButton);
function readComparison(){
    try {return JSON.parse(localStorage.getItem(compareKey)||'[]').filter(i=>/^(wallpaper|panel|room-reform|fresco)\.html\?/.test(i.href)).slice(0,4);}
    catch{return [];}
}
function syncComparison(){
    const rows=readComparison();
    compareButton.hidden=!rows.length;
    compareButton.textContent='Сравнение ('+rows.length+')';
    for (const b of document.querySelectorAll('button[data-compare]')) {
        const on=rows.some(i=>i.href===b.dataset.compare);
        b.textContent=on?'Убрать из сравнения':'Сравнить';
        b.setAttribute('aria-pressed',String(on));
    }
}
function showComparison(){
    const close=document.createElement('button');
    close.className='shop-button';close.textContent='Закрыть';close.onclick=()=>comparison.close();
    const grid=document.createElement('div');comparison.replaceChildren(close,grid);
    for(const row of readComparison()) {
        const cell=document.createElement('article');
        const a=document.createElement('a');a.textContent=row.title;a.href=row.href;cell.append(a);
        for(const [label,value] of Object.entries(row.details)) {
            const p=document.createElement('p');p.textContent=label+' — '+(value || 'Уточнить');cell.append(p);
        }
        const remove=document.createElement('button');remove.className='shop-button';remove.textContent='Убрать';
        remove.onclick=()=>{saveComparison(readComparison().filter(x=>x.href!==row.href));showComparison()};
        cell.append(remove);grid.append(cell);
    }
    if (!grid.children.length) comparison.close();
    else if (!comparison.open) comparison.showModal();
}
function saveComparison(rows) {
    try {localStorage.setItem(compareKey,JSON.stringify(rows));syncComparison();}
    catch {window.alert('Не удалось сохранить сравнение в браузере.');}
}
function compareControl(copy,item) {
    const b=document.createElement('button');b.type='button';b.dataset.compare=item.href;
    b.onclick=()=>{
        const rows=readComparison();
        if(rows.some(r=>r.href===item.href)) return saveComparison(rows.filter(r=>r.href!==item.href));
        if(rows.length>=4) {showComparison();comparison.prepend('Можно сравнить до четырёх товаров. Уберите один, чтобы добавить новый.');return;}
        const details={'Артикул':item.sku,'Бренд':item.brand,'Коллекция':item.collection,'Цена':item.retailPrice || (item.showReferencePrices && item.supplierPrice) || '',
            'Размер':item.size || item.facets.panelSize.join(', '),'Материал':item.material,'Цвет':item.discovery.colors.join(', '),
            'Рисунок':item.discovery.subjects.join(', '),'Толщина':item.facets.thickness.join(', '),'Наличие':item.availability || 'Уточнить'};
        saveComparison([...rows,{href:item.href,title:item.title,details}]);
    };
    copy.append(b);
}
window.addEventListener('storage',syncComparison);
compareButton.onclick=showComparison;
syncComparison();

render(Math.max(1, Math.floor(Number(params.get('page')) || 1)));
document.querySelector('.catalog-results').classList.remove('is-loading');
document.getElementById('catalog-loading').hidden = true;
document.querySelector('.catalog-designer').hidden = false;
document.querySelector('.footer').hidden = false;
if (restoredScroll) requestAnimationFrame(() => scrollTo(0, restoredScroll));
else if (location.hash === '#catalog-search-panel' && !showWallpaperCollections) {
    showCatalogPanel(searchPanel);
    search.focus();
}

