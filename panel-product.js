const panelNumber = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});

function panelMoney(amount, from = false) {
    return (from ? 'от ' : '') + panelNumber.format(amount) + ' ₽';
}

function setupPanelOrder(container, installationId, refreshRequest) {
    container.classList.add('panel-order');
    container.innerHTML = `
      <div class="panel-quantity-row">
        <div>
          <label for="order-panel-quantity">Количество панелей</label>
          <div class="panel-quantity-stepper">
            <button type="button" aria-label="Уменьшить количество">−</button>
            <input id="order-panel-quantity" type="number" inputmode="numeric" min="1" max="9999" step="1" value="1">
            <button type="button" aria-label="Увеличить количество">+</button>
          </div>
        </div>
        <div class="panel-order-area">Площадь материала<strong data-panel-area>—</strong></div>
      </div>
      <button type="button" class="panel-wall-trigger" data-open-wall aria-haspopup="dialog">
        <span class="panel-calculator-icon" aria-hidden="true"></span>
        Рассчитать по размерам стены <span aria-hidden="true">›</span>
      </button>
      <dialog class="panel-wall-calculator" aria-labelledby="panel-wall-title">
        <div class="panel-wall-heading">
          <h2 id="panel-wall-title">Рассчитать по размерам стены</h2>
          <button type="button" data-close-wall aria-label="Закрыть">×</button>
        </div>
        <div class="panel-wall-sketch" aria-hidden="true">
          <span data-sketch-width>Ширина стены</span>
          <div class="panel-wall-drawing"></div>
          <span data-sketch-height>Высота стены</span>
        </div>
        <div class="panel-wall-fields">
          <label>Ширина стены, см<input type="number" min="0.1" step="any" inputmode="decimal" data-wall-width></label>
          <label>Высота стены, см<input type="number" min="0.1" step="any" inputmode="decimal" data-wall-height></label>
        </div>
        <label class="panel-insets-toggle"><input type="checkbox" data-use-insets> С отступами</label>
        <div class="panel-wall-fields" data-inset-fields hidden>
          <label>Слева и справа, см<input type="number" min="0" step="any" value="0" data-inset-side></label>
          <label>Сверху и снизу, см<input type="number" min="0" step="any" value="0" data-inset-edge></label>
        </div>
        <output class="panel-wall-usable" data-wall-usable hidden></output>
        <p>Отступ указывается для каждой стороны. Расчёт для вертикальной укладки, без запаса на подрезку.</p>
        <p data-wall-result aria-live="polite"></p>
        <button type="button" class="shop-button shop-button-primary" data-apply-wall>Применить количество</button>
      </dialog>
      <div class="product-desktop-actions" hidden></div>
      <details class="panel-accessories">
        <summary><span>Профили и комплектующие<small>Подобрать самостоятельно или со специалистом</small></span></summary>
        <div><a href="#${installationId}">Перейти к подбору профилей</a></div>
      </details>
      <div class="panel-order-services">
        <label><input type="checkbox" value="Монтаж"> Добавить монтаж</label>
        <label><input type="checkbox" value="Доставка"> Добавить доставку</label>
      </div>
      <div class="panel-order-total" aria-live="polite">
        <dl>
          <div><dt data-panel-quantity-line>Панели</dt><dd data-panel-subtotal></dd></div>
          <div data-profile-line hidden><dt>Профили</dt><dd data-order-profiles></dd></div>
          <div><dt>Монтаж</dt><dd data-order-mounting></dd></div>
          <div><dt>Доставка</dt><dd data-order-delivery></dd></div>
        </dl>
        <span>Предварительная стоимость</span>
        <strong data-panel-total></strong>
        <small>Точный расчёт будет выслан после согласования с менеджером.</small>
      </div>`;
    const quantity = container.querySelector('#order-panel-quantity');
    const [less, more] = container.querySelectorAll('.panel-quantity-stepper button');
    const wallDialog = container.querySelector('.panel-wall-calculator');
    const wallTrigger = container.querySelector('[data-open-wall]');
    const wallWidth = container.querySelector('[data-wall-width]');
    const wallHeight = container.querySelector('[data-wall-height]');
    const wallResult = container.querySelector('[data-wall-result]');
    const apply = container.querySelector('[data-apply-wall]');
    let wallQuantity;
    const area = container.querySelector('[data-panel-area]');
    const subtotal = container.querySelector('[data-panel-subtotal]');
    const total = container.querySelector('[data-panel-total]');
    const profiles = new Map();
    const insets = container.querySelector('[data-use-insets]');
    const insetFields = container.querySelector('[data-inset-fields]');
    const [side, edge] = insetFields.querySelectorAll('input');
    const drawing = container.querySelector('.panel-wall-drawing');
    const usable = container.querySelector('[data-wall-usable]');
    function previewInsets() {
        insetFields.hidden = !insets.checked;
        const horizontal = insets.checked ? (100 * side.valueAsNumber / wallWidth.valueAsNumber || 0) : 0;
        const vertical = insets.checked ? (100 * edge.valueAsNumber / wallHeight.valueAsNumber || 0) : 0;
        drawing.style.setProperty('--inset-x', Math.min(49, Math.max(0, horizontal)) + '%');
        drawing.style.setProperty('--inset-y', Math.min(49, Math.max(0, vertical)) + '%');
        const width = wallWidth.valueAsNumber - 2 * side.valueAsNumber;
        const height = wallHeight.valueAsNumber - 2 * edge.valueAsNumber;
        usable.hidden = !insets.checked || !(width > 0 && height > 0);
        if (!usable.hidden) usable.textContent = 'Размер с отступами: ' +
            panelNumber.format(width) + ' × ' + panelNumber.format(height) + ' см';
    }
    for (const field of [insets, side, edge, wallWidth, wallHeight]) field.addEventListener('input', previewInsets);
    const totalLabel = container.querySelector('[data-panel-quantity-line]');
    const services = Array.from(container.querySelectorAll('.panel-order-services input'));
    const serviceOutputs = [container.querySelector('[data-order-mounting]'), container.querySelector('[data-order-delivery]')];
    let variant;

    function count() {
        return Math.max(1, Math.min(9999, Math.floor(quantity.valueAsNumber || 1)));
    }

    function requestDetails() {
        const selected = serviceLabel();
        return ['Количество панелей: ' + count(), profiles.size && 'Профили: ' + profileLabel(), selected && 'Нужен расчёт: ' + selected].filter(Boolean);
    }

    function serviceLabel() {
        return services.filter(input => input.checked).map(input => input.value).join(', ');
    }

    function profileLabel() {
        return Array.from(profiles.values(), profile =>
            profile.title + ' × ' + profile.quantity + ' шт. ' +
            (profile.unitAmount ? '(' + panelMoney(profile.unitAmount * profile.quantity) + ')' : '(цена по запросу)')).join(', ');
    }

    function render() {
        if (!variant) return;
        const panels = count();
        less.disabled = panels === 1;
        more.disabled = panels === 9999;
        area.textContent = variant.width && variant.height
            ? panelNumber.format(variant.width * variant.height * panels / 10000) + ' м²' : '—';
        const discount = variant.reform ? volumeDiscount(reformArea(readShopCart()) + panels * 366 / 100) : 0;
        const unit = variant.price === null ? null : Math.round(variant.price * (100 - discount)) / 100;
        const price = unit === null ? 'По запросу' : panelMoney(unit * panels, variant.from);
        const profileItems = [...profiles.values()];
        const profileTotal = profileItems.reduce((sum, profile) => sum + (profile.unitAmount || 0) * profile.quantity, 0);
        const missingProfilePrice = profileItems.some(profile => !profile.unitAmount);
        const knownTotal = unit * panels + profileTotal;
        const estimate = knownTotal > 0
            ? panelMoney(knownTotal, variant.from || variant.price === null || missingProfilePrice)
            : price;
        totalLabel.textContent = 'Панели (' + panels + ' шт.)' + (discount ? ' −' + discount + '% по объёму заказа' : '');
        subtotal.textContent = price;
        total.textContent = estimate;
        serviceOutputs[0].textContent = services[0].checked ? 'Добавлен · по запросу' : 'Не выбран';
        serviceOutputs[1].textContent = services[1].checked ? 'Добавлена · по запросу' : 'Не выбрана';
        container.querySelector('[data-profile-line]').hidden = profiles.size === 0;
        container.querySelector('[data-order-profiles]').textContent = profiles.size ? profileLabel() : '';

        refreshRequest(requestDetails());
        container.dispatchEvent(new CustomEvent('panel:quantity', {detail: {
            summary: panels + ' шт. · ' + estimate, canCalculate: !wallTrigger.hidden
        }}));
    }

    window.addEventListener('pageshow', render);
    window.addEventListener('storage', render);
    quantity.addEventListener('input', render);
    quantity.addEventListener('change', () => { quantity.value = count(); });
    less.addEventListener('click', () => {
        quantity.value = count() - 1;
        render();
    });
    more.addEventListener('click', () => {
        quantity.value = count() + 1;
        render();
    });
    container.querySelector('.panel-order-services').addEventListener('change', render);
    wallTrigger.addEventListener('click', () => {
        updateWallResult();
        wallDialog.showModal();
        wallWidth.focus();
    });
    container.querySelector('[data-close-wall]').addEventListener('click', () => wallDialog.close());
    for (const [field, label, defaultText] of [
        [wallWidth, '[data-sketch-width]', 'Ширина стены'],
        [wallHeight, '[data-sketch-height]', 'Высота стены']
    ]) {
        const dimension = container.querySelector(label);
        field.addEventListener('input', () => {
            dimension.textContent = field.valueAsNumber > 0 ? panelNumber.format(field.valueAsNumber) + ' см' : defaultText;
        });
        field.addEventListener('keydown', event => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            applyWall();
        });
    }
    for (const field of [wallWidth, wallHeight, insets, side, edge]) {
        field.addEventListener('input', updateWallResult);
    }
    apply.addEventListener('click', applyWall);

    function updateWallResult() {
        wallQuantity = null;
        apply.disabled = true;
        if (!variant?.width || !variant.height) return;
        if (!(wallWidth.valueAsNumber > 0 && wallHeight.valueAsNumber > 0)) {
            wallResult.textContent = 'Введите ширину и высоту стены.';
            return;
        }
        const offsetX = insets.checked ? side.valueAsNumber : 0;
        const offsetY = insets.checked ? edge.valueAsNumber : 0;
        const width = wallWidth.valueAsNumber - 2 * offsetX;
        const height = wallHeight.valueAsNumber - 2 * offsetY;
        if (!(offsetX >= 0 && offsetY >= 0 && width > 0 && height > 0)) {
            wallResult.textContent = 'Уменьшите отступы: рабочая ширина и высота должны быть больше нуля.';
            return;
        }
        const needed = Math.ceil(width / variant.width) * Math.ceil(height / variant.height);
        if (!Number.isSafeInteger(needed) || needed > 9999) {
            wallResult.textContent = 'Для такого объёма запросите расчёт специалиста.';
            return;
        }
        wallQuantity = needed;
        wallResult.textContent = 'Для этой стены: ' + panelNumber.format(needed) + ' шт.';
        apply.disabled = false;
    }

    function applyWall() {
        updateWallResult();
        if (wallQuantity === null) return;
        quantity.value = wallQuantity;
        render();
        wallDialog.close();
        const applied = new CustomEvent('panel:wall-applied', {cancelable: true});
        if (container.dispatchEvent(applied)) quantity.focus();
    }
    container.querySelector('.panel-accessories').hidden = !installationId;
    container.hidden = false;
    return {
        count,
        profileCartItems: () => [...profiles.values()],
        serviceLabel,
        setProfile(profile) {
            if (profile.quantity > 0) profiles.set(profile.accessoryId, profile);
            else profiles.delete(profile.accessoryId);
            render();
        },
        update(selected) {
            variant = selected;
            if (selected.image) drawing.style.setProperty('--wall-texture', 'url("' + new URL(selected.image, location.href).href + '")');
            wallTrigger.hidden = !variant.width || !variant.height;
            updateWallResult();
            render();
        }
    };
}

