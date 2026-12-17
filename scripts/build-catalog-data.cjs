const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const readRecords = (file, name) => vm.runInNewContext(read(file) + '\n' + name);
const writeData = (key, value) => fs.writeFileSync(path.join(root, 'data', 'catalog-' + key + '.json'), JSON.stringify(value) + '\n');
const wallpaper = readRecords('wallpaper-product-data.js', 'wallpaperProducts');
const art = readRecords('fresco-data.js', 'frescoProducts');
const {category, details} = vm.runInNewContext(read('fresco-info.js') +
    '\n({category: wallArtCategory, details: frescoDetails})');
const bucketFor = vm.runInNewContext(read('product-data.js') + '\nproductDataBucket');

const fields = [
    'id', 'sku', 'title', 'brand', 'kind', 'collection', 'collections', 'collectionId', 'tags', 'themes', 'colors',
    'material', 'texture', 'textures', 'author', 'size', 'img', 'thumbnail', 'imageBackup', 'retailPrice',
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
    const preview = withPreview && (record.photos?.find(url => url.includes('/interiors/')) ||
        record.photos?.find(url => url.includes('/preview_slide_') && url !== record.img));
    const alternate = withPreview && record.photos?.find(url => url !== record.img);
    if (preview || alternate) item.photos = [preview || alternate];
    return item;
}

const collections = new Map();
function collectionTexture(item) {
    return [item.thumbnail, item.img].find(image =>
        image && !/interior|preview_slide|collection-covers|placeholder/i.test(image));
}

for (const item of wallpaper) {
    const summary = collections.get(item.collectionUrl) || {
        url: item.collectionUrl, id: item.collectionId, brand: item.brand, count: 0
    };
    summary.count++;
    summary.cover ||= item.photos?.find(url => url.includes('/interiors/') || url.includes('/preview_slide_'))
        || item.thumbnail || item.img;
    summary.texture ||= collectionTexture(item);
    collections.set(item.collectionUrl, summary);
}
for (const item of art) {
    if (category(item) !== 'wallpaper' || !item.collectionUrl || !item.collectionId) continue;
    const summary = collections.get(item.collectionUrl) || {
        url: item.collectionUrl, id: item.collectionId, brand: item.brand, count: 0
    };
    summary.count++;
    summary.cover ||= item.photos?.find(url => url.includes('/interiors/')) || item.thumbnail || item.img;
    summary.texture ||= collectionTexture(item);
    collections.set(item.collectionUrl, summary);
}
writeData('collections', [...collections.values()]);
writeData('wallpaper', wallpaper.map(item => catalogRecord(item, true)));
for (const key of ['fresco', 'panno', 'wallpaper']) {
    writeData('art-' + key, art.filter(item => category(item) === key)
        .map(item => catalogRecord(item, key === 'wallpaper')));
}

const productDir = path.join(root, 'data', 'products');
fs.mkdirSync(productDir, {recursive: true});

function groupBy(records, field) {
    const groups = new Map();
    for (const record of records) {
        const key = field(record);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(record);
    }
    return groups;
}

function writeProducts(type, records, productKey, related) {
    const buckets = Array.from({length: 64}, () => ({
        products: Object.create(null), related: [], relatedIndexes: new Map()
    }));
    for (const item of records) {
        const key = productKey(item);
        const bucket = buckets[parseInt(bucketFor(key), 16)];
        if (Object.hasOwn(bucket.products, key)) continue;
        const suggestions = related(item).slice(0, 3).map(row => {
            const relatedKey = productKey(row);
            if (!bucket.relatedIndexes.has(relatedKey)) {
                bucket.relatedIndexes.set(relatedKey, bucket.related.length);
                bucket.related.push(keep(row, ['id', 'brand', 'sku', 'title', 'img']));
            }
            return bucket.relatedIndexes.get(relatedKey);
        });
        bucket.products[key] = [item, suggestions];
    }
    buckets.forEach(({products, related}, index) => {
        const suffix = index.toString(16).padStart(2, '0');
        fs.writeFileSync(path.join(productDir, type + '-' + suffix + '.json'), JSON.stringify({products, related}) + '\n');
    });
}

const wallpaperGroup = item => JSON.stringify([item.brand, item.collectionId]);
const wallpaperGroups = groupBy(wallpaper.filter(item => item.img), wallpaperGroup);
writeProducts('wallpaper', wallpaper, item => item.id, item =>
    (wallpaperGroups.get(wallpaperGroup(item)) || []).slice(0, 4).filter(other => other !== item));

const artGroup = item => JSON.stringify([item.brand, category(item)]);
const artCollection = (item, collection = item.collection) => JSON.stringify([artGroup(item), collection]);
const sellableArt = art.filter(item => item.img && item.available !== false && item.kind !== 'Фактура фрески');
const artGroups = groupBy(sellableArt, artGroup);
const artCollections = groupBy(sellableArt, artCollection);
const uniqueFrom = (rows, sku) => (rows || []).filter(other => other.sku !== sku).slice(0, 3);
writeProducts('art', art, item => item.brand + ':' + item.sku, item => {
    if (item.kind === 'Фактура фрески') return [];
    const collection = details[item.brand + ':' + item.sku]?.collection ?? item.collection;
    const sameCollection = uniqueFrom(artCollections.get(artCollection(item, collection)), item.sku);
    return sameCollection.length === 3 ? sameCollection : uniqueFrom(artGroups.get(artGroup(item)), item.sku);
});
