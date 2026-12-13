function configureWallpaperCollections(showCollections) {
    const navigation = document.getElementById('wallpaper-navigation');
    navigation.hidden = false;
    navigation.querySelectorAll('a')[showCollections ? 1 : 0].setAttribute('aria-current', 'page');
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
        ['Bernardo Bartalucci', 'bernardo-bartalucci'],
        ['Alessandro Allori', 'alessandro-allori'],
        ['Andrea Rossi', 'andrea-rossi'],
        ['Bruno Zoff', 'bruno-zoff'],
        ['Grandeco', 'grandeco'],
        ['A.S. Creation', 'as-creation'],
        ['Erismann', 'erismann'],
        ['Rasch', 'rasch']
    ].map(([brand, file]) => [brand, `img/collection-covers/${file}.webp`]));
    covers.set('Marburg', 'https://raw.githubusercontent.com/dmitrijprivalihin701-eng/panorama-decor-preview/6256da8f2f4f23ef89f0808659cab775dd2fcf1f/img/wallpaper/marburg/surgaz/interiors/47223-1.jpg');
    const fallbackCovers = [
        'int_chinoiserie.jpg', 'int_pink_bedroom.jpg', 'int_blue_hall.jpg',
        'int_flowers.jpg', 'int_blue_wall.jpg', 'int_pink_living.jpg',
        'bedroom.jpg', 'living.jpg', 'damask.jpg'
    ];
    for (const {url, id, brand, count, cover} of catalogData.collections) {
        imported.set(url, {id, count});
        if (cover && !covers.has(brand)) covers.set(brand, cover);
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

    function createBrandCard(brand, matches) {
        const index = brands.indexOf(brand);
        const card = document.createElement('article');
        card.className = 'wallpaper-brand-card';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'catalog-brand-card wallpaper-brand-trigger';
        const media = document.createElement('span');
        media.className = 'catalog-brand-image';
        const image = document.createElement('img');
        const fallback = brand === 'Marburg' ? covers.get(brand) : 'img/' + fallbackCovers[index % fallbackCovers.length];
        if (brand !== 'Marburg') media.style.backgroundImage = `url("${fallback}")`;
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        if (brand !== 'Marburg') image.addEventListener('error', () => { image.src = fallback; }, {once: true});
        image.src = covers.get(brand) || fallback;
        media.append(image);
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
            link.textContent = item.title;
            const loaded = imported.get(item.url);
            if (loaded) {
                link.href = productsUrl(brand, loaded.id);
                link.setAttribute('aria-label', 'Смотреть все обои коллекции ' + item.title);
                const action = document.createElement('span');
                action.className = 'wallpaper-collection-link-action';
                action.textContent = 'Смотреть все →';
                link.append(action);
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
