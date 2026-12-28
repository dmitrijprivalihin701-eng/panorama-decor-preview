(async () => {
    const url = new URL(location.href);
    const params = url.searchParams;
    if (params.get('category') === 'panno') {
        params.set('category', 'fresco');
        history.replaceState(history.state, '', url);
    }
    const category = params.get('category');
    const titles = {wallpaper: 'Обои', fresco: 'Фрески', bamboo: 'Бамбуковые панели'};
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
    const lineTitles = {standart: 'Standart · ДЗСП', '260518': 'Китайская коллекция', bmb: 'BMB Home', 'slat-panels': 'Декоративные рейки', 'new-wall': 'New Wall'};
    document.getElementById('category-title').textContent = searching ? 'Поиск по каталогу'
        : (category === 'bamboo' && lineTitles[params.get('line')]) || params.get('brand') || titles[category];
    if (browsing) for (const link of document.querySelectorAll('#categories [data-category]')) {
      if (link.dataset.category === category && (link.dataset.line || '') === (params.get('line') === 'slat-panels' ? 'slat-panels' : '')) link.setAttribute('aria-current','page');
    }
    document.getElementById('catalog-listing').hidden = false;
    document.querySelector('.catalog-results').classList.add('is-loading');

    const data = Object.create(null);
    const wallpaperChooser = category === 'wallpaper' ? wallpaperDiscovery.chooser(params) : null;
    const frescoChooser = category === 'fresco' ? frescoDiscovery.chooser(params) : null;
    async function loadData(key) {
        const version = {'art-panno': 'catalog-photos-20261219-e', wallpaper: 'catalog-photos-20261219-e', collections: 'fresco-catalog-20261219', fresco: 'supplier-catalog-20261214'}[key]
            || 'affresco-lines-photos';
        const response = await fetch('data/catalog-' + key + '.json?v=' + version);
        if (!response.ok) throw new Error('Catalogue data: ' + response.status);
        data[key] = await response.json();
        if (key === 'wallpaper') data[key] = data[key].map(applyAuditedWallpaperPrice);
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
        if (wallpaperChooser) {
            if (wallpaperChooser !== 'home') await Promise.all([loadData('wallpaper'),loadData('extra-wallpaper')]);
            wallpaperDiscovery.show(wallpaperChooser,data);
            return;
        }
        if (frescoChooser) {
            if (frescoChooser !== 'home') await Promise.all([loadData('extra-art'),loadData('art-fresco'),loadData('art-panno'),loadScript('panno-facets.js')]);
            frescoDiscovery.show(frescoChooser,data);
            return;
        }
        const resources = [];
        if (searching || category === 'wallpaper') {
            if (!searching && params.get('view') === 'collections') {
                resources.push(loadData('collections'), loadScript('wallpaper-collections-data.js?v=fresco-catalog-20261219'),
                    loadScript('wallpaper-collections.js?v=audit-live-13004026'));
            } else {
                resources.push(loadData('wallpaper'),loadData('extra-wallpaper'));
                if (!searching) resources.push(loadScript('wallpaper-collections.js?v=audit-live-13004026'));
            }
        }
        if (searching || category === 'fresco') {
            resources.push(loadData('extra-art'),loadData('art-fresco'), loadData('art-panno'), loadScript('panno-facets.js'));
        }
        if (searching || category === 'bamboo') {
            resources.push(loadData('extra-panel'));
            const line = params.get('line');
            const allPanels = searching || !['rr', 'bmb', 'standart', '260518'].includes(line);
            if (allPanels || line === 'rr') resources.push(loadScript('room-reform-data.js?v=rr-photo-20261226-3'));
            if (allPanels || line === 'bmb') resources.push(loadScript('bmb-data.js?v=local-images-20261228'));
            if (allPanels || line === 'standart') resources.push(loadScript('standart-data.js?v=panel-photo-20261226'));
            resources.push(loadScript('panels-260518-data.js?v=panel-cover'),
                loadScript('slat-panels-data.js?v=supplier-prices-20261219'), loadScript('new-wall-panels-data.js?v=fresco-and-panels-quality-20261219'));
        }
        await Promise.all(resources);
        window.catalogData = data;
        await loadScript('catalog.js?v=grid18-20261228');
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

