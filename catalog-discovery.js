const featuredCatalogCodes = ['ID139729', 's742', 'C8301', '5064-1'];
const catalogViewsKey = 'panorama-product-views-v1';

function readCatalogViews() {
    try { return JSON.parse(localStorage.getItem(catalogViewsKey)) || {}; }
    catch { return {}; }
}

function recordCatalogView(item) {
    if (!item.brand || !item.sku) return;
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
    'Геометрия': /геометр|ромб|клетк|полос/i,
    'Птицы и животные': /птиц|журавл|животн|фламинго|сафари/i,
    'Орнамент': /орнамент|вензел|дамаск/i
};
const catalogColors = ['Белый','Бежевый','Серый','Чёрный','Коричневый','Зелёный','Синий','Голубой','Розовый','Красный','Жёлтый','Фиолетовый','Оранжевый','Золотой'];
const catalogRooms = {
    'Гостиная': /гостин/i, 'Спальня': /спальн/i, 'Детская': /детск/i,
    'Кухня': /кухн/i, 'Прихожая': /прихож|коридор/i, 'Кабинет': /кабинет|офис/i,
    'Ванная': /ванн/i, 'Столовая': /столов/i
};
const catalogStyles = {
    'Современный': /современн|modern/i, 'Классический': /классическ|классика|classic/i,
    'Неоклассика': /неоклассик/i, 'Минимализм': /минимализ/i, 'Лофт': /лофт|loft/i,
    'Скандинавский': /скандинав/i, 'Прованс': /прованс/i, 'Ар-деко': /ар[- ]деко/i,
    'Восточный': /восточн|шинуазри/i
};

function catalogDiscovery(item) {
    const specs = {...item.specs, ...item.specifications};
    const list = value => String(value || '').split(/[,;|]/).map(part => part.trim()).filter(Boolean);
    const tagged = [...(item.tags || []), ...(item.themes || []), item.collection].filter(Boolean).join(' ');
    const subjectText = [item.title, specs['Рисунок'], specs['Сюжет'], tagged].filter(Boolean).join(' ');
    const match = (dictionary, value) => Object.keys(dictionary).filter(label => dictionary[label].test(value));
    const colors = [...(item.colors || []), ...list(specs['Цвет'])];
    for (const tag of item.tags || []) {
        const color = catalogColors.find(name => name.toLowerCase().replaceAll('ё', 'е') === String(tag).trim().toLowerCase().replaceAll('ё', 'е'));
        if (color) colors.push(color);
    }
    const rawPrice = item.retailPrice || (item.showReferencePrices ? item.supplierPrice : '');
    const amount = String(rawPrice || '').match(/\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?/)?.[0];
    const price = amount ? Number(amount.replace(/\s/g, '').replace(',', '.')) : null;
    const explicitDate = item.createdAt || item.dateAdded || item.publishedAt || specs['Год'];
    const date = explicitDate ? Date.parse(String(explicitDate)) || 0 : 0;
    return {
        colors: [...new Set(colors)],
        subjects: match(catalogSubjects, subjectText),
        rooms: match(catalogRooms, [specs['Помещение'], specs['Назначение'], tagged].filter(Boolean).join(' ')),
        styles: match(catalogStyles, [specs['Стиль'], specs['Стиль интерьера'], tagged].filter(Boolean).join(' ')),
        price,
        date,
        novelty: Number(Boolean(item.isNew || /новинк/i.test(tagged))),
        coating: item.kind || ({wallpaper:'Обои', fresco:'Фреска', panno:'Панно', bamboo:'Стеновая панель'}[item.category])
    };
}

function catalogPriceBand(price) {
    if (price === null) return 'По запросу';
    if (price < 3000) return 'До 3 000 ₽';
    if (price < 6000) return '3 000–5 999 ₽';
    if (price < 10000) return '6 000–9 999 ₽';
    return 'От 10 000 ₽';
}
