const query = new URLSearchParams(location.search);
const product = document.getElementById('product');

(async () => {
    const brand = query.get('brand');
    const sku = query.get('sku');
    try {
        const entry = brand && sku ? await loadShopProduct('art', brand + ':' + sku) : null;
        if (entry && publicArtwork(entry.item)) {
            const {item, related} = entry;
            if (item.brand === 'Affresco' && wallArtCategory(item) === 'wallpaper') {
                location.replace('catalog.html?category=wallpaper&view=collections');
                return;
            }
            showProduct(frescoInfo(item), frescoDetails[brand + ':' + sku]?.description ?? item.description, related.filter(publicArtwork).map(artworkImages));
        } else showShopProductUnavailable('product-missing');
    } catch (error) {
        showShopProductUnavailable('product-missing', error);
    }
})();

function productPriceLabel(info, reference = info.supplierPrice) {
    if (catalogStockBlocksOrder(info)) return info.availability;
    if (info.retailPrice) return info.retailPrice;
    if (!info.showReferencePrices || !reference) return 'Стоимость по размерам';
    return reference;
}

function showProduct(info, description, related) {
    info = catalogStockRecord(info, info.brand + ':' + info.sku);
    recordCatalogView(info);
    document.title = info.title + ' — Panorama Decor';
    setShopProductConsultation(info.title);
    document.getElementById('product-code').textContent = info.sku;
    document.getElementById('product-name-crumb').textContent = info.title;
    const category = wallArtCategory(info);
    const categoryLink = document.getElementById('product-category');
    const categoryParams = new URLSearchParams({category: category === 'wallpaper' ? 'wallpaper' : 'fresco'});
    if (category === 'fresco' || category === 'panno') categoryParams.set('brand', info.brand);
    if (category === 'wallpaper' && info.collectionId) {
        categoryParams.set('brand', info.brand);
        categoryParams.set('collection', info.collectionId);
        categoryParams.set('view', 'products');
    }
    categoryLink.href = 'catalog.html?' + categoryParams;
    categoryLink.textContent = category === 'wallpaper' ? 'Обои' : 'Фрески';
    productStock(document.getElementById('product-title'),info);
    const productKind = category === 'wallpaper' ? 'Обои' : category === 'panno' ? 'Панно' : info.kind || 'Фреска';
    document.getElementById('product-type').textContent = productKind;
    document.getElementById('product-kind').textContent = [...new Set([info.brand, info.collection].filter(Boolean))].join(' · ');
    document.getElementById('product-title').textContent = info.title;
    document.getElementById('product-price').textContent = productPriceLabel(info);
    renderShopDescription(document.getElementById('product-description'), conciseWallArtDescription(description || info.description || productSummary({...info,kind:info.kind || productKind}), info.sku));
    const productPhotos = info.photos?.length
        ? [...new Set((category === 'panno' ? info.photos : [...info.photos, info.img]).filter(Boolean))]
        : [info.largeImage || info.img].filter(Boolean);
    const allToWallImage = info.brand === 'Alltowall' &&
        info.img?.match(/^(https:\/\/alltowall\.ru\/upload\/shop_\d+\/.+\/)(?:small_)?(s[a-z0-9]+)_interior/i);
    const source = info.sourceImage || productPhotos.find(url => /[_-]preview[_.]/i.test(url)) ||
        (allToWallImage && allToWallImage[1] + allToWallImage[2] + '_preview.jpg');
    const photos = info.kind === 'Панно Lines' && info.img
        ? [...new Set([info.img, source, ...productPhotos].filter(Boolean))]
        : category === 'panno' && source && !info.patternImage
        ? [...new Set([source, ...productPhotos])] : productPhotos;
    const showPhoto = setupShopGallery(document.getElementById('product-image'), document.getElementById('product-gallery'),
        document.getElementById('product-image-missing'), info.title, photos, info.imageBackup || productPhotos[0] || info.img);
    if (info.patternImage) {
        const gallery = document.getElementById('product-gallery');
        const patternThumb = [...gallery.children].find(thumb => thumb.dataset.photo === info.patternImage);
        if (patternThumb) {
            patternThumb.setAttribute('aria-label', 'Фактура без интерьера');
            patternThumb.title = 'Фактура без интерьера';
            const action = document.createElement('button');
            action.type = 'button';
            action.className = 'shop-button';
            action.textContent = 'Фактура без интерьера';
            action.addEventListener('click', () => showPhoto(info.patternImage));
            gallery.after(action);
        }
    }
    const defaultColor = category === 'wallpaper' ? info.colorOptions?.find(option => option.image === photos[0]) : undefined;
    const selectedColor = configureColors(info.colorOptions, showPhoto, defaultColor);
    const getArtwork = () => selectedColor()?.image || source ||
        (category === 'fresco' && info.sourceImage !== '' ? info.largeImage || productPhotos[0] : '');

    const specs = document.getElementById('product-specs');
    for (const [label, value] of [
        ['Артикул', info.sku], ['Бренд',info.brand], ['Категория', category === 'wallpaper' ? 'Обои' : 'Фрески'], ['Тип', info.kind || 'Фреска'], ['Серия', info.collection], ['Дизайн', info.author],
        ['Сюжет', (info.themes || info.tags)?.join(', ')], ['Материал', info.material], ['Размер полотна', info.collection === 'SALE' ? info.size || info.referenceSize : info.kind === 'Фактура фрески' ? '' : 'По ширине и высоте стены'], ['Размер сюжета', info.referenceSize],
        ['Минимальный метраж', info.minimumArea],
        ['Фактура', productTextures(info).map(t=>t.name).join(', ') || info.texture || (info.brand === 'CoDe' ? 'Код материала указан в артикуле' : 'Уточняется при заказе')],
        ...Object.entries({...info.specs,...info.specifications}).filter(([label]) => !['Артикул','Бренд','Категория','Тип','Серия','Дизайн','Сюжет','Материал','Размер полотна','Размер сюжета','Минимальный метраж','Фактура'].includes(label))
    ]) {
        if (!value) continue;
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        specs.append(row);
    }
    for (const [label, href] of Object.entries(info.specificationImages || {})) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        const link = document.createElement('a');
        term.textContent = label;
        link.textContent = 'Посмотреть';
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        detail.append(link);
        row.append(term, detail);
        specs.append(row);
    }
    const variants = (info.variantSkus || []).filter(sku => publicArtwork({brand:info.brand, sku}));
    if (variants.length) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = 'Другие оттенки';
        for (const [index, sku] of variants.entries()) {
            const link = document.createElement('a');
            link.href = frescoLink({brand: info.brand, sku});
            link.textContent = sku;
            if (index) detail.append(' · ');
            detail.append(link);
        }
        row.append(term, detail);
        specs.append(row);
    }
    product.hidden = false;
    if (info.kind !== 'Фактура фрески') {
        renderShopRelated(document.getElementById('product-related'), related, frescoLink, categoryLink.href);
    }
    if ((category === 'panno' || category === 'fresco') && info.kind !== 'Фактура фрески') {
        setupWallArtProduct(product, info, photos, category, getArtwork);
    }
    if (info.available === false || /нет в наличии|снят/i.test(info.availability || '')) {
        const link = document.createElement('a');
        link.className = 'shop-button';
        link.textContent = 'Уточнить наличие';
        const updateLink = () => {
            const details = selectedColor()?.label || 'Артикул ' + info.sku;
            link.href = shopConsultationLink({product: info.title, details, source: shopProductHref()});
        };
        document.getElementById('color-grid').addEventListener('click', updateLink);
        updateLink();
        document.getElementById('fresco-request').replaceWith(link);
        return;
    }
    configureRequest(info, selectedColor, productKind);
    if ((category === 'fresco' || category === 'panno') && info.kind !== 'Фактура фрески') {
        setupWallSizeCalculator(document.getElementById('fresco-request'));
    }
}

