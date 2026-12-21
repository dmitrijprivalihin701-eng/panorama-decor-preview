const featuredCatalogCodes = ['ID139729', 's742', 'C8301', '5064-1'];
const catalogViewsKey = 'panorama-product-views-v1';

function readCatalogViews() {
    if (!window.panoramaCookiePreferences?.optionalAllowed()) return {};
    try { return JSON.parse(localStorage.getItem(catalogViewsKey)) || {}; }
    catch { return {}; }
}

function recordCatalogView(item) {
    if (!window.panoramaCookiePreferences?.optionalAllowed() || !item.brand || !item.sku) return;
    try {
        const views = readCatalogViews();
        const key = item.brand + ':' + item.sku;
        views[key] = (Number(views[key]) || 0) + 1;
        localStorage.setItem(catalogViewsKey, JSON.stringify(views));
    } catch {}
}

const catalogSubjects = {
    'Природа': /природ|пейзаж|горы|горный|лес|деревья|море|тропик|ботаник/i,
    'Цветы': /цветы|цветоч|орхиде|магнол|альстромер|пионы|роза/i,
    'Абстракция': /абстрак|график|градиент/i,
    'Геометрия': /геометр|ромб|клетк/i,
    'Полосы': /полос/i, 'Однотонные': /однотон|без рисунка|окрашенной стены/i,
    'Растительные мотивы': /растени|растительн|листья|ветки|листва|пальм/i, 'Дамаск': /дамаск/i,
    'Имитация ткани': /ткань|имитация ткани|текстил|ш[её]лк/i, 'Имитация камня': /камень|каменн|мрамор/i,
    'Имитация бетона': /бетон/i, 'Имитация дерева': /дерево|древесн/i,
    'Имитация штукатурки': /штукатурк/i, 'Детские рисунки': /игрушк|мультяш|динозавр/i,
    'Птицы и животные': /птиц|журавл|животн|фламинго|сафари/i,
    'Орнамент': /орнамент|вензел/i
};
const frescoSubjects = {
    'Природа': /природ|пейзаж|горы|горный|лес|деревья|море|тропик|ботаник|tropical|magic wood|сады|джунгл/i,
    'Цветы': /цветы|цветоч|орхиде|магнол|альстромер|пионы|роза/i,
    'Абстракция': /абстрак|график|градиент|флюид/i,
    'Геометрия': /геометр|ромб|клетк|geometric/i,
    'Полосы': /полос/i, 'Однотонные': /однотон|без рисунка|окрашенной стены/i,
    'Растительные мотивы': /растени|растительн|листья|ветки|листва|пальм/i, 'Дамаск': /дамаск/i,
    'Имитация ткани': /ткань|имитация ткани|текстил|ш[её]лк/i, 'Имитация камня': /камень|каменн|мрамор/i,
    'Имитация бетона': /бетон/i, 'Имитация дерева': /дерево|древесн/i,
    'Имитация штукатурки': /штукатурк/i, 'Детские рисунки': /игрушк|мультяш|динозавр|детские|baby pictures|baby smart/i,
    'Птицы и животные': /птиц|журавл|животн|фламинго|сафари|анимал/i,
    'Орнамент': /орнамент|вензел/i
};
const catalogColors = ['Белый','Бежевый','Серый','Чёрный','Коричневый','Зелёный','Синий','Голубой','Розовый','Красный','Жёлтый','Фиолетовый','Оранжевый','Золотой'];
const catalogRooms = {
    'Гостиная': /гостин/i, 'Спальня': /спальн/i, 'Детская': /детск/i,
    'Кухня': /кухн/i, 'Прихожая': /прихож|коридор/i, 'Кабинет': /кабинет/i, 'Коммерческие помещения': /коммерческ|офис/i,
    'Ванная': /ванн/i, 'Столовая': /столов/i
};
const frescoRooms = {
    'Гостиная': /гостин/i, 'Спальня': /спальн|над кроватью/i, 'Детская': /детск|для (?:мальчика|девочки|малышей|подростков)|baby pictures|baby smart/i,
    'Кухня': /кухн/i, 'Прихожая': /прихож|коридор/i, 'Кабинет': /кабинет/i, 'Коммерческие помещения': /коммерческ|офис/i,
    'Ванная': /ванн/i, 'Столовая': /столов/i
};
const catalogStyles = {
    'Современный': /современн|modern/i, 'Классический': /классическ|классика|classic/i,
    'Неоклассика': /неоклассик/i, 'Минимализм': /минимализ/i, 'Лофт': /лофт|loft/i,
    'Скандинавский': /скандинав/i, 'Прованс': /прованс/i, 'Ар-деко': /ар[- ]деко/i,
    'Восточный': /восточн|шинуазри/i, 'Japandi': /японди|джапанди|japandi/i, 'Эко': /экостиль|эко-стиль/i, 'Japandi': /японди|джапанди|japandi/i, 'Эко': /экостиль|эко-стиль/i
};

