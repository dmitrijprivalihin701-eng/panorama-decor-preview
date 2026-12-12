(async () => {
    const params = new URLSearchParams(location.search);
    const category = params.get('category');
    const browsing = ['wallpaper', 'fresco', 'panno', 'bamboo'].includes(category);
    const searching = !browsing && (Boolean(params.get('q')?.trim()) || params.get('view') === 'search');
    const hub = document.getElementById('catalog-hub');
    if (!browsing && !searching) {
        hub.hidden = false;
        return;
    }

    const wait = document.getElementById('catalog-loading');
    document.getElementById('catalog-listing').hidden = false;
    document.querySelector('.catalog-results').classList.add('is-loading');

    const data = Object.create(null);
    async function loadData(key) {
        const response = await fetch('data/catalog-' + key + '.json?v=mobile-audit');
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
                resources.push(loadData('collections'), loadScript('wallpaper-collections-data.js'),
                    loadScript('wallpaper-collections.js?v=mobile-audit'));
            } else {
                resources.push(loadData('wallpaper'), loadData('art-wallpaper'));
                if (!searching) resources.push(loadScript('wallpaper-collections.js?v=mobile-audit'));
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
            resources.push(loadScript('panels-260518-data.js?v=full-wall-and-panel-prices'));
        }
        await Promise.all(resources);
        window.catalogData = data;
        await loadScript('catalog.js?v=mobile-audit');
        if (!wait.hidden) throw new Error('Catalogue initialization failed');
    } catch (error) {
        wait.textContent = 'Каталог не загрузился. ';
        const retry = document.createElement('a');
        retry.href = location.href;
        retry.textContent = 'Обновить страницу';
        wait.append(retry);
        console.error(error);
    }
})();