function configureColors(options, showPhoto, activeColor) {
    if (options?.length) {
        const grid = document.getElementById('color-grid');
        for (const option of options) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'product-swatch';
            button.setAttribute('aria-pressed', String(option === activeColor));
            if (option.thumbnail || option.image) {
                const image = document.createElement('img');
                image.alt = '';
                image.loading = 'lazy';
                image.referrerPolicy = 'no-referrer';
                image.addEventListener('error', () => {
                    if (option.image && image.getAttribute('src') !== option.image) {
                        image.src = option.image;
                    } else {
                        image.remove();
                    }
                });
                image.src = option.thumbnail || option.image;
                button.append(image);
            }
            const label = document.createElement('span');
            label.textContent = option.label;
            button.append(label);
            button.addEventListener('click', () => {
                activeColor = option;
                for (const choice of grid.children) choice.setAttribute('aria-pressed', String(choice === button));
                if (option.image) showPhoto(option.image);
            });
            grid.append(button);
        }
        document.getElementById('product-colors').hidden = false;
    }
    return () => activeColor;
}

function factoryPanelEstimate(pricing, width, height) {
    const row = pricing?.sizes.find(([, panelHeight]) => panelHeight === height);
    if (!row || !(width > 0)) return null;
    const [panelWidth, , panelPrice] = row;
    const quantity = Math.round(width / panelWidth);
    if (!quantity || Math.abs(width - quantity * panelWidth) > 0.001) return null;
    if (pricing.maxWidth && width > pricing.maxWidth) return null;
    if (pricing.maxPanels && quantity > pricing.maxPanels) return null;
    return {quantity, panelPrice, amount: Math.round(quantity * panelPrice)};
}