function setupPanelOrderAction(container, submit) {
    if (!container || !submit || submit.hidden) return;
    const trigger = container.querySelector('[data-open-wall]');
    if (!trigger) return;
    const quantity = container.querySelector('#order-panel-quantity');
    const form = submit.closest('#series-configurator');
    const actions = submit.closest('.shop-product-actions');
    const status = (form || submit.closest('.fresco-copy')).querySelector('.shop-status[role="status"]');
    moveShopActionsOnDesktop(container.querySelector('.product-desktop-actions'), actions, status);
    const action = setupMobileProductAction({target: () => trigger.hidden ? quantity : trigger, submit, label: 'Рассчитать по стене',
        mount: form?.querySelector('.panel-price-copy')});
    const updateSummary = () => action.update(quantity.value + ' шт. · ' + container.querySelector('[data-panel-total]').textContent);
    container.addEventListener('panel:quantity', ({detail}) => {
        action.setLabel(detail.canCalculate ? 'Рассчитать по стене' : 'Выбрать количество');
        action.update(detail.summary);
    });
    const completeQuantity = () => {
        action.complete();
        updateSummary();
    };
    quantity.addEventListener('change', completeQuantity);
    for (const step of container.querySelectorAll('.panel-quantity-stepper button')) {
        step.addEventListener('click', completeQuantity);
    }
    container.addEventListener('panel:wall-applied', event => {
        if (action.complete(true)) event.preventDefault();
        updateSummary();
    });
}

