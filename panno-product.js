function setupWallArtProduct(product, info, photos, interior, category, getArtwork) {
    const isPanno = category === 'panno';
    product.classList.add('panno-product');
    product.classList.toggle('panno-type', isPanno);
    document.body.classList.add('panno-product-page');
    document.body.classList.toggle('panno-type-page', isPanno);
    const form = product.querySelector('#fresco-request');
    const photo = product.querySelector('#product-photo');
    const details = product.querySelector(':scope > .shop-product-details:not(.product-interior)');
    const copy = form.parentElement;
    const media = document.createElement('div');
    media.className = 'panno-media';
    photo.before(media);
    media.append(photo, details);

    const article = copy.querySelector('.product-article');
    const kind = copy.querySelector('#product-type');
    article.prepend(kind);
    const collection = copy.querySelector('#product-kind');
    if (info.collection) {
        const crumb = document.createElement('span');
        crumb.textContent = ' / ' + info.collection;
        document.getElementById('product-category').after(crumb);
    }
    collection.textContent = [info.brand, info.collection].filter(Boolean).join(' · ');
    setupPannoGallery(photo, photos, interior, info);
    if (info.cleanDesignCredit) {
        const credit = document.createElement('a');
        credit.className = 'wall-art-image-credit';
        credit.href = info.url;
        credit.textContent = 'Оригинал рисунка Creativille';
        photo.append(credit);
    }

    const configurator = form.querySelector('.product-configurator');
    configurator.querySelector('fieldset').after(copy.querySelector('#product-colors'));
    copy.querySelector('#color-heading').textContent = isPanno ? 'Тон панно' : 'Оттенки фрески';
    form.querySelector('#swatch-heading').textContent = isPanno ? 'Фактура панно' : 'Фактура фрески';
    setupPannoDimensions(form, getArtwork, info.referenceSize, category, isPanno && info.brand === 'Creativille');

    const actions = form.querySelector('.shop-product-actions');
    const quote = actions.querySelector('[value="quote"]');
    quote.textContent = 'Рассчитать стоимость';
    quote.classList.add('shop-button-primary');
    const cart = actions.querySelector('[value="cart"]');
    if (isPanno) cart.remove();
    else {
        quote.hidden = true;
        cart.classList.add('shop-button-primary');
    }
    const extras = document.createElement('div');
    extras.className = 'panno-service-options';
    extras.innerHTML = `
      <label><input type="checkbox" name="pannoMounting"> Добавить монтаж</label>
      <label><input type="checkbox" name="pannoDelivery"> Добавить доставку</label>`;
    actions.before(extras);

    const consultation = document.createElement('button');
    consultation.type = 'button';
    consultation.className = 'shop-button panno-consultation-trigger';
    consultation.textContent = 'Консультация специалиста';
    consultation.setAttribute('aria-haspopup', 'dialog');
    if (isPanno) actions.prepend(quote, consultation);
    else actions.append(consultation);
    form.querySelector(':scope > small').remove();
    const result = document.createElement('div');
    result.id = 'panno-calculation';
    result.tabIndex = -1;
    result.hidden = true;
    result.setAttribute('aria-live', 'polite');
    result.innerHTML = '<p></p><button class="shop-button" type="button">Запросить точный расчёт</button>';
    if (isPanno) result.prepend(form.querySelector('#product-estimate'));
    else actions.before(form.querySelector('#product-estimate'));
    actions.after(result);
    setupPannoConsultation(form, consultation, result.querySelector('button'), info);
    setupPannoInfo(details, info, interior, isPanno);
}

