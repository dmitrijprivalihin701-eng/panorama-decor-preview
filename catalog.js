const categories = {
    wallpaper: {title: 'Обои'},
    fresco: {title: 'Фрески'},
    panno: {title: 'Панно'},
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
const isWallArt = categoryKey === 'fresco' || categoryKey === 'panno';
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
const wallpaperCollection = wallpaperCollectionId ? [...wallpaperProducts, ...artProducts('wallpaper')].find(item =>
    item.collectionId === wallpaperCollectionId && (!wallpaperBrand || item.brand === wallpaperBrand)
) : null;

function recordsFor(key) {
    if (key === 'fresco' || key === 'panno') {
        return artProducts(key).map(item => ({
            ...frescoInfo(item), category: key, href: frescoLink(item)
        }));
    }
    if (key === 'bamboo') {
        const panelCards = panels => panels.map(panel => ({
            ...panel, texture: panelTextureAliases[panel.texture] || panel.texture,
            category: key, href: 'panel.html?' + new URLSearchParams({id: panel.id})
        }));
        const bmbCards = () => panelCards(bmbProducts.filter(item => item.kind !== 'Профиль'));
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
            img: 'img/room-reform/samples/' + sku.toLowerCase() + '.webp',
            retailPrice: roomReformPanelPrice(roomReformPriceOptions(series.id, sku)),
            href: series.href + '&' + new URLSearchParams({sku})
        })));
        const collections = [decors, standart, newCollection, bmbHome,
            ...supplierPanelCollections.map(({products}) => panelCards(products))];
        return Array.from({length: Math.max(...collections.map(items => items.length))}, (_, index) =>
            collections.map(items => items[index]).filter(Boolean)).flat();
    }
    return [
        ...wallpaperProducts.map(item => ({
            ...item, category: key, href: 'wallpaper.html?' + new URLSearchParams({id: item.id})
        })),
        ...artProducts(key).map(item => ({...frescoInfo(item), category: key, href: frescoLink(item)}))
    ];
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
const showBrandIndex = isWallArt && !artBrand && params.get('view') !== 'all';
const records = (artBrand ? artBrands.get(artBrand) : categoryRecords)
    .map(item => {
        const [colors = [], themes = []] = item.category === 'panno'
            ? pannoFacets[item.brand]?.[item.sku] || []
            : [];
        const swatches = item.category === 'bamboo' && (item.sku || item.providerUrl) && item.texture
            ? [{name: item.texture, image: item.img}]
            : productTextures(item);
        const record = {...item, colors: [...new Set([...(item.colors || []), ...colors])], themes: item.themes || themes, swatches};
        return {...record, discovery: catalogDiscovery(record)};
    });

const search = document.getElementById('search');
search.value = initialQuery;
const filterForm = document.getElementById('catalog-filters');
const filterFields = document.getElementById('filter-fields');
const appliedChips = document.getElementById('applied-filters');
const searchToggle = document.getElementById('catalog-search-toggle');
const filtersToggle = document.getElementById('catalog-filters-toggle');
const searchPanel = document.getElementById('catalog-search-panel');
const inlineSearch = categoryKey === 'wallpaper' && !showWallpaperCollections && !searchAll;
if (inlineSearch) {
    searchToggle.replaceWith(searchPanel);
    searchPanel.classList.add('catalog-search-inline');
    searchPanel.hidden = false;
}
let appliedFilters = {group: [], material: [], texture: [], author: [], color: [], theme: [], brand: [], collection: [],
    coating: [], subject: [], room: [], style: [], priceBand: []};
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
const pageSize = 12;
const twoColumns = matchMedia('(max-width: 960px)');
let activeTopic = !isPanelCatalog && Object.hasOwn(catalogSubjects, params.get('topic')) ? params.get('topic') : '';