function addPanelFavorite(image, title, thumbnail) {
    const favorite = document.createElement('button');
    favorite.className = 'panel-favorite';
    favorite.type = 'button';
    image.parentElement.append(favorite);
    setupProductFavorite(favorite, shopProductHref(), title, thumbnail);
}

function addPanelProfilePreview(container, installationId) {
    const section = document.createElement('section');
    section.className = 'panel-joints';
    const title = document.createElement('h2');
    title.textContent = 'Как соединяются панели';
    const grid = document.createElement('div');
    for (const [label, code, purpose] of [
        ['Соединительный профиль', 'CC', 'Стык двух панелей'],
        ['Угловой профиль', 'IC', 'Оформление углов'],
        ['Завершающий профиль', 'ET', 'Отделка открытого края']
    ]) {
        const link = document.createElement('a');
        link.href = '#' + installationId;
        link.dataset.mountingProfile = code;
        const photo = document.createElement('img');
        photo.src = 'img/room-reform/profiles/' + code.toLowerCase() + '-task.webp';
        photo.alt = '';
        photo.loading = 'lazy';
        const caption = document.createElement('span');
        const name = document.createElement('strong');
        name.textContent = label;
        const description = document.createElement('small');
        description.textContent = purpose;
        caption.append(name, description);
        link.append(photo, caption);
        grid.append(link);
    }
    section.append(title, grid);
    container.prepend(section);
}