function setupPannoGallery(photo, photos, interior, info) {
    const main = photo.querySelector('#product-image');
    const stage = main.parentElement;
    const gallery = photo.querySelector('#product-gallery');
    const tools = document.createElement('div');
    tools.className = 'panno-photo-tools';
    photo.append(tools);
    tools.append(gallery);

    if (photos.length > 1) {
        for (const [step, label, character] of [[-1, 'Предыдущее фото', '‹'], [1, 'Следующее фото', '›']]) {
            const arrow = document.createElement('button');
            arrow.className = 'panno-gallery-arrow';
            arrow.dataset.side = step < 0 ? 'left' : 'right';
            arrow.type = 'button';
            arrow.textContent = character;
            arrow.setAttribute('aria-label', label);
            arrow.addEventListener('click', () => {
                const choices = Array.from(gallery.children);
                const active = choices.findIndex(button => button.getAttribute('aria-pressed') === 'true');
                const index = active < 0 ? (step < 0 ? choices.length - 1 : 0) : (active + step + choices.length) % choices.length;
                choices[index].click();
                choices[index].scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
            });
            stage.append(arrow);
        }
    }

    const favorite = document.createElement('button');
    favorite.className = 'panno-favorite';
    favorite.type = 'button';
    stage.append(favorite);
    setupProductFavorite(favorite, frescoLink(info), info.title);

    const dialog = createPannoDialog(photo, 'panno-preview-dialog', 'Примерить в моём интерьере');
    interior.querySelector('h2').remove();
    dialog.append(interior);
    const tryOn = document.createElement('button');
    tryOn.type = 'button';
    tryOn.className = 'shop-button panno-try-on';
    tryOn.textContent = 'Примерить в моём интерьере';
    tryOn.setAttribute('aria-haspopup', 'dialog');
    tryOn.addEventListener('click', () => dialog.showModal());
    tools.append(tryOn);
}