function saveCatalogState(page) {
    const url = new URL(location.href);
    if (searchAll) url.searchParams.set('view', 'search');
    for (const [key, value] of Object.entries({q: search.value.trim(), sort: appliedSort, topic: activeTopic, page: page > 1 ? page : ''})) {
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
    } else if (categoryKey === 'panno') {
        feature = {
            label: 'Индивидуальный заказ',
            title: 'Панно по вашему изображению',
            description: 'Пришлите фото, рисунок или эскиз. Отрисуем сюжет, адаптируем его к пропорциям стены и изготовим панно по вашим размерам.',
            image: 'img/custom-art-panno.webp',
            alt: 'Панно с журавлями в интерьере',
            href: 'index-minimal.html#custom-art',
            action: 'Обсудить свой сюжет'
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

const artBrandTitle = wallArtBrandTitle(artBrand, categoryKey);
const pageTitle = searchAll ? 'Поиск по каталогу' : isStandart ? 'Standart · ДЗСП' :
    isPanels260518 ? panels260518Collection.title : isBmbHome ? 'BMB Home' :
    supplierPanelCollection?.details.title || artBrandTitle || wallpaperCollection?.collection || (wallpaperCollectionId && 'Коллекция обоев') || wallpaperBrand || category.title;
document.title = pageTitle + ' — Panorama Decor';
document.getElementById('category-title').textContent = pageTitle;
document.getElementById('breadcrumb-category').textContent = artBrand || isStandart || isPanels260518 || supplierPanelCollection
    ? ' / ' + category.title + ' / ' + pageTitle : ' / ' + pageTitle;
const panelCollections = document.getElementById('panel-collections');
if (isPanelCatalog) {
    panelCollections.hidden = false;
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
brandNavigation.hidden = !isWallArt || showBrandIndex;
brandNavigation.setAttribute('aria-label', 'Навигация по брендам');
document.getElementById('fresco-return').href = '?' + new URLSearchParams({category: categoryKey});
search.placeholder = (inlineSearch || searchAll || isWallArt || isStandart) ? 'Название или артикул' : isRoomReform ? 'Например, имитация шёлка' : 'По названию, материалу или фактуре';
for (const link of document.querySelectorAll('#categories [data-category]')) {
    const key = link.dataset.category;
    const categoryParams = new URLSearchParams({category: key});
    if (initialQuery) categoryParams.set('q', initialQuery);
    link.href = '?' + categoryParams;
    if (!searchAll && key === categoryKey) link.setAttribute('aria-current', 'page');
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
    const covers = categoryKey === 'panno' ? {
        'Room Reform': 'img/panno-cover-room-reform.webp?v=olive-landscape',
        Affresco: 'img/panno-cover-affresco.webp',
        FACTURA: 'img/panno-cover-factura.webp',
        Creativille: 'img/panno-cover-creativille.webp'
    } : {
        Affresco: 'img/fresco-cover-affresco.webp',
        Alltowall: 'img/fresco-cover-alltowall.webp',
        'Ортограф': 'img/fresco-cover-ortograf.webp',
        RFresco: 'img/fresco-cover-rfresco.webp'
    };
    brandIndex.setAttribute('aria-label', categoryKey === 'panno' ? 'Бренды панно' : 'Бренды фресок');
    const grid = document.getElementById('fresco-brand-cards');
    grid.classList.add('art-cover-grid');
    if (categoryKey === 'panno') grid.classList.add('panno-brand-grid');
    for (const [brand, items] of artBrands) {
        const fallback = items.find(item => item.img)?.img;
        grid.append(createCoverCard(wallArtBrandTitle(brand, categoryKey), covers[brand] || fallback,
            '?' + new URLSearchParams({category: categoryKey, brand}),
            items.length.toLocaleString('ru-RU') + ' в каталоге →', fallback));
    }
    const all = createCoverCard(categoryKey === 'panno' ? 'Смотреть все панно' : 'Смотреть все фрески',
        categoryKey === 'panno' ? 'img/custom-art-panno.webp' : 'img/fresco-cover-all.webp',
        '?' + new URLSearchParams({category: categoryKey, view: 'all'}), 'Открыть каталог →', 'img/custom-art-panno.webp');
    all.classList.add('catalog-all-cover');
    if (categoryKey === 'panno') brandIndex.append(all);
    else grid.append(all);
}
function itemGroup(item) {
    if (item.category === 'fresco') return item.kind === 'Фактура фрески' ? 'Образцы фактур' : 'Сюжеты фресок';
    if (item.category === 'panno') return item.kind;
    if (item.category === 'bamboo') return item.kind === 'Профиль' ? 'Профили' : 'Панели';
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
const collectionNames = item => item.collections || [item.collection].filter(Boolean);
if (inlineSearch || isPanelCatalog) {
    updateFilterSummaries.push(createFilter('brand', 'Бренд', 'Все бренды', records.map(item => item.brand).filter(Boolean).sort(collator.compare)));
}
if (inlineSearch || isPanelCatalog || (categoryKey === 'fresco' && artBrand && records.some(item => item.collections?.length))) {
    updateFilterSummaries.push(createFilter('collection', 'Коллекция', 'Все коллекции', records.flatMap(collectionNames).sort(collator.compare)));
}
const authorName = item => item.author || 'Автор не указан';
if (categoryKey === 'panno') {
    filterFields.classList.add('panno-filter-fields');
    updateFilterSummaries.push(
        createFilter('author', 'Автор работы', 'Все авторы', records.map(authorName).sort(collator.compare)),
        createFilter('theme', 'Тематика', 'Все темы', records.flatMap(item => item.themes).sort(collator.compare))
    );
}
if (categoryKey !== 'bamboo' || searchAll) {
    updateFilterSummaries.push(
        createFilter('coating', 'Тип покрытия', 'Все покрытия', records.map(item => item.discovery.coating)),
        createFilter('color', 'Цвет', 'Все цвета', records.flatMap(item => item.discovery.colors).sort(collator.compare)),
        createFilter('subject', 'Сюжет', 'Все сюжеты', Object.keys(catalogSubjects)),
        createFilter('room', 'Помещение', 'Все помещения', Object.keys(catalogRooms)),
        createFilter('style', 'Стиль интерьера', 'Все стили', Object.keys(catalogStyles)),
        createFilter('priceBand', 'Стоимость', 'Любая стоимость', ['До 3 000 ₽','3 000–5 999 ₽','6 000–9 999 ₽','От 10 000 ₽','По запросу'])
    );
}
if (isWallArt && !(categoryKey === 'panno' && artBrand)) {
    updateFilterSummaries.push(createFilter('group', 'Группа', 'Все группы', records.map(itemGroup)));
}
updateFilterSummaries.push(createFilter('material', 'Материал', 'Все материалы', records.map(item => item.material)));
updateFilterSummaries.push(createFilter('texture', isRoomReform ? 'Серия' : 'Фактура',
    isRoomReform ? 'Все серии' : 'Все фактуры', records.flatMap(itemTextureNames), textureImages));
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

if (['fresco','panno','wallpaper'].includes(categoryKey)) {
    topics.hidden = false;
    for (const [label, value] of [['Все', ''], ...Object.keys(catalogSubjects).map(label => [label, label])]) {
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
        const label = [...topics.children].find(button => button.dataset.topic === activeTopic).textContent;
        add(label, () => {
            activeTopic = '';
            updateTopicButtons();
        });
    }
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
    const match = source.match(/^img\/room-reform\/(?:samples\/)?([^/]+\.webp)$/);
    return match ? 'img/catalog-thumbnails/room-reform/' + match[1] : source;
}

function createCard(item, index) {
    if (isRoomReform) {
          const cover = `img/collection-covers/panel-${item.id}.webp`;
          return createCoverCard(item.title, cover, item.href, 'Смотреть серию →', roomReformImage('cover-' + item.id));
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
        const thumbnail = item.thumbnail || catalogThumbnail(item.img);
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
    const meta = document.createElement('dl');
    meta.className = 'catalog-card-meta';
    const categoryValue = addCardFact(meta, item.author ? 'Дизайн' : 'Категория');
    const categoryName = categories[item.category].title;
    const collection = item.collection || item.kind;
    categoryValue.textContent = item.author ||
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
        const textureLabel = swatch?.sheet ? 'Листы фактур' : swatch?.name || 'Фактура по запросу';
        texture.append(textureLabel + (item.swatches.length > 1 ? ' +' + (item.swatches.length - 1) : ''));
    }
    const copy = document.createElement('div');
    copy.className = 'card-copy';
    const heading = document.createElement('h3');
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
    } else if (item.category === 'wallpaper' && (item.retailPrice || item.supplierPrice)) {
        const price = document.createElement('strong');
        const amount = item.retailPrice || item.supplierPrice;
        price.textContent = /^от\s/i.test(amount) ? amount : 'от ' + amount;
        actions.append(price);
    } else if (item.retailPrice) {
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
        const request = document.createElement('a');
        let anchor = '#fresco-request';
        if (item.samples && item.category === 'bamboo') anchor = '#series-request';
        else if (item.category === 'bamboo' || item.collectionId) anchor = '#panel-request';
        request.href = item.href ? item.href + anchor : 'index-minimal.html#form';
        request.textContent = 'Рассчитать стоимость';
        actions.append(request);
    }
    if (!actions.querySelector('strong, span')) {
        const price = document.createElement('strong');
        price.className = 'catalog-mobile-price';
        price.textContent = 'Цена по запросу';
        actions.prepend(price);
    }
    if (item.href) {
        const details = document.createElement('a');
        details.className = 'catalog-card-more';
        details.href = item.href;
        details.textContent = 'Подробнее';
        details.setAttribute('aria-label', 'Подробнее: ' + item.title);
        actions.append(details);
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
        ...supplierPanelCollections.map(({details}) => [
            details.title, details.cover, '?' + new URLSearchParams({category: 'bamboo', line: details.line}),
            'Смотреть панели →'
        ])
    ] : Array.from(new Set(records.map(item => item.texture).filter(Boolean)), texture => [
        texture, panelTextureCovers[texture] || records.find(item => item.texture === texture && item.img)?.img,
        '?' + new URLSearchParams({category: 'bamboo', texture}), 'Смотреть панели →'
    ]).sort(([first], [second]) => collator.compare(first, second));
    const visible = groups.filter(([title]) => !query || normalize(title).includes(query));
    cards.replaceChildren(...visible.map(group => createCoverCard(...group)));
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
    const browsingBrands = showBrandIndex && !query && !activeTopic &&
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
    const matches = records.filter(item => {
        const group = itemGroup(item);
        if (item.brand === 'Ортограф' && item.kind === 'Фактура фрески' &&
            !appliedFilters.group.includes(group)) return false;
        const collections = collectionNames(item);
        const subjects = [item.title, ...collections, ...(item.tags || []), ...item.themes];
        const textureNames = itemTextureNames(item);
        const {discovery} = item;
        const searchable = [...subjects, item.sku, item.brand, item.material, item.author, ...discovery.colors, ...textureNames, categories[item.category].title];
        const facetMatches = (name, values) => !appliedFilters[name].length || appliedFilters[name].some(value => values.includes(value));
        const literalMatch = !query || searchable.some(value => value && normalize(value).includes(query));
        const articleMatches = !literalMatch && articleQuery.length > 0 &&
            [item.sku, item.title].some(value => {
                if (!value) return false;
                const words = articleTokens(value);
                return articleQuery.every(word => words.includes(word));
            });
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
            facetMatches('priceBand', [catalogPriceBand(discovery.price)]) &&
            (!appliedFilters.theme.length || appliedFilters.theme.some(theme => item.themes.includes(theme))) &&
            (!appliedFilters.texture.length || appliedFilters.texture.some(name => textureNames.includes(name))) &&
            (!activeTopic || discovery.subjects.includes(activeTopic)) &&
            (literalMatch || articleMatches);
    });
    updateAppliedChips();
    count.classList.toggle('catalog-visually-hidden', Boolean(matches.length));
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
    cards.replaceChildren(...matches.slice(start, start + pageSize).map(createCard));
    if (collectionFeature && page === 1 && !query && !activeTopic &&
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
    const data = new FormData(filterForm);
    appliedFilters = Object.fromEntries(Object.keys(appliedFilters).map(name => [name, data.getAll(name)]));
    showCatalogPanel(null);
    render();
    filtersToggle.focus();
}
filterForm.addEventListener('submit', event => {
    event.preventDefault();
    applyFilters();
});
document.getElementById('clear').addEventListener('click', () => {
    filterForm.reset();
    sort.value = '';
    appliedSort = '';
    for (const update of updateFilterSummaries) update?.();
    activeTopic = '';
    updateTopicButtons();
    applyFilters();
});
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
