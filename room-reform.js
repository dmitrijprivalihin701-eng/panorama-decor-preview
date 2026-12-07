const params = new URLSearchParams(location.search);
const series = roomReformSeries.find(entry => entry.id === params.get('series'));
const sku = params.get('sku');

if (series && (sku === null || series.samples.includes(sku))) showSeries(series, sku);
else {
    const message = document.getElementById('series-missing');
    if (series) {
        message.firstChild.textContent = 'Образец не найден. ';
        const back = message.querySelector('a');
        back.href = roomReformLink(series);
        back.textContent = 'Вернуться к серии';
    }
    message.hidden = false;
}

function showSeries(entry, sample) {
    const title = sample ? 'Образец ' + sample : entry.title;
    document.title = title + ' — Panorama Decor';
    document.getElementById('series-title').textContent = title;
    const breadcrumb = document.getElementById('series-breadcrumb');
    breadcrumb.textContent = ' / ' + entry.title;
    if (sample) {
        const back = document.createElement('a');
        back.href = roomReformLink(entry) + '#samples-heading';
        back.textContent = entry.title;
        breadcrumb.replaceChildren(' / ', back, ' / ' + sample);
        const article = document.getElementById('series-sku');
        article.textContent = 'Артикул ' + sample;
        article.hidden = false;
    }

    const description = document.getElementById('series-description');
    renderShopDescription(description, sample
        ? `Образец фактуры из серии «${entry.title}».`
        : roomReformDescriptions[entry.id]);
    const updateMountingPanelPrice = renderSeriesInstallation();

    const cover = document.getElementById('series-cover');
    cover.src = sample ? roomReformSampleImage(sample) : roomReformImage(entry.cover);
    cover.alt = sample ? title + ' · ' + entry.title : entry.title + ' в интерьере';
    setupSeriesConfigurator(entry, sample, updateMountingPanelPrice);
    if (!sample && entry.samples.length) renderSeriesSamples(entry);
    setupSeriesTabs();
    document.getElementById('series').hidden = false;
}

function roomReformSampleImage(code) {
    return 'img/room-reform/samples/' + code.toLowerCase() + '.webp';
}

function renderSeriesSamples(entry) {
    const grid = document.getElementById('series-sample-cards');
    const template = document.getElementById('series-sample-card');
    for (const code of entry.samples) {
        const card = template.content.cloneNode(true);
        const href = roomReformLink(entry) + '&' + new URLSearchParams({sku: code});
        for (const link of card.querySelectorAll('a')) link.href = href;
        card.querySelector('.catalog-card-media').setAttribute('aria-label', 'Образец ' + code);
        card.querySelector('.catalog-card-more').setAttribute('aria-label', 'Подробнее об образце ' + code);
        card.querySelector('img').src = roomReformSampleImage(code);
        card.querySelector('h3').textContent = code;
        card.querySelector('dd').textContent = entry.title;
        card.querySelector('.catalog-card-price').textContent = roomReformPanelPrice(roomReformPriceOptions(entry.id, code));
        grid.append(card);
    }
    document.getElementById('series-samples-tab').hidden = false;
}

function setupSeriesConfigurator(entry, sample, updateMountingPanelPrice) {
    const form = document.getElementById('series-configurator');
    const thickness = form.elements.thickness;
    const weights = form.querySelectorAll('[data-panel-weight]');
    const cover = document.getElementById('series-cover');
    const status = document.getElementById('series-cart-status');
    let decor = sample || '';
    const hasDecorChoice = !sample && entry.samples.length > 0;
    const showDecorError = hasDecorChoice ? setupSeriesDecorPicker(entry.samples, code => {
        decor = code;
        updateSelection();
    }) : null;
    if (params.get('thickness') === '8') thickness.value = '8';
    let panel;

    function updateSelection() {
        const code = decor;
        const options = roomReformPriceOptions(entry.id, code);
        const {label, unit = 'м²', rows, from} = options[0];
        const [, unitPrice, panelPrice, discount10, discount20] = rows[thickness.value === '8' ? 1 : 0];
        const startingPrice = from || options.length > 1;
        const price = roomReformMoney(panelPrice, startingPrice);
        updateMountingPanelPrice(panelPrice, startingPrice);
        const formatUnit = amount => amount === null ? roomReformMoney(amount) :
            roomReformMoney(amount, startingPrice) + ' / ' + unit;
        const size = '1 220 × 3 000 мм';
        const finish = options.length > 1 ? 'По артикулу' : label;
        document.getElementById('series-price-amount').textContent = price;
        for (const [index, [weight]] of rows.entries()) {
            weights[index].textContent = weight + ' кг / панель';
        }
        renderSeriesFacts('series-variant-specs', [
            ['Размер панели', size],
            ...(finish ? [['Отделка', finish]] : []),
            ['РРЦ за ' + unit, formatUnit(unitPrice)]
        ]);
        document.getElementById('series-volume-300').textContent = formatUnit(discount10);
        document.getElementById('series-volume-600').textContent = formatUnit(discount20);

        const image = code ? roomReformSampleImage(code) : roomReformImage(entry.cover);
        if (cover.getAttribute('src') !== image) {
            cover.src = image;
            cover.alt = code ? 'Образец ' + code + ' · ' + entry.title : entry.title + ' в интерьере';
        }
        const variant = [thickness.value + ' мм', label].filter(Boolean).join(' · ');
        const query = new URLSearchParams({thickness: thickness.value});
        if (code) query.set('sku', code);
        panel = {
            href: roomReformLink(entry) + '&' + query,
            image,
            title: entry.title,
            sku: code,
            kind: 'Бамбуковые панели Room Reform',
            width: 122,
            height: 300,
            size,
            texture: variant,
            priceLabel: price + ' / панель'
        };
        const subject = ['Panorama Decor — Room Reform: ' + entry.title, code, variant].filter(Boolean).join(' · ');
        document.getElementById('series-request').href =
            'mailto:lili.mulahanova@yandex.ru?subject=' + encodeURIComponent(subject);
        status.hidden = true;
    }

    form.addEventListener('change', updateSelection);
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (showDecorError && !decor) {
            showDecorError();
            return;
        }
        putInShopCart(panel, status);
    });
    updateSelection();
}