function setupPannoDimensions(form, getArtwork, referenceSize, category, customSize) {
    const fieldset = form.querySelector('.product-configurator fieldset');
    const dimensions = fieldset.querySelector('.fresco-dimensions');
    const isPanno = category === 'panno';
    const preview = document.createElement('div');
    preview.className = 'panno-size-preview';
    preview.innerHTML = '<span class="panno-crop"><img alt=""></span><small hidden>Рисунок без интерьера недоступен</small><button class="panno-size-zoom" type="button" aria-haspopup="dialog" aria-label="Увеличить изображение" title="Увеличить изображение">⛶</button>';
    const image = preview.querySelector('img');
    const fallback = preview.querySelector('small');
    const button = preview.querySelector('button');
    const dialog = createPannoDialog(form.parentElement, 'wall-art-size-dialog', 'Предпросмотр размера');
    const size = document.createElement('p');
    size.className = 'panno-zoom-size';
    const artwork = document.createElement('div');
    artwork.className = 'panno-zoom-artwork';
    const zoom = document.createElement('img');
    zoom.alt = 'Фрагмент рисунка в выбранных пропорциях';
    artwork.append(zoom);
    dialog.append(size, artwork);
    button.addEventListener('click', () => {
        zoom.src = image.currentSrc;
        dialog.showModal();
    });
    image.addEventListener('load', () => {
        image.hidden = false;
        fallback.hidden = true;
        button.hidden = false;
    });
    image.addEventListener('error', () => {
        image.hidden = true;
        fallback.hidden = false;
        button.hidden = true;
    });
    function syncArtwork() {
        const current = getArtwork();
        if (current && image.getAttribute('src') !== current) image.src = current;
        if (!current) {
            image.removeAttribute('src');
            image.hidden = true;
            fallback.hidden = false;
            button.hidden = true;
        }
    }
    form.querySelector('#color-grid').addEventListener('click', syncArtwork);
    syncArtwork();

    fieldset.querySelector('legend').textContent = isPanno ? 'Размер панно' : 'Размер фрески на стене';
    const editor = document.createElement('div');
    editor.className = 'panno-size-editor';
    dimensions.before(editor);
    editor.append(preview, dimensions);

    const fields = [form.elements.width, form.elements.height];
    const reference = referenceSize?.match(/(\d+(?:[.,]\d+)?)\s*[×xх]\s*(\d+(?:[.,]\d+)?)\s*см/i);
    const initial = reference ? reference.slice(1).map(value => Number(value.replace(',', '.'))) : isPanno ? [200, 120] : [320, 270];
    const sliders = fields.map((field, index) => {
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '1';
        slider.max = String(Math.max(index === 0 ? 500 : 350, initial[index]));
        slider.step = '1';
        slider.setAttribute('aria-label', index === 0 ? 'Изменить ширину' : 'Изменить высоту');
        field.value = customSize && !reference ? '' : initial[index];
        field.closest('label').after(slider);
        slider.addEventListener('input', () => {
            field.value = slider.value;
            field.dispatchEvent(new Event('input', {bubbles:true}));
        });
        return slider;
    });
    const sizeInfo = document.createElement('div');
    sizeInfo.className = 'panno-size-info';
    sizeInfo.append(form.querySelector('#product-area'), form.querySelector('#wall-size-link'));
    fieldset.append(sizeInfo);

    const choices = [];
    const sizes = [[120,80],[160,100],[200,120],[240,140]];
    if (isPanno && (!customSize || reference)) {
        const presets = document.createElement('div');
        presets.className = 'panno-size-presets';
        presets.setAttribute('role','group');
        presets.setAttribute('aria-label','Быстрый выбор размера');
        for (const [width, height] of sizes) {
            const chooser = document.createElement('button');
            chooser.type = 'button';
            chooser.className = 'shop-button';
            chooser.textContent = width + ' × ' + height + ' см';
            chooser.addEventListener('click', () => {
                fields[0].value = width;
                fields[1].value = height;
                fields[0].dispatchEvent(new Event('input', {bubbles:true}));
            });
            presets.append(chooser);
            choices.push(chooser);
        }
        const label = document.createElement('p');
        label.className = 'panno-preset-label';
        label.textContent = 'Быстрый выбор размера';
        editor.after(label, presets);
    }
    if (customSize && !reference) {
        const note = document.createElement('p');
        note.className = 'panno-preset-label';
        note.textContent = 'Изготавливается по размерам вашей стены';
        editor.before(note);
    }

    function syncDimensions() {
        const values = fields.map(field => field.valueAsNumber || 0);
        sliders.forEach((slider, index) => {
            slider.value = Math.max(Number(slider.min), Math.min(Number(slider.max), values[index] || initial[index]));
        });
        choices.forEach((chooser, index) => {
            chooser.setAttribute('aria-pressed', String(sizes[index].every((value, dimension) => value === values[dimension])));
        });
        const ratio = (values[0] || initial[0]) / (values[1] || initial[1]);
        preview.style.setProperty('--crop-ratio', String(ratio));
        preview.style.setProperty('--crop-height', Math.min(83, 135 / ratio) + '%');
        artwork.style.setProperty('--crop-ratio', String(ratio));
        artwork.style.setProperty('--zoom-width', Math.min(100, 78 * ratio) + 'vh');
        size.textContent = values.every(value => value > 0)
            ? values.map(value => value.toLocaleString('ru-RU')).join(' × ') + ' см' : 'Укажите ширину и высоту';
    }
    fields.forEach(field => field.addEventListener('input', syncDimensions));
    fields[0].dispatchEvent(new Event('input', {bubbles:true}));
}

