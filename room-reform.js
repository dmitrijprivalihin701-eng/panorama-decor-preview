const params = new URLSearchParams(location.search);
const series = roomReformSeries.find(entry => entry.id === params.get('series'));
const sku = params.get('sku');

if (series && sku === null) showPanelSeriesOverview(series, params);
else if (series && series.samples.includes(sku)) showSeries(series, sku);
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
    setShopProductConsultation(title);
    document.getElementById('series-title').textContent = title;
    productStock(document.getElementById('series-title'), catalogStockRecord({},'rr-'+sample));
    const about = document.createElement('section');
    about.className = 'product-description';
    renderShopDescription(about, roomReformSampleDescription(entry.id));
    document.getElementById('series-variant-specs').after(about);
    const breadcrumb = document.getElementById('series-breadcrumb');
    breadcrumb.textContent = ' / ' + entry.title;
    if (sample) {
        const back = document.createElement('a');
        back.href = roomReformLink(entry) + '&view=decors';
        back.textContent = entry.title;
        breadcrumb.replaceChildren(' / ', back, ' / ' + sample);
        const article = document.getElementById('series-sku');
        article.textContent = 'Артикул ' + sample;
        article.hidden = false;
    }

    const installation = document.getElementById('series-installation');
    const galleryProfiles = document.getElementById('series-profile-gallery');
    renderPanelProfileGallery(galleryProfiles, true);
    const oldLayout = params.get('mounting-layout');
    const useTaskLayout = !oldLayout || oldLayout === 'tasks' || params.has('mounting-style');
    addPanelMountingChoice(galleryProfiles, useTaskLayout ? params.get('mounting-style') || 'gallery' : null);
    if (!useTaskLayout) setupMountingLayoutPreview(installation, oldLayout);

    const cover = document.getElementById('series-cover');
    const gallery = document.getElementById('series-gallery');
    setupShopGallery(cover, gallery, document.getElementById('series-image-missing'),
        title, [roomReformSampleImage(sample)]);
    addPanelFavorite(cover, title, roomReformSampleImage(sample));
    document.querySelector('.series-details').insertAdjacentHTML('beforeend', addPanelDelivery('series-delivery'));
    const order = setupSeriesConfigurator(entry, sample);
    
    const profileOffers = panelProfileExamples.map(([, code]) => ({code, ...roomReformProfileOffer(code)}));
    addPanelProfileOrdering(galleryProfiles, order, 'room-reform', profileOffers);
    addPanelProfilePreview(document.getElementById('series-media-details'), 'series-installation');
    setupPanelDetailTabs(installation, document.getElementById('series-delivery'));
    document.getElementById('series').hidden = false;
}

function roomReformSampleImage(code) {
    return roomReformSampleImagePath(code);
}

function setupSeriesConfigurator(entry, sample) {
    const form = document.getElementById('series-configurator');
    const thickness = form.elements.thickness;
    const weights = form.querySelectorAll('[data-panel-weight]');
    const status = document.getElementById('series-cart-status');
    if (params.get('thickness') === '8') thickness.value = '8';
    let panel;
    const request = document.getElementById('series-request');
    const orderContainer = document.getElementById('series-order-tools');
    const order = setupPanelOrder(orderContainer, 'series-installation', details => {
        request.href = shopConsultationLink({
            product: panel.title, details: [panel.sku, panel.texture, ...details].filter(Boolean).join('\r\n'), source: panel.href
        });
    });
    setupPanelOrderAction(orderContainer, form.querySelector('button[type="submit"]'));

    function updateSelection() {
        const code = sample;
        const options = roomReformPriceOptions(entry.id, code);
        const {label, unit = 'м²', rows, from} = options[0];
        const [, unitPrice, panelPrice, discount10, discount20] = rows[thickness.value === '8' ? 1 : 0];
        const startingPrice = from || options.length > 1;
        const price = roomReformMoney(panelPrice, startingPrice);
        const formatUnit = amount => amount === null ? roomReformMoney(amount) :
            roomReformMoney(amount, startingPrice) + ' / ' + unit;
        const size = '1 220 × 3 000 мм';
        const finish = options.length > 1 ? 'По артикулу' : label;
        document.getElementById('series-price-amount').textContent = price;
        document.getElementById('series-area-rate').textContent = formatUnit(unitPrice);
        for (const [index, [weight]] of rows.entries()) {
            weights[index].textContent = weight + ' кг / панель';
        }
        renderSeriesFacts('series-variant-specs', [
            ['Коллекция', entry.title],
            ['Размер панели', size],
            ['Площадь листа', '3,66 м²'],
            ['Толщина на выбор', '5 мм / 8 мм'],
            ...(finish ? [['Отделка', finish]] : []),
            ['РРЦ за ' + unit, formatUnit(unitPrice)]
        ]);
        document.getElementById('series-volume-300').textContent = formatUnit(discount10);
        document.getElementById('series-volume-600').textContent = formatUnit(discount20);

        const image = code ? roomReformSampleImage(code) : roomReformImage(entry.cover);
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
            priceLabel: price + ' / панель',
            unitAmount: panelPrice,
            priceFrom: startingPrice
        };
        order.update({reform:true, width: panel.width, height: panel.height, price: panelPrice, from: startingPrice, image});
        const fixed = shopCanOrder(panel);
        const button = form.querySelector('button[type="submit"]');
        button.textContent = fixed ? 'В корзину' : 'Узнать стоимость';
        status.hidden = true;
    }

    for (const input of thickness) input.addEventListener('change', updateSelection);
    form.addEventListener('submit', event => {
        event.preventDefault();
        const accessories=order.profileCartItems();
        if (!shopCanOrder(panel) || accessories.some(a=>!shopCanOrder(a))) {
            shopRequestPrice({...panel,brand:'Room Reform',collection:entry.title},['Количество: '+order.count(),order.serviceLabel(),...accessories.map(a=>[a.title,a.sku,a.quantity].filter(Boolean).join(' · '))].filter(Boolean).join('\n'));return;
        }
        putInShopCart({...panel, options: order.serviceLabel() || undefined}, status, order.count(), accessories);
    });
    updateSelection();
    return order;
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

function setupMountingLayoutPreview(installation, layout) {
    const layouts = ['photos', 'list', 'technical', 'stepwise'];
    if (!layouts.includes(layout)) return;
    installation.dataset.mountingLayout = layout;
    const select = installation.querySelector('.panel-mounting-choice select');

    if (layout === 'stepwise') {
        const instruction = document.createElement('p');
        instruction.className = 'mounting-step-note';
        instruction.textContent = 'Затем выберите профиль, укажите количество и добавьте к заказу.';
        select.closest('label').after(instruction);
        select.closest('label').firstChild.textContent = 'Сначала выберите место монтажа';
        select.value = 'CC CO';
        select.dispatchEvent(new Event('change'));
    }
}