function addPanelGalleryArrows(image, gallery) {
    if (gallery.children.length < 2) return;
    for (const [offset, label, icon] of [[-1, 'Предыдущее фото', '‹'], [1, 'Следующее фото', '›']]) {
        const arrow = document.createElement('button');
        arrow.type = 'button';
        arrow.className = 'panel-gallery-arrow';
        arrow.dataset.direction = offset < 0 ? 'prev' : 'next';
        arrow.setAttribute('aria-label', label);
        arrow.textContent = icon;
        arrow.addEventListener('click', () => stepShopGallery(gallery, offset));
        image.parentElement.append(arrow);
    }
}

function addPanelMountingChoice(gallery, style) {
    const label = document.createElement('label');
    label.className = 'panel-mounting-choice';
    label.textContent = 'Место монтажа';
    const select = document.createElement('select');
    select.append(new Option('Все профили', ''));
    const tasks = [
        ['Стык двух панелей', 'CC CO', 'cc', 'Соединить соседние панели'],
        ['Угол', 'CEC OEC IC', 'ic', 'Оформить внутренний или наружный угол'],
        ['Край панели', 'ET SL', 'et', 'Закрыть открытый торец'],
        ['Стык стены и пола', 'LS S'],
        ['Стык с подсветкой', 'CL']
    ];
    for (const [title, codes] of tasks) select.append(new Option(title, codes));
    label.append(select);
    gallery.before(label);
    const installation = gallery.closest('.panel-installation');
    const intro = document.createElement('div');
    intro.className = 'panel-mounting-intro';
    intro.innerHTML = `
      <p>Монтаж — это установка панелей на подготовленную стену. Он включает разметку и раскладку, подрезку по размеру, крепление панелей и оформление стыков. Профили закрывают открытые срезы и помогают аккуратно соединить панели.</p>
      <dl>
        <div><dt>Соединительный профиль</dt><dd>Соединяет две панели на одной плоскости.</dd></div>
        <div><dt>Угловой профиль</dt><dd>Оформляет внутренний или наружный угол. Для каждого используют свой профиль.</dd></div>
        <div><dt>Завершающий профиль</dt><dd>Закрывает торец там, где заканчивается облицовка.</dd></div>
      </dl>`;
    installation.querySelector('h2').after(intro);
    select.addEventListener('change', () => {
        const codes = select.value.split(' ');
        for (const example of gallery.children) example.hidden = Boolean(select.value) && !codes.includes(example.dataset.profileCode);
    });
    if (style) renderPanelTaskChoices(gallery, select, tasks, style);
}

