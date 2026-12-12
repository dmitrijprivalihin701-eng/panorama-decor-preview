const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const readRecords = (file, name) => vm.runInNewContext(read(file) + '\n' + name);
const writeData = (key, value) => fs.writeFileSync(path.join(root, 'data', 'catalog-' + key + '.json'), JSON.stringify(value) + '\n');
const wallpaper = readRecords('wallpaper-product-data.js', 'wallpaperProducts');
const art = readRecords('fresco-data.js', 'frescoProducts');
const category = vm.runInNewContext(read('fresco-info.js') + '\nwallArtCategory');

const fields = [
    'id', 'sku', 'title', 'brand', 'kind', 'collection', 'collectionId', 'tags', 'themes', 'colors',
    'material', 'texture', 'textures', 'author', 'size', 'img', 'imageBackup', 'retailPrice',
    'supplierPrice', 'showReferencePrices', 'availability', 'createdAt', 'dateAdded', 'publishedAt',
    'isNew', 'excludedTextures'
];
const facets = ['Фактура', 'Цвет', 'Рисунок', 'Сюжет', 'Год', 'Помещение', 'Назначение', 'Стиль', 'Стиль интерьера'];
function keep(record, keys) {
    return Object.fromEntries(keys.filter(key => Object.hasOwn(record, key)).map(key => [key, record[key]]));
}
function catalogRecord(record, withPreview = false) {
    const item = keep(record, fields);
    for (const key of ['specs', 'specifications']) {
        const picked = keep(record[key] || {}, facets);
        if (Object.keys(picked).length) item[key] = picked;
    }
    const preview = withPreview && record.photos?.find(url => url.includes('/preview_slide_') && url !== record.img);
    const alternate = withPreview && record.photos?.find(url => url !== record.img);
    if (preview || alternate) item.photos = [preview || alternate];
    return item;
}

const collections = new Map();
for (const item of wallpaper) {
    const summary = collections.get(item.collectionUrl) || {
        url: item.collectionUrl, id: item.collectionId, brand: item.brand, count: 0
    };
    summary.count++;
    summary.cover ||= item.photos?.find(url => url.includes('/preview_slide_'));
    collections.set(item.collectionUrl, summary);
}
writeData('collections', [...collections.values()]);
writeData('wallpaper', wallpaper.map(item => catalogRecord(item, true)));
for (const key of ['fresco', 'panno', 'wallpaper']) {
    writeData('art-' + key, art.filter(item => category(item) === key)
        .map(item => catalogRecord(item, key === 'wallpaper')));
}
