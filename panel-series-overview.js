const panelOverviewLayouts = ['split', 'wide', 'reverse', 'centered', 'editorial'];

function showPanelSeriesOverview(entry, params) {
    document.title = entry.title + ' — Panorama Decor';
    document.getElementById('series-breadcrumb').textContent = ' / ' + entry.title;
    const overview = document.getElementById('series-overview');
    if (entry.id === 'author') {
        renderAuthorPanel(overview, entry, params);
    } else if (params.get('view') === 'decors' || location.hash === '#samples-heading' || location.hash === '#series-samples') {
        renderPanelDecors(overview, entry);
    } else {
        renderPanelCollection(overview, entry, params);
    }
    overview.hidden = false;
}

function preparePanelOverview(container, entry, params, author = false) {
    const index = Math.max(0, panelOverviewLayouts.indexOf(params.get('layout')));
    container.className = 'panel-series-overview';
    container.dataset.layout = panelOverviewLayouts[index];
    container.innerHTML = `
      <div class="panel-overview-picture"><img alt=""></div>
      <div class="panel-overview-copy">
        <p class="panel-overview-brand">ROOM REFORM</p>
        <h1></h1>
        <div class="product-description"></div>
        <div class="panel-overview-actions"></div>
      </div>`;
    const image = container.querySelector('img');
    image.src = author ? 'img/room-reform/author-concept-' + (index + 1) + '.png' : roomReformImage(entry.cover);
    image.alt = author ? 'Визуализация авторских бамбуковых панелей в интерьере' : 'Коллекция «' + entry.title + '» в презентации Room Reform';
    container.querySelector('h1').textContent = entry.title;
    renderShopDescription(container.querySelector('.product-description'), roomReformDescriptions[entry.id]);
    return container.querySelector('.panel-overview-actions');
}

function renderPanelCollection(container, entry, params) {
    const actions = preparePanelOverview(container, entry, params);
    if (entry.samples.length) {
        const link = document.createElement('a');
        link.className = 'shop-button shop-button-primary';
        link.textContent = 'Посмотреть все артикулы';
        link.href = roomReformLink(entry) + '&view=decors';
        actions.append(link);
    }
    const consult = document.createElement('button');
    consult.type = 'button';
    consult.textContent = 'Заказать консультацию';
    consult.className = 'shop-button' + (entry.samples.length ? '' : ' shop-button-primary');
    consult.setAttribute('aria-haspopup', 'dialog');
    actions.append(consult);
    setupPanelEnquiry(actions, consult, 'Консультация по коллекции', 'Panorama Decor — консультация по коллекции «' + entry.title + '»');

    const options = roomReformPriceOptions(entry.id);
    const unit = options[0].unit || 'м²';
    const discount = document.createElement('section');
    discount.className = 'panel-author-discounts panel-collection-discount';
    discount.innerHTML = `
      <h2>Скидки по объёму</h2>
      <dl><div><dt>−10% от 300 м²</dt><dd></dd></div><div><dt>−20% от 600 м²</dt><dd></dd></div></dl>
      <p>Точная цена зависит от декора и толщины панели.</p>`;
    discount.querySelectorAll('dd').forEach((value, index) => {
        const prices = options.flatMap(option => option.rows.map(row => row[index + 3])).filter(price => price !== null);
        value.textContent = prices.length ? roomReformMoney(Math.min(...prices), true) + ' / ' + unit : 'По запросу';
    });
    actions.append(discount);
}

function renderPanelDecors(container, entry) {
    container.className = 'panel-decor-list';
    container.innerHTML = `
      <h1 id="samples-heading"></h1>
      <label class="panel-decor-search">Поиск по артикулу<input type="search" placeholder="Например, P-IS0901"></label>
      <p data-decor-empty hidden>Артикул не найден.</p>
      <div class="cards"></div>
      <aside class="panel-designer-cta">
        <div><h2>Подбор с дизайнером</h2><p>Поможем подобрать оттенок и фактуру панелей под ваш интерьер.</p></div>
        <a class="shop-button shop-button-primary" href="index-minimal.html#services">Подобрать дизайн</a>
      </aside>`;
    container.querySelector('h1').textContent = 'Артикулы коллекции «' + entry.title + '»';
    const grid = container.querySelector('.cards');
    const template = document.getElementById('series-sample-card');
    for (const code of entry.samples) {
        const card = template.content.cloneNode(true);
        const href = roomReformLink(entry) + '&' + new URLSearchParams({sku: code});
        for (const link of card.querySelectorAll('a')) link.href = href;
        card.querySelector('.catalog-card-media').setAttribute('aria-label', 'Образец ' + code);
        const image=card.querySelector('img');
        image.src = roomReformSampleImagePath(code, true);
        image.addEventListener('error', () => { image.src=roomReformSampleImagePath(code); }, {once:true});
        shopPromoBadge(card.querySelector('.catalog-card-media'));
        const details=card.querySelector('.catalog-card-more');
        shopAttachQuickCart(details,card.querySelector('.catalog-card-actions'),roomReformQuickOptions(entry,code),{title:'Панель '+code,panels:true,disabled:catalogStockBlocksOrder(catalogStockRecord({},'rr-'+code))});
        card.querySelector('h3').textContent = code;
        card.querySelector('dd').textContent = entry.title;
        card.querySelector('.catalog-card-price').textContent = roomReformPanelPrice(roomReformPriceOptions(entry.id, code));
        card.querySelector('article').dataset.sku = code.toLowerCase();
        grid.append(card);
    }
    const search = container.querySelector('input');
    const empty = container.querySelector('[data-decor-empty]');
    search.addEventListener('input', () => {
        const query = search.value.trim().toLowerCase();
        let results = 0;
        for (const card of grid.children) {
            card.hidden = !card.dataset.sku.includes(query);
            if (!card.hidden) results++;
        }
        empty.hidden = results > 0;
    });
}