function setupPannoInfo(details, info, interior, isPanno) {
    const nav = details.querySelector('.product-detail-nav');
    const panels = Array.from(details.querySelector('.product-detail-grid').children);
    const install = document.createElement('section');
    install.innerHTML = '<h2>Монтаж</h2><p></p>';
    install.querySelector('p').textContent = info.specifications?.['Монтаж'] ||
        'Способ монтажа зависит от выбранного материала. Подготовку стены, тип крепления и порядок стыковки уточнит специалист.';
    const delivery = document.createElement('section');
    delivery.innerHTML = '<h2>Доставка и оплата</h2><p>Доставка по Москве, Московской области и регионам России оплачивается покупателем. Возможен самовывоз. Оплата картой или по счёту.</p>';
    const production = interior.querySelector('[data-production]').textContent;
    if (production) {
        const line = document.createElement('p');
        line.textContent = 'Срок изготовления: ' + production;
        delivery.append(line);
    }
    details.querySelector('.product-detail-grid').append(install, delivery);
    panels.push(install, delivery);
    const existingTextureLink = document.getElementById('product-texture-link');
    nav.replaceChildren();
    details.append(existingTextureLink);
    nav.classList.add('product-info-tabs');
    nav.setAttribute('role', 'tablist');
    const labels = ['Описание','Характеристики','Монтаж','Доставка и оплата'];
    if (isPanno && info.brand === 'Room Reform') {
        panels.shift().remove();
        labels.shift();
    }
    const facts = document.createElement('ul');
    facts.className = 'product-feature-strip';
    for (const [icon, label, value] of [
        ['□', 'Размер', info.referenceSize || 'По вашим размерам'],
        ['◇', 'Материал', info.material || (productTextures(info).length ? 'На выбор' : '')],
        ['✦', 'Производитель', info.brand]
    ]) {
        if (!value) continue;
        const fact = document.createElement('li');
        const ornament = document.createElement('span');
        ornament.setAttribute('aria-hidden','true');
        ornament.textContent = icon;
        const text = document.createElement('span');
        const heading = document.createElement('strong');
        heading.textContent = label;
        text.append(heading, value);
        fact.append(ornament, text);
        facts.append(fact);
    }
    nav.before(facts);
    labels.forEach((label, index) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.id = 'panno-tab-' + index;
        tab.textContent = label;
        tab.setAttribute('role','tab');
        tab.setAttribute('aria-controls','panno-tab-panel-' + index);
        panels[index].id = 'panno-tab-panel-' + index;
        panels[index].setAttribute('role','tabpanel');
        panels[index].setAttribute('aria-labelledby', tab.id);
        nav.append(tab);
    });
    setupProductInfoTabs(nav, location.hash === '#product-details-title' ? labels.indexOf('Характеристики') : 0);
}

function setupPannoConsultation(form, trigger, alternative, info) {
    const dialog = createPannoDialog(form.parentElement, 'panno-consultation-dialog', 'Консультация специалиста');
    const contact = document.createElement('form');
    contact.innerHTML = `
      <p></p>
      <label>Имя<input name="name" autocomplete="name" required></label>
      <label>Телефон или электронная почта<input name="contact" required></label>
      <label>Комментарий<textarea name="comment" rows="3"></textarea></label>
      <small>Откроется черновик письма с параметрами панно и контактами.</small>
      <button class="shop-button shop-button-primary" type="submit">Открыть письмо</button>`;
    contact.querySelector('p').textContent = info.title + ' · ' + info.sku;
    dialog.append(contact);
    const request = document.createElement('button');
    request.type = 'submit';
    request.value = 'consultation';
    request.formNoValidate = true;
    request.hidden = true;
    form.append(request);
    for (const button of [trigger, alternative]) button.addEventListener('click', () => dialog.showModal());
    contact.addEventListener('submit', event => {
        event.preventDefault();
        const fields = new FormData(contact);
        form.dataset.pannoConsultation = [
            'Имя: ' + fields.get('name'),
            'Контакт: ' + fields.get('contact'),
            fields.get('comment') && 'Комментарий: ' + fields.get('comment')
        ].filter(Boolean).join('\r\n');
        form.requestSubmit(request);
        delete form.dataset.pannoConsultation;
    });
}

function createPannoDialog(parent, id, label) {
    const dialog = document.createElement('dialog');
    dialog.className = 'panno-dialog';
    dialog.id = id;
    dialog.setAttribute('aria-labelledby', id + '-title');
    const header = document.createElement('header');
    const title = document.createElement('h2');
    title.id = id + '-title';
    title.textContent = label;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'panno-dialog-close';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Закрыть');
    close.addEventListener('click', () => dialog.close());
    header.append(title, close);
    dialog.append(header);
    parent.append(dialog);
    return dialog;
}
