function configureWallpaperCollections(showCollections) {
    const navigation = document.getElementById('wallpaper-navigation');
    navigation.hidden = false;
    const view = params.get('view') || 'products';
    for (const a of navigation.querySelectorAll('a')) {
        if (new URL(a.href).searchParams.get('view') === view) a.setAttribute('aria-current','page');
    }
    if (!showCollections) return;

    document.getElementById('wallpaper-collections').hidden = false;
    document.getElementById('catalog-product-results').hidden = true;
    document.querySelector('.catalog-controls').hidden = true;

    const searchField = document.getElementById('wallpaper-collection-search');
    const list = document.getElementById('wallpaper-collection-list');
    const count = document.getElementById('wallpaper-collection-count');
    const groups = new Map();
    const imported = new Map();
    const covers = new Map([
        ['Bernardo Bartalucci', 'img/collection-covers/bernardo-bartalucci.webp'],
        ['Alessandro Allori', 'img/collection-covers/alessandro-allori.webp'],
        ['Andrea Rossi', 'img/collection-covers/andrea-rossi.webp'],
        ['Bruno Zoff', 'img/collection-covers/bruno-zoff.webp'],
        ['A.S. Creation', 'img/collection-covers/as-creation.webp'],
        ['Erismann', 'img/collection-covers/erismann.webp'],
        ['Grandeco', 'img/collection-covers/grandeco.webp'],
        ['Marburg', 'img/collection-covers/marburg.webp'],
        ['Rasch', 'img/collection-covers/rasch.webp']
    ]);
    const exampleCovers = [
        'img/collection-covers/home-wallpaper-botanical.webp',
        'img/collection-covers/hero-morocco.webp',
        'img/collection-covers/hero-botanical.webp'
    ];
    const brandTextures = new Map();
    const sampleTextures = [
        'img/catalog-thumbnails/wallpaper/bigi-plus/textures/2092-11.webp',
        'img/catalog-thumbnails/wallpaper/coco/textures/5084-1.webp',
        'img/catalog-thumbnails/wallpaper/brigida/textures/84264-1.webp'
    ];
    for (const {url, id, brand, count, cover, texture} of catalogData.collections) {
        imported.set(url, {id, count, texture});
        if (cover && !covers.has(brand)) covers.set(brand, cover);
        if (texture && !brandTextures.has(brand)) brandTextures.set(brand, texture);
    }
    for (const collection of wallpaperCollections) {
        if (!groups.has(collection.brand)) groups.set(collection.brand, []);
        groups.get(collection.brand).push(collection);
    }
    const brands = [...groups.keys()];
    let openCard;

    function showCard(card) {
        openCard?.setOpen(false);
        openCard = card;
        openCard?.setOpen(true);
    }

    function productsUrl(brand, collection) {
        const filters = new URLSearchParams({category: 'wallpaper', view: 'products', brand});
        if (collection) filters.set('collection', collection);
        return '?' + filters;
    }

    function coverImage(source, key, fallbacks = exampleCovers) {
        const index = [...key].reduce((sum, character) => sum + character.codePointAt(0), 0);
        const fallback = fallbacks[index % fallbacks.length];
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('error', () => { image.src = fallback; }, {once: true});
        image.src = source || fallback;
        return image;
    }

    function createBrandCard(brand, matches) {
        const index = brands.indexOf(brand);
        const card = document.createElement('article');
        card.className = 'wallpaper-brand-card';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'catalog-brand-card wallpaper-brand-trigger';
        const media = document.createElement('span');
        media.className = 'catalog-brand-image';
        media.append(coverImage(covers.get(brand), brand));
        const copy = document.createElement('span');
        copy.className = 'catalog-brand-copy';
        const title = document.createElement('span');
        title.className = 'wallpaper-brand-title';
        title.textContent = brand;
        const hint = document.createElement('span');
        hint.className = 'wallpaper-brand-hint';
        hint.textContent = 'Коллекции ↓';
        copy.append(title, hint);
        trigger.append(media, copy);

        const panel = document.createElement('div');
        panel.className = 'wallpaper-brand-panel';
        panel.id = 'wallpaper-brand-' + index;
        trigger.setAttribute('aria-controls', panel.id);
        const rows = document.createElement('ul');
        for (const item of matches) {
            const row = document.createElement('li');
            const link = document.createElement('a');
            const loaded = imported.get(item.url);
            const name = document.createElement('span');
            name.textContent = item.title;
            link.append(coverImage(loaded?.texture || brandTextures.get(brand), item.title, sampleTextures), name);
            if (loaded) {
                link.href = productsUrl(brand, loaded.id);
                link.setAttribute('aria-label', 'Смотреть все обои коллекции ' + item.title);
                const action = document.createElement('span');
                action.className = 'wallpaper-collection-link-action';
                action.textContent = 'Смотреть все →';
                name.append(action);
            } else {
                link.href = item.url;
                link.target = '_blank';
                link.rel = 'noopener';
                link.setAttribute('aria-label', `${item.title} — открыть витрину в новой вкладке`);
            }
            row.append(link);
            rows.append(row);
        }
        const all = document.createElement('a');
        all.className = 'wallpaper-brand-all';
        all.href = productsUrl(brand);
        all.textContent = 'Все обои бренда →';
        all.setAttribute('aria-label', `Показать все обои ${brand}`);
        panel.append(rows, all);
        card.append(trigger, panel);

        const state = {
            card,
            setOpen(expanded) {
                trigger.setAttribute('aria-expanded', String(expanded));
                panel.hidden = !expanded;
                card.classList.toggle('is-open', expanded);
            }
        };
        state.setOpen(false);
        trigger.addEventListener('click', () => showCard(openCard === state ? undefined : state));
        card.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && openCard !== state) showCard(state);
        });
        card.addEventListener('pointerleave', event => {
            if (event.pointerType === 'mouse' && openCard === state && !card.contains(document.activeElement)) showCard();
        });
        card.addEventListener('focusout', event => {
            if (openCard === state && !card.contains(event.relatedTarget)) showCard();
        });
        card.addEventListener('keydown', event => {
            if (event.key === 'Escape' && openCard === state) {
                trigger.focus();
                showCard();
            }
        });
        return card;
    }

    function renderCollections() {
        showCard();
        const query = searchField.value.trim().toLocaleLowerCase('ru');
        const sections = [];
        let total = 0;
        for (const [brand, collections] of groups) {
            const matches = collections.filter(item => `${brand} ${item.title}`.toLocaleLowerCase('ru').includes(query));
            if (!matches.length) continue;
            total += matches.length;
            sections.push(createBrandCard(brand, matches));
        }
        list.replaceChildren(...sections);
        count.textContent = total ? 'Коллекций: ' + total : 'Коллекции не найдены';
        count.classList.toggle('catalog-visually-hidden', Boolean(total));
    }

    document.addEventListener('click', event => {
        if (openCard && !openCard.card.contains(event.target)) showCard();
    });
    searchField.addEventListener('input', renderCollections);
    renderCollections();
}