function renderAuthorPanel(container, entry, params) {
    const actions = preparePanelOverview(container, entry, params, true);
    addAuthorGallery(container.querySelector('.panel-overview-picture'), panelOverviewLayouts.indexOf(container.dataset.layout));
    const pricing = roomReformPriceOptions(entry.id)[0];
    actions.innerHTML = `
      <p class="panel-author-size"><strong>Размер панели</strong> 1 220 × 3 000 мм</p>
      <fieldset class="panel-author-thickness">
        <legend>Толщина</legend>
        <div class="rr-option-buttons">
          <label><input type="radio" name="author-thickness" value="5" checked><span class="rr-option-tile"><strong>5 мм</strong><small>${pricing.rows[0][0]} кг / панель</small></span></label>
          <label><input type="radio" name="author-thickness" value="8"><span class="rr-option-tile"><strong>8 мм</strong><small>${pricing.rows[1][0]} кг / панель</small></span></label>
        </div>
      </fieldset>
      <div class="panel-author-discounts">
        <h2>Скидки по объёму</h2>
        <dl><div><dt>−10% от 300 м²</dt><dd data-author-300></dd></div><div><dt>−20% от 600 м²</dt><dd data-author-600></dd></div></dl>
      </div>
      <button type="button" class="shop-button shop-button-primary" data-author-open aria-haspopup="dialog">Заказать индивидуальную панель</button>
      `;
    const inputs = actions.querySelectorAll('[name="author-thickness"]');
    const thickness = () => actions.querySelector('[name="author-thickness"]:checked').value;
    function updateDiscounts() {
        const [, , , rate300, rate600] = pricing.rows[thickness() === '8' ? 1 : 0];
        actions.querySelector('[data-author-300]').textContent = roomReformMoney(rate300, true) + ' / ' + pricing.unit;
        actions.querySelector('[data-author-600]').textContent = roomReformMoney(rate600, true) + ' / ' + pricing.unit;
    }
    for (const input of inputs) input.addEventListener('change', updateDiscounts);
    updateDiscounts();
    setupPanelEnquiry(actions, actions.querySelector('[data-author-open]'),
        'Заявка на индивидуальную панель', 'Panorama Decor — индивидуальная панель',
        () => ['Размер панели: 1 220 × 3 000 мм', 'Толщина: ' + thickness() + ' мм']);
}

function addAuthorGallery(picture, selected) {
    const photo = picture.querySelector('img');
    const gallery = document.createElement('div');
    gallery.className = 'panel-author-gallery';
    gallery.setAttribute('role', 'group');
    gallery.setAttribute('aria-label', 'Авторские панели в интерьерах');
    const designs = ['Горная панорама', 'Бамбуковая роща', 'Минеральные слои', 'Ботаника', 'Геометрия'];
    designs.forEach((name, index) => {
        const button = document.createElement('button');
        const image = document.createElement('img');
        button.type = 'button';
        button.setAttribute('aria-label', name);
        button.setAttribute('aria-pressed', String(index === selected));
        image.src = 'img/room-reform/author-concept-' + (index + 1) + '.png';
        image.alt = '';
        image.loading = 'lazy';
        button.append(image);
        button.addEventListener('click', () => {
            gallery.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
            button.setAttribute('aria-pressed', 'true');
            photo.src = image.src;
            photo.alt = name + ' — авторские панели в интерьере';
        });
        gallery.append(button);
    });
    picture.append(gallery);
}

function setupPanelEnquiry(container, trigger, title, subject, getDetails = () => []) {
    const dialog = document.createElement('dialog');
    dialog.className = 'panel-wall-calculator panel-author-dialog';
    dialog.setAttribute('aria-labelledby', 'panel-enquiry-title');
    dialog.innerHTML = `
      <div class="panel-wall-heading"><h2 id="panel-enquiry-title"></h2><button type="button" aria-label="Закрыть">×</button></div>
      <form>
        <label>Имя<input name="name" autocomplete="name" required></label>
        <label>Телефон или электронная почта<input name="contact" required></label>
        <label>Размеры стены, пожелания или ссылка на эскиз<textarea name="brief" rows="4"></textarea></label>
        <p>Откроется черновик письма с данными заявки.</p>
        <button type="submit" class="shop-button shop-button-primary">Открыть письмо</button>
      </form>`;
    dialog.querySelector('h2').textContent = title;
    const form = dialog.querySelector('form');
    container.append(dialog);
    trigger.addEventListener('click', () => {
        dialog.showModal();
        form.elements.name.focus();
    });
    dialog.querySelector('.panel-wall-heading button').addEventListener('click', () => dialog.close());
    form.addEventListener('submit', event => {
        event.preventDefault();
        const fields = new FormData(form);
        const body = [
            'Имя: ' + fields.get('name'),
            'Контакт: ' + fields.get('contact'),
            ...getDetails(),
            'Проект: ' + fields.get('brief')
        ].join('\r\n');
        location.href = 'mailto:lili.mulahanova@yandex.ru?subject=' +
            encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
}