function setupSeriesDecorPicker(codes, onSelect) {
    const field = document.getElementById('series-decor-field');
    const picker = field.querySelector('details');
    const summary = picker.querySelector('summary');
    const options = document.getElementById('series-decor-options');
    const thumbnail = document.getElementById('series-decor-thumbnail');
    const value = document.getElementById('series-decor-value');
    const error = document.getElementById('series-decor-error');
    let selected;
    for (const code of codes) {
        const option = document.createElement('button');
        option.type = 'button';
        option.setAttribute('aria-pressed', 'false');
        const photo = document.createElement('img');
        photo.src = roomReformSampleImage(code);
        photo.alt = '';
        photo.loading = 'lazy';
        option.append(photo, code);
        options.append(option);
        option.addEventListener('click', () => {
            selected?.setAttribute('aria-pressed', 'false');
            option.setAttribute('aria-pressed', 'true');
            selected = option;
            thumbnail.src = photo.getAttribute('src');
            thumbnail.hidden = false;
            value.textContent = code;
            error.hidden = true;
            picker.open = false;
            summary.focus();
            onSelect(code);
        });
    }
    picker.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !picker.open) return;
        event.preventDefault();
        picker.open = false;
        summary.focus();
    });
    document.addEventListener('click', event => {
        if (!field.contains(event.target)) picker.open = false;
    });
    field.hidden = false;
    return () => {
        error.hidden = false;
        picker.open = true;
        summary.focus();
    };
}

function renderSeriesFacts(id, entries) {
    const facts = document.getElementById(id);
    facts.replaceChildren();
    for (const [label, value] of entries) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        facts.append(row);
    }
}

function setupSeriesTabs() {
    const tabs = Array.from(document.querySelectorAll('.series-tabs [role="tab"]:not([hidden])'));
    const installation = document.getElementById('series-installation-tab');

    function selectTab(selected) {
        for (const tab of tabs) {
            const active = tab === selected;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
        }
    }

    function selectLinkedTab() {
        selectTab(location.hash === '#series-installation' ? installation : tabs[0]);
    }

    selectLinkedTab();
    window.addEventListener('hashchange', selectLinkedTab);
    for (const [index, tab] of tabs.entries()) {
        tab.addEventListener('click', () => selectTab(tab));
        tab.addEventListener('keydown', event => {
            const byKey = {
                ArrowLeft: (index + tabs.length - 1) % tabs.length,
                ArrowRight: (index + 1) % tabs.length,
                Home: 0,
                End: tabs.length - 1
            };
            const next = tabs[byKey[event.key]];
            if (!next) return;
            event.preventDefault();
            selectTab(next);
            next.focus({preventScroll: true});
        });
    }
}

function renderSeriesInstallation() {
    const table = document.getElementById('series-profile-codes');
    renderPanelProfileGallery(document.getElementById('series-profile-gallery'), true);
    for (const [title, code] of panelProfileExamples) {
        const row = table.insertRow();
        const type = document.createElement('th');
        type.scope = 'row';
        type.textContent = title;
        row.append(type);
        for (const thickness of [5, 8]) {
            const cell = row.insertCell();
            for (const color of ['BR', 'BL']) {
                const sku = document.createElement('span');
                sku.textContent = `${code}-${thickness}-${color}`;
                cell.append(sku);
            }
        }
    }

    const task = document.getElementById('rr-mounting-task');
    const include = document.getElementById('rr-mounting-add');
    const photo = document.getElementById('rr-mounting-photo');
    const name = document.getElementById('rr-mounting-name');
    const profilePrice = 1300;
    let panelPrice = 0;
    let startingPrice = false;
    document.getElementById('rr-mounting-rate').textContent = roomReformMoney(profilePrice) + ' / шт.';

    function updateTotals() {
        const accessories = include.checked ? profilePrice : 0;
        document.getElementById('rr-mounting-panel-price').textContent = roomReformMoney(panelPrice, startingPrice);
        document.getElementById('rr-mounting-profile-price').textContent = roomReformMoney(accessories);
        document.getElementById('rr-mounting-total').textContent = roomReformMoney(panelPrice + accessories, startingPrice);
    }

    function updateProfile() {
        const [title, code] = panelProfileExamples.find(([, code]) => code === task.value);
        name.textContent = title;
        photo.src = 'img/room-reform/profiles/' + code.toLowerCase() + '-installation.webp';
        photo.alt = title;
        include.checked = false;
        updateTotals();
    }
    task.addEventListener('change', updateProfile);
    include.addEventListener('change', updateTotals);
    updateProfile();
    return (price, from) => {
        panelPrice = price;
        startingPrice = from;
        updateTotals();
    };
}