const panelMountingStyles = [
    ['gallery', 'Галерея стыков'],
    ['cover', 'Фото с подписью'],
    ['sidebar', 'Меню с образцами'],
    ['dark', 'Тёмная витрина'],
    ['feature', 'Асимметричная сетка']
];

function renderPanelTaskChoices(gallery, select, tasks, style) {
    const validStyle = panelMountingStyles.some(([key]) => key === style);
    const layout = document.createElement('div');
    layout.className = 'panel-task-layout';
    layout.dataset.mountingStyle = validStyle ? style : 'gallery';

    const chooser = document.createElement('section');
    chooser.className = 'panel-task-chooser';
    const heading = document.createElement('h3');
    heading.textContent = 'Что нужно оформить?';
    const choices = document.createElement('div');
    choices.className = 'panel-task-choices';
    for (const [title, codes, code, purpose] of tasks.slice(0, 3)) {
        const button = document.createElement('button');
        const image = document.createElement('img');
        const caption = document.createElement('span');
        const name = document.createElement('strong');
        const description = document.createElement('small');
        button.type = 'button';
        button.dataset.task = codes;
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-label', title);
        image.src = 'img/room-reform/profiles/' + code + '-task.webp';
        image.alt = '';
        image.loading = 'lazy';
        name.textContent = title;
        description.textContent = purpose;
        caption.append(name, description);
        button.append(image, caption);
        button.addEventListener('click', () => {
            select.value = select.value === codes ? '' : codes;
            select.dispatchEvent(new Event('change'));
        });
        choices.append(button);
    }

    const results = document.createElement('div');
    results.className = 'panel-task-results';
    const resultsTitle = document.createElement('h3');
    resultsTitle.textContent = 'Подходящие профили';
    const toolbar = document.createElement('div');
    toolbar.className = 'panel-task-toolbar';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    function updateTask() {
        for (const button of choices.children) button.setAttribute('aria-pressed', String(button.dataset.task === select.value));
        const visible = Array.from(gallery.children).filter(profile => !profile.hidden).length;
        status.textContent = 'Найдено: ' + visible;
    }

    const label = select.closest('label');
    label.before(layout);
    chooser.append(heading, choices);
    toolbar.append(label, status);
    results.append(resultsTitle, toolbar, gallery);
    layout.append(chooser, results);
    select.addEventListener('change', updateTask);
    updateTask();
}

