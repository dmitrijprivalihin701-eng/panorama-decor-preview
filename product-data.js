function productDataBucket(key) {
    let hash = 0;
    for (let index = 0; index < key.length; index++) {
        hash = (Math.imul(31, hash) + key.charCodeAt(index)) >>> 0;
    }
    return (hash % 64).toString(16).padStart(2, '0');
}

async function loadShopProduct(type, key) {
    const version = type === 'wallpaper' ? 'catalog-photos-20261219-e' : 'catalog-photos-20261219-e';
    const response = await fetch('data/products/' + type + '-' + productDataBucket(key) + '.json?v=' + version);
    if (!response.ok) throw new Error('Product data: ' + response.status);
    const bucket = await response.json();
    if (!Object.hasOwn(bucket.products, key)) return null;
    const [item, indexes] = bucket.products[key];
    const apply = type === 'wallpaper' && typeof applyAuditedWallpaperPrice === 'function' ? applyAuditedWallpaperPrice : value => value;
    return {item:apply(item), related: indexes.map(index => apply(bucket.related[index]))};
}

function showShopProductUnavailable(id, error) {
    const message = document.getElementById(id);
    if (error) {
        const retry = document.createElement('a');
        retry.href = location.href;
        retry.textContent = 'Обновить страницу';
        message.replaceChildren('Карточка не загрузилась. ', retry);
        console.error(error);
    }
    message.hidden = false;
}