function configureRequest(info, selectedColor, productKind) {
    const form = document.getElementById('fresco-request');
    const texture = document.getElementById('product-texture');
    const areaOutput = document.getElementById('product-area');
    const textures = productTextures(info);
    const isAlltowall = info.brand === 'Alltowall';
    const grid = document.getElementById('swatch-grid');
    const isRoomReformPanno = info.brand === 'Room Reform' && info.kind === 'Фотопанно';
    const quoteOnly = !shopCanCalculateFresco(info, textures);
    if (quoteOnly) {
        form.querySelector('[value="cart"]')?.remove();
        form.querySelector('[value="quote"]').classList.add('shop-button-primary');
        form.classList.add('fresco-quote-only');
    }
    const isPanno = wallArtCategory(info) === 'panno';
    const orderActions = form.querySelector('.shop-product-actions');
    const openDimensions = () => {
        const wallLink = document.getElementById('wall-size-link');
        return !isPanno && !wallLink.hidden ? wallLink : form.elements.width;
    };
    const slot = document.createElement('div');
    slot.className = 'product-desktop-actions wall-art-desktop-actions';
    const sizeButton = document.createElement('button');
    sizeButton.type = 'button';
    sizeButton.className = 'shop-button';
    sizeButton.textContent = isPanno ? 'Выбрать размер' : 'Рассчитать по стене';
    sizeButton.addEventListener('click', () => {
        const target = openDimensions();
        if (target instanceof HTMLInputElement) target.focus();
        else target.click();
    });
    slot.append(sizeButton);
    form.prepend(slot);
    moveShopActionsOnDesktop(slot, orderActions, document.getElementById('product-cart-status'));
    const cartButton = form.querySelector('[value="cart"]');
    const action = setupMobileProductAction({
        target: openDimensions,
        submit: cartButton || form.querySelector('[value="quote"]'),
        label: isPanno ? 'Выбрать размер' : 'Рассчитать по стене'
    });
    const hasPanelPricing = info.colorOptions?.some(option => option.factoryPanelPricing);
    let factorySizes;
    let factorySizeLabel;
    let factoryNote;
    if (hasPanelPricing) {
        factorySizeLabel = document.createElement('label');
        factorySizeLabel.className = 'factory-panel-size';
        factorySizeLabel.textContent = 'Стандартный размер одной панели';
        factorySizes = document.createElement('select');
        factorySizes.id = 'factory-panel-size';
        factorySizeLabel.append(factorySizes);
        factoryNote = document.createElement('small');
        factoryNote.className = 'factory-panel-note';
        factoryNote.setAttribute('aria-live', 'polite');
        areaOutput.before(factorySizeLabel, factoryNote);
        factorySizes.addEventListener('change', () => {
            if (!factorySizes.value) return;
            const [width, height] = selectedColor().factoryPanelPricing.sizes[Number(factorySizes.value)];
            form.elements.width.value = width;
            form.elements.height.value = height;
            form.elements.width.dispatchEvent(new Event('input', {bubbles: true}));
        });
    }
    const guided = (['Ортограф','Affresco','Alltowall','RFresco'].includes(info.brand) || isPanno) && textures.length > 0;
    if (guided) {
        textures.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
        configureTextureGuide(info, textures);
        document.getElementById('product-swatches').classList.add('guided-textures');
        const assistance = document.getElementById('texture-assistance');
        assistance.hidden = false;
        assistance.addEventListener('click', () => {
            form.dataset.textureAssistance = 'true';
            form.requestSubmit(form.querySelector('[value="quote"]'));
            delete form.dataset.textureAssistance;
        });
    }
    if (textures.length) {
        const groups = new Map();
        const materialGroups = new Map();
        if (isAlltowall) {
            document.getElementById('swatch-heading').textContent = 'Выберите материал Alltowall';
            grid.classList.add('alltowall-grouped');
            const note = document.createElement('p');
            note.className = 'alltowall-format-note';
            note.textContent = 'Один рисунок — три формата изготовления. Все цены указаны за м².';
            grid.before(note);
            const formats = ['Обои по рулонам', 'Бесшовные обои', 'Бесшовные фрески'];
            for (const [index, format] of formats.entries()) {
                const variants = textures.filter(option => option.format === format);
                if (!variants.length) continue;
                const section = document.createElement('section');
                section.className = 'alltowall-material-group';
                const title = document.createElement('h3');
                title.id = 'alltowall-format-' + index;
                title.textContent = format;
                section.setAttribute('aria-labelledby', title.id);
                const tiles = document.createElement('div');
                tiles.className = 'alltowall-material-tiles';
                section.append(title, tiles);
                grid.append(section);
                materialGroups.set(format, tiles);
            }
        }
        if (isRoomReformPanno) document.getElementById('swatch-heading').textContent = 'Материал';
        texture.add(new Option(isRoomReformPanno ? 'Выбрать материал' : 'Выбрать фактуру', ''));
        for (const option of textures) {
            const choice = new Option(option.name, option.name);
            choice.disabled = Boolean(option.unavailable);
            if (option.format) {
                if (!groups.has(option.format)) {
                    const group = document.createElement('optgroup');
                    group.label = option.format;
                    groups.set(option.format, group);
                    texture.append(group);
                }
                groups.get(option.format).append(choice);
            } else {
                texture.add(choice);
            }
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'product-swatch';
            button.dataset.texture = option.name;
            button.disabled = Boolean(option.unavailable);
            button.setAttribute('aria-pressed', 'false');
            const fallback = document.createElement('small');
            fallback.textContent = option.image ? '' : 'Фото по запросу';
            button.append(fallback);
            if (option.image) {
                const image = document.createElement('img');
                image.alt = '';
                image.loading = 'lazy';
                image.referrerPolicy = 'no-referrer';
                image.addEventListener('load', () => fallback.remove(), {once: true});
                image.addEventListener('error', () => {
                    image.remove();
                    fallback.textContent = 'Фото по запросу';
                }, {once: true});
                image.src = option.image;
                button.prepend(image);
            }
            const label = document.createElement('span');
            label.textContent = option.name;
            button.append(label);
            if (option.format) {
                const format = document.createElement(isAlltowall ? 'span' : 'small');
                if (isAlltowall) format.className = 'alltowall-material-format';
                format.textContent = option.unavailable ? 'Временно недоступен' : option.format;
                button.append(format);
            }
            if (info.showReferencePrices && option.price && !option.unavailable) {
                const rate = document.createElement('span');
                rate.className = 'product-swatch-rate';
                rate.textContent = frescoPricePerMeter(option.price);
                button.append(rate);
            }
            button.addEventListener('click', () => {
                texture.value = option.name;
                texture.dispatchEvent(new Event('change'));
            });
            (materialGroups.get(option.format) || grid).append(button);
        }
        document.getElementById('texture-choice').hidden = false;
        document.getElementById('product-swatches').hidden = false;
        document.getElementById('product-texture-link').hidden = false;
    }
    const numberFormat = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});
    function dimensions() {
        return [form.elements.width.valueAsNumber, form.elements.height.valueAsNumber];
    }
    function billableArea(area) {
        return Math.max(area, Number.parseFloat(String(info.minimumArea || '').replace(',', '.')) || 0);
    }
    const updateEstimate = () => {
        const [width, height] = dimensions();
        const area = width > 0 && height > 0 ? width * height / 10000 : 0;
        areaOutput.textContent = area ? 'Площадь: ' + numberFormat.format(area) + ' м²' : '';
        const estimate = document.getElementById('product-estimate');
        const sizeLabel = area ? numberFormat.format(width) + ' × ' + numberFormat.format(height) + ' см' : '';
        if (hasPanelPricing) {
            const pricing = selectedColor()?.factoryPanelPricing;
            const subtotal = factoryPanelEstimate(pricing, width, height);
            const sizeIndex = pricing?.sizes.findIndex(([panelWidth, panelHeight]) => panelWidth === width && panelHeight === height);
            factorySizes.value = sizeIndex >= 0 ? String(sizeIndex) : '';
            factoryNote.textContent = area && !subtotal ? 'Стоимость для этих размеров уточнит специалист.' : '';
            estimate.hidden = !subtotal;
            if (!subtotal) {
                action.update(sizeLabel);
                return;
            }
            const total = shopMoney(subtotal.amount);
            document.getElementById('product-estimate-total').textContent = total;
            document.getElementById('product-estimate-calculation').textContent =
                subtotal.quantity + ' шт. × ' + shopMoney(subtotal.panelPrice) + ' · по ценам фабрики';
            action.update(sizeLabel + ' · ' + total);
            return;
        }
        const option = textures.find(entry => entry.name === texture.value && !entry.unavailable);
        estimate.hidden = !(area && info.showReferencePrices && option?.price);
        if (estimate.hidden) {
            action.update(sizeLabel);
            return;
        }
        const billedArea = billableArea(area);
        document.getElementById('product-estimate-total').textContent = numberFormat.format(billedArea * option.price) + ' ₽';
        action.update(sizeLabel + ' · ' + document.getElementById('product-estimate-total').textContent);
        document.getElementById('product-estimate-calculation').textContent =
            numberFormat.format(billedArea) + ' м² × ' + frescoPricePerMeter(option.price) +
            (billedArea > area ? ' · минимальная площадь заказа' : '') +
            (['Affresco', 'Alltowall', 'RFresco'].includes(info.brand) ? ' · по прайсу фабрики, цену уточним' : '');
    };
    form.addEventListener('input', event => {
        if (event.target === factorySizes) return;
        if ((event.target === form.elements.width || event.target === form.elements.height) &&
            dimensions().every(value => value > 0)) action.complete();
        updateEstimate();
    });
    form.addEventListener('wall:dimensions-applied', event => {
        if (action.complete(true)) event.preventDefault();
    });
    texture.addEventListener('change', () => {
        for (const swatch of grid.querySelectorAll('.product-swatch')) swatch.setAttribute('aria-pressed', String(swatch.dataset.texture === texture.value));
        const option = textures.find(entry => entry.name === texture.value && !entry.unavailable);
        document.getElementById('product-type').textContent = option?.format || productKind;
        const reference = option?.price ? frescoPricePerMeter(option.price) : info.supplierPrice;
        const unpricedRFrescoFinish = option && !option.price && info.showReferencePrices && info.collection !== 'SALE' && !option.retailPrice && !info.retailPrice;
        document.getElementById('product-price').textContent = unpricedRFrescoFinish
            ? 'Стоимость фактуры по запросу'
            : option?.retailPrice || productPriceLabel(info, reference);
        updateEstimate();
    });
    if (guided) {
        texture.value = textures.find(option => !option.unavailable)?.name || '';
        texture.dispatchEvent(new Event('change'));
        const more = document.getElementById('texture-more');
        if (!isAlltowall && textures.length > 4) {
            const updateGrid = expanded => {
                for (const [index, swatch] of [...grid.children].entries()) swatch.hidden = !expanded && index >= 4;
                more.setAttribute('aria-expanded', String(expanded));
                more.textContent = expanded ? 'Показать меньше' : 'Все фактуры (' + textures.length + ')';
            };
            more.hidden = false;
            updateGrid(false);
            more.addEventListener('click', () => updateGrid(more.getAttribute('aria-expanded') === 'false'));
            texture.addEventListener('change', () => {
                if ([...grid.children].some(swatch => swatch.hidden && swatch.dataset.texture === texture.value)) updateGrid(true);
            });
        }
    }
    if (cartButton && (hasPanelPricing || info.colorOptions?.some(option => option.available === false))) {
        const cartLabel = cartButton.textContent;
        const updateVariant = () => {
            const color = selectedColor();
            const needsConfirmation = color?.available === false;
            cartButton.textContent = needsConfirmation ? 'Уточнить наличие' : cartLabel;
            cartButton.formNoValidate = needsConfirmation;
            const sizes = color?.factoryPanelPricing?.sizes || [];
            const reference = sizes.length ? shopMoney(Math.min(...sizes.map(([, , price]) => price)), true) + ' / панель' : '';
            document.getElementById('product-price').textContent = needsConfirmation ? 'Доступность уточняется'
                : productPriceLabel(info, hasPanelPricing ? reference : info.supplierPrice);
            if (factorySizes) {
                factorySizeLabel.hidden = !sizes.length;
                factorySizes.replaceChildren(new Option('Выбрать размер', ''), ...sizes.map(([width, height, price], index) =>
                    new Option(width + ' × ' + height + ' см · ' + shopMoney(price), index)));
            }
            if (dimensions().every(value => value > 0)) action.complete();
            updateEstimate();
        };
        document.getElementById('color-grid').addEventListener('click', updateVariant);
        updateVariant();
    } else {
        updateEstimate();
    }
    if (location.hash === '#fresco-request') {
        requestAnimationFrame(() => { form.scrollIntoView({block:'start'}); form.elements.width.focus({preventScroll:true}); });
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        const requiresSize = !form.dataset.textureAssistance && (event.submitter?.value === 'cart' || (isPanno && event.submitter?.value === 'quote'));
        if (requiresSize && selectedColor()?.available !== false && !form.reportValidity()) return;
        if (event.submitter?.value === 'cart' && textures.length && !textures.some(t=>t.name===texture.value&&!t.unavailable)) {
            texture.setCustomValidity('Выберите доступную фактуру'); texture.reportValidity(); texture.setCustomValidity(''); return;
        }
        const [width, height] = dimensions();
        const color = selectedColor();
        const extras = [
            form.elements.pannoMounting?.checked && 'Нужен расчёт монтажа.',
            form.elements.pannoDelivery?.checked && 'Нужен расчёт доставки.'
        ].filter(Boolean);
        if (isPanno && event.submitter?.value === 'quote' && !form.dataset.textureAssistance) {
            if (!form.reportValidity()) return;
            updateEstimate();
            const result = document.getElementById('panno-calculation');
            result.hidden = false;
            result.querySelector('p').textContent = document.getElementById('product-estimate').hidden
                ? 'Стоимость по выбранным параметрам уточнит специалист.'
                : extras.length ? 'Монтаж и доставка рассчитываются отдельно по запросу.' : '';
            result.focus({preventScroll: true});
            result.scrollIntoView({block: 'nearest'});
            return;
        }
        const needsAvailability = color?.available === false;
        if (!quoteOnly && event.submitter?.value === 'cart' && !needsAvailability) {
            const chosenTexture = textures.find(entry => entry.name === texture.value && !entry.unavailable);
            const rate = chosenTexture?.price;
            const unitAmount = hasPanelPricing ? factoryPanelEstimate(color?.factoryPanelPricing, width, height)?.amount
                : info.showReferencePrices && rate && width > 0 && height > 0
                    ? Math.round(billableArea(width * height / 10000) * rate * 100) / 100 : undefined;
            if (!(width > 0 && height > 0 && Number.isFinite(unitAmount) && unitAmount > 0)) {
                const status = document.getElementById('product-cart-status');
                status.hidden = false;
                status.textContent = !(width > 0 && height > 0) ? 'Выберите размер.' : 'Для выбранных параметров цена не указана. Запросите расчёт стоимости.';
                return;
            }
            putInShopCart({
                href: shopProductHref(), image: color?.image || info.img || info.photos?.[0], title: info.title, sku: info.sku,
                kind: isAlltowall ? chosenTexture?.format || productKind : productKind,
                width, height, texture: texture.value, color: color?.label, options: extras.join(' ') || undefined,
                unitAmount, priceFrom: ['Affresco', 'Alltowall', 'RFresco'].includes(info.brand)
            }, document.getElementById('product-cart-status'));
            return;
        }
        const lines = [
            (needsAvailability ? 'Хочу уточнить наличие: ' : 'Хочу рассчитать: ') + info.title,
            'Артикул: ' + info.sku,
            'Коллекция: ' + (isPanno ? [...new Set([info.brand, info.collection].filter(Boolean))].join(' · ') : info.brand),
            width > 0 && height > 0 && (isPanno ? 'Размер панно: ' : 'Размер стены: ') + width + ' × ' + height + ' см',
            color && color.label,
            isAlltowall && textures.find(entry => entry.name === texture.value)?.format,
            form.dataset.textureAssistance ? 'Нужна консультация по выбору фактуры.' :
                texture.value && (isRoomReformPanno ? 'Материал: ' : 'Фактура: ') + texture.value,
            ...extras
        ].filter(Boolean);
        location.href = shopConsultationLink({product: info.title, details: lines.join('\r\n'), source: shopProductHref()});
    });
}

