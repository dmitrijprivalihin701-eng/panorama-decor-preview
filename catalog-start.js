(async () => {
    const params = new URLSearchParams(location.search);
    const category = params.get('category');
    const titles = {wallpaper: 'Обои', fresco: 'Фрески', panno: 'Панно', bamboo: 'Бамбуковые панели'};
    const browsing = Object.hasOwn(titles, category);
    const searching = !browsing && (Boolean(params.get('q')?.trim()) || params.get('view') === 'search');
    const hub = document.getElementById('catalog-hub');
    if (!browsing && !searching) {
        hub.hidden = false;
        document.querySelector('.catalog-designer').hidden = false;
        document.querySelector('.footer').hidden = false;
        return;
    }

    const wait = document.getElementById('catalog-loading');
    const lineTitles = {standart: 'Standart · ДЗСП', '260518': 'Китайская коллекция', bmb: 'BMB Home', 'slat-panels': 'Реечные панели', 'new-wall': 'New Wall'};
    document.getElementById('category-title').textContent = searching ? 'Поиск по каталогу'
        : (category === 'bamboo' && lineTitles[params.get('line')]) || params.get('brand') || titles[category];
    if (browsing) document.querySelector('#categories [data-category="' + category + '"]').setAttribute('aria-current', 'page');
    document.getElementById('catalog-listing').hidden = false;
    document.querySelector('.catalog-results').classList.add('is-loading');

    const data = Object.create(null);
    async function loadData(key) {
        const version = {'art-panno': 'catalog-photos-20261219-e', wallpaper: 'catalog-photos-20261219-e', collections: 'catalog-photos-20261219-e', 'art-wallpaper': 'supplier-images-20261213-v2', fresco: 'supplier-catalog-20261214'}[key]
            || 'affresco-lines-photos';
        const response = await fetch('data/catalog-' + key + '.json?v=' + version);
        if (!response.ok) throw new Error('Catalogue data: ' + response.status);
        data[key] = await response.json();
    }
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.append(script);
        });
    }

    try {
        const resources = [];
        if (searching || category === 'wallpaper') {
            if (!searching && params.get('view') === 'collections') {
                resources.push(loadData('collections'), loadScript('wallpaper-collections-data.js?v=parser-textures-20261218-index'),
                    loadScript('wallpaper-collections.js?v=parser-textures-20261218'));
            } else {
                resources.push(loadData('wallpaper'), loadData('art-wallpaper'));
                if (!searching) resources.push(loadScript('wallpaper-collections.js?v=parser-textures-20261218'));
            }
        }
        for (const key of ['fresco', 'panno']) {
            if (searching || category === key) resources.push(loadData('art-' + key));
        }
        if (searching || category === 'panno') resources.push(loadScript('panno-facets.js'));
        if (searching || category === 'bamboo') {
            const line = params.get('line');
            const allPanels = searching || !['rr', 'bmb', 'standart', '260518'].includes(line);
            if (allPanels || line === 'rr') resources.push(loadScript('room-reform-data.js'));
            if (allPanels || line === 'bmb') resources.push(loadScript('bmb-data.js'));
            if (allPanels || line === 'standart') resources.push(loadScript('standart-data.js?v=panel-order-dialog'));
            resources.push(loadScript('panels-260518-data.js?v=panel-cover'),
                loadScript('slat-panels-data.js?v=supplier-prices-20261219'), loadScript('new-wall-panels-data.js?v=supplier-prices-20261219'));
        }
        await Promise.all(resources);
        window.catalogData = data;
        await loadScript('catalog.js?v=bamboo-supplier-collections');
        if (!wait.hidden) throw new Error('Catalogue initialization failed');
    } catch (error) {
        const status = wait.querySelector('[role="status"]');
        status.textContent = 'Каталог не загрузился. ';
        const retry = document.createElement('a');
        retry.href = location.href;
        retry.textContent = 'Обновить страницу';
        status.append(retry);
        wait.querySelector('.catalog-loading-preview').hidden = true;
        document.querySelector('.footer').hidden = false;
        console.error(error);
    }
})();