function setupPanelDetailTabs(installation, delivery) {
    const nav = delivery.parentElement.querySelector('[data-panel-tabs]');
    const tabs = Array.from(nav.querySelectorAll('button'));
    const panels = installation ? [installation, delivery] : [delivery];
    for (const tab of tabs) {
        if (tab.dataset.tab === 'installation' && !installation) tab.hidden = true;
        tab.disabled = tab.hidden;
    }
    const available = tabs.filter(tab => !tab.hidden);
    function select(target) {
        for (const panel of panels) panel.hidden = panel !== target;
        for (const tab of available) {
            const active = tab.getAttribute('aria-controls') === target.id;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
        }
    }
    for (const [index, tab] of available.entries()) {
        tab.addEventListener('click', () => select(document.getElementById(tab.getAttribute('aria-controls'))));
        tab.addEventListener('keydown', event => {
            const offset = {ArrowLeft:-1, ArrowRight:1}[event.key];
            if (!offset) return;
            event.preventDefault();
            const next = available[(index + offset + available.length) % available.length];
            next.click();
            next.focus();
        });
    }
    select(location.hash === '#' + delivery.id || !installation ? delivery : installation);
    if (!installation) return;
    document.querySelectorAll('a[href="#' + installation.id + '"]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            select(installation);
            const profiles = installation.querySelector('details.installation-profiles');
            if (profiles) profiles.open = true;
            const filter = installation.querySelector('.panel-mounting-choice select');
            const code = link.dataset.mountingProfile;
            if (code && filter) {
                filter.value = Array.from(filter.options).find(option => option.value.split(' ').includes(code))?.value || '';
                filter.dispatchEvent(new Event('change'));
            }
            nav.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
        });
    });
    const profiles = installation.querySelector('details.installation-profiles');
    if (profiles && location.hash === '#' + installation.id) profiles.open = true;
}

function addPanelProfileOrdering(gallery, order, family, offers = []) {
    const offersByCode = new Map(offers.map(offer => [offer.code, offer]));
    for (const example of gallery.children) {
        const code = example.dataset.profileCode;
        const offer = offersByCode.get(code);
        const title = example.querySelector('figcaption').textContent;
        const name = offer?.title || title;
        const priceLabel = offer?.unitAmount ? panelMoney(offer.unitAmount) + ' / шт.' : offer?.priceLabel || 'Цена по запросу';
        const price = document.createElement(offer?.priceSource ? 'a' : 'span');
        price.className = 'panel-profile-price';
        price.textContent = priceLabel;
        if (offer?.priceSource) {
            price.href = offer.priceSource;
            price.target = '_blank';
            price.rel = 'noopener noreferrer';
            price.title = 'Цена поставщика Bamburum';
        }
        example.append(price);
        const controls = document.createElement('div');
        controls.className = 'panel-profile-order';
        const quantity = document.createElement('input');
        quantity.type = 'number';
        quantity.min = '0';
        quantity.max = '999';
        quantity.step = '1';
        quantity.value = '0';
        quantity.setAttribute('aria-label', 'Количество: ' + title);
        const confirm = document.createElement('button');
        confirm.type = 'button';
        confirm.className = 'shop-button';
        confirm.textContent = 'Добавить к заказу';
        let currentCount = 0;
        confirm.addEventListener('click', () => {
            const count = Math.max(0, Math.min(999, Math.floor(quantity.valueAsNumber || (currentCount ? 0 : 1))));
            currentCount = count;
            quantity.value = count;
            order.setProfile({
                accessoryId: offer?.accessoryId || family + ':' + code,
                title: 'Профиль ' + name[0].toLocaleLowerCase('ru') + name.slice(1), kind: 'Профиль',
                sku: code, quantity: count, unitAmount: offer?.unitAmount, priceLabel,
                href: offer?.href || shopProductHref() + '#' + gallery.closest('.panel-installation').id,
                image: offer?.image || example.querySelector('img')?.getAttribute('src'),
                size: offer?.size, color: offer?.color
            });
            confirm.textContent = count ? 'Обновить количество' : 'Добавить к заказу';
        });
        controls.append(quantity, confirm);
        example.append(controls);
    }
}

function addPanelDelivery(sectionId) {
    return `<section class="panel-delivery" id="${sectionId}" role="tabpanel" hidden>
      <h2>Доставка и оплата</h2>
      <p>Доставка оплачивается покупателем. Стоимость зависит от адреса, габаритов и количества панелей. Менеджер согласует перевозчика, срок и стоимость доставки перед оплатой заказа.</p>
      <p>Оплатить заказ можно картой или по счёту. Если вам удобнее забрать панели самостоятельно, уточните адрес и время выдачи у менеджера.</p>
    </section>`;
}