function configureTextureGuide(info, textures) {
    const guide = document.getElementById('texture-guide');
    const trigger = document.getElementById('texture-guide-trigger');
    const list = document.getElementById('texture-guide-options');
    const uses = {
        Terra: 'Равномерная кварцевая шероховатость. Подойдёт для матовой акцентной стены и природных сюжетов.',
        Tempera: 'Рельеф напоминает штрихи кисти. Подчёркивает живописный рисунок и объём при боковом свете.',
        Aura: 'Лёгкий перламутровый эффект и мягкий рельеф. Подойдёт для спокойного интерьера с деликатным отблеском.',
        Velure: 'Матовая слегка шероховатая поверхность. Подходит для спокойных сюжетов и стен с равномерным светом.',
        Velatura: 'Поверхность с рельефом широких мазков. Подчёркивает живописный характер рисунка.',
        Beze: 'Выраженный рельеф венецианской штукатурки. Подходит для акцентной стены.',
        Sabbia: 'Песчаный рельеф. Фабрика допускает применение во влажных помещениях.',
        Pietra: 'Каменная фактура. Фабрика допускает применение во влажных помещениях.',
        Craquelure: 'Сетка декоративных трещин даёт эффект старинной стены.',
        Colore: 'Цветная фактура. Фабрика предусматривает цветопробу для оценки оттенка.',
        'Colore Light': 'Версия Colore. Сравните образцы и согласуйте цветопробу.',
        Satin: 'Для визуально более ровной стены. Оцените блеск на образце при боковом свете.',
        Savanna: 'Выразительная декоративная поверхность. Подходит для акцентной стены.',
    };
    for (const option of textures) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = option.name;
        detail.textContent = option.description || uses[option.name] ||
            (/кракелюр/i.test(option.name) ? 'Декоративные трещины создают эффект состаренной стены.' :
            /золото|серебро|перламутр/i.test(option.name) ? 'Декоративный отблеск заметнее при боковом свете.' :
            /бархат/i.test(option.name) ? 'Бархатистая поверхность. Подходит для спокойных сюжетов и плавных переходов цвета.' :
            /суперфасад/i.test(option.name) ? 'Фасадный вариант. Условия применения подтвердим при расчёте.' :
            'Сравните рельеф с соседними вариантами на образце при освещении вашей комнаты.');
        row.append(term, detail);
        if (!option.image && option.source) {
            const reference = document.createElement('a'); reference.href=option.source; reference.target='_blank'; reference.rel='noopener noreferrer'; reference.textContent='Описание у производителя'; detail.append(' · ',reference);
        }
        if (option.samples?.length) {
            const samples = document.createElement('dd');
            samples.className = 'texture-guide-samples';
            for (const sample of option.samples) {
                const image = document.createElement('img');
                image.src = sample.image;
                image.alt = sample.label;
                image.loading = 'lazy';
                samples.append(image);
            }
            row.append(samples);
        }
        list.append(row);
    }
    if (info.brand === 'Alltowall') {
        const link = document.createElement('a');
        link.href = 'https://alltowall.ru/theory/';
        link.textContent = 'Материалы и характеристики на сайте Alltowall';
        link.target = '_blank';
        link.rel = 'noopener';
        list.after(link);
    }
    if (info.brand === 'Affresco') {
        const note = document.createElement('p');
        note.textContent = 'Цены показаны по опубликованному прайсу Affresco. Подтвердим их при расчёте заказа.';
        list.after(note);
    }
    trigger.hidden = false;
    trigger.addEventListener('click', () => guide.showModal());
}


function conciseWallArtDescription(value, sku) {
    if (sku === 'FACTURA-15791') {
        return 'FOIL — панно по работе художника Константина Фёдорова. Написанная маслом композиция напоминает небо, отражённое в смятой фольге. Есть светлые и тёмные варианты.';
    }
    const paragraphs = Array.isArray(value) ? value : [value];
    const content = paragraphs.filter(part => typeof part === 'string').join(' ').replace(/\s+/g, ' ').trim();
    if (content.length <= 244) return value;
    const sentences = content.match(/[^.!?]+(?:[.!?]+|$)/g) || [content];
    let short = '';
    for (const sentence of sentences) {
        const next = [short, sentence.trim()].filter(Boolean).join(' ');
        if (next.length > 244) break;
        short = next;
    }
    return short.length >= 95 ? short : content.slice(0, 236).replace(/\s+\S*$/, '') + '…';
}