function catalogDiscovery(item) {
    const specs = {...item.specs, ...item.specifications};
    const list = value => String(value || '').split(/[,;|]/).map(part => part.trim()).filter(Boolean);
    const tagged = [...(item.tags || []), ...(item.themes || []), item.collection].filter(Boolean).join(' ');
    const art = item.category === 'fresco';
    const subjectText = [item.title, ...(art ? [item.collection,...(item.collections || []),...(item.tags || [])] : []), specs['Рисунок'], specs['Сюжет'], item.category === 'bamboo' && item.texture, ...(item.themes || [])].filter(Boolean).join(' ');
    const match = (dictionary, value) => Object.keys(dictionary).filter(label => dictionary[label].test(value));
    const colors = [...(item.colors || []), ...list(specs['Цвет'])];
    for (const tag of item.tags || []) {
        const color = catalogColors.find(name => name.toLowerCase().replaceAll('ё', 'е') === String(tag).trim().toLowerCase().replaceAll('ё', 'е'));
        if (color) colors.push(color);
    }
    const rawPrice = item.retailPrice || (item.showReferencePrices ? item.supplierPrice : '');
    const amount = String(rawPrice || '').match(/\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?/)?.[0];
    const priceUnit = art ? (/пог\.?\s*м/i.test(rawPrice || '') ? 'Погонный метр' : /полотно|панел[ьи]/i.test(rawPrice || '') ? 'Полотно' : 'м²') : '';
    const price = amount && (!art || priceUnit==='м²') ? Number(amount.replace(/\s/g, '').replace(',', '.')) : null;
    const explicitDate = item.createdAt || item.dateAdded || item.publishedAt || specs['Год'];
    const date = explicitDate ? Date.parse(String(explicitDate)) || 0 : 0;
    return {
        colors: [...new Set(colors.map(value=>catalogColors.find(c=>c.toLowerCase().replaceAll('ё','е')===value.toLowerCase().replaceAll('ё','е')) || value))],
        subjects: match(art ? frescoSubjects : catalogSubjects, subjectText),
        rooms: match(art ? frescoRooms : catalogRooms, [specs['Помещение'], specs['Назначение'], ...(art ? [item.collection,...(item.collections || []),...(item.tags || []),...(item.themes || []),item.description] : [])].filter(Boolean).join(' ')),
        styles: match(catalogStyles, [specs['Стиль'], specs['Стиль интерьера'], ...(art ? [item.collection,...(item.collections || []),...(item.tags || [])] : []), ...(item.tags || []).filter(t=>/стиль|классика|минимализм|лофт|прованс/i.test(t))].filter(Boolean).join(' ')),
        price, priceUnit,
        date,
        novelty: Number(Boolean(item.isNew || /новинк/i.test(tagged))),
        coating: item.kind || ({wallpaper:'Обои', fresco:'Фреска', panno:'Панно', bamboo:'Стеновая панель'}[item.category])
    };
}

function catalogPriceBand(price, unit) {
    if (unit === 'Погонный метр') return 'Цена за погонный метр';
    if (unit === 'Полотно') return 'Цена за полотно';
    if (price === null) return 'По запросу';
    if (price < 3000) return 'До 3 000 ₽';
    if (price < 6000) return '3 000–5 999 ₽';
    if (price < 10000) return '6 000–9 999 ₽';
    return 'От 10 000 ₽';
}

function catalogAttributes(item, discovery) {
    const specs = {...item.specs, ...item.specifications};
    const values = (...items) => [...new Set(items.flat().filter(Boolean).map(s => String(s).replace(/\s+/g,' ').trim()))].filter(Boolean);
    const panel = item.category === 'bamboo';
    const roll = item.category === 'wallpaper';
    const art = item.category === 'fresco';
    const series = item.id?.startsWith('rr-') || item.id?.startsWith('dzsp-standart-');
    const size = roll && item.size?.match(/(\d+(?:[.,]\d+)?)\s*м?\s*[×xх*]\s*(\d+(?:[.,]\d+)?)\s*м(?!м)/i);
    const unit = (s,u) => {
        const n = String(s || '').match(/\d+(?:[.,]\d+)?/)?.[0];
        return n && Number(n.replace(',','.')).toLocaleString('ru-RU') + ' ' + u;
    };
    const repeat = specs['Раппорт'] || item.size?.match(/подгон[а-яё]*\s*([\d.,]+)\s*[cс]м/i)?.[1];
    const availability = item.availability?.replace('Снято с производства','Снят с производства').replace('Доступность уточняется','Уточнить наличие');
    return {
        kind:values(art ? (wallArtCategory(item)==='panno' ? 'Панно' : item.kind || 'Фреска') : item.kind),
        base:values(specs['Основа']),coat:values(specs['Покрытие']),country:values(specs['Страна']),
        rollWidth:values(roll && unit(size?.[2] || specs['Ширина'],'м')),
        rollLength:values(roll && unit(size?.[1] || specs['Длина'],'м')),
        repeat:values(roll && (/без подгонки/i.test(repeat) ? 'Без подгонки' : unit(repeat,'см'))),
        features:values(specs['Свойства']),stock:values(availability || 'Уточнить наличие'),
        thickness:values(panel && (series ? ['5 мм','8 мм'] : specs['Толщина'])),
        tone:values(specs['Тон']?.replace('Темные','Тёмные')),
        custom:values(art && (item.minimumArea || /по размерам стены|индивидуальным размерам/i.test(item.description || '')) && 'По размерам стены'),
        panelSize:values(panel && (item.id?.startsWith('rr-') ? '1220 × 3000 мм' : /×/.test(item.size) && item.size)),
        imitation:values(panel && ({'Древесная':'Дерево','Каменная':'Камень','Тканевая':'Ткань','Кожаная':'Кожа','Металлическая':'Металл','Имитация шёлка':'Шёлк'}[item.texture])),
        photoShade:values(specs['Оттенок по фото'])
    };
}
