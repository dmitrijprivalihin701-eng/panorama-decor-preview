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
    const auditedBrand = ['Creativille', 'Room Reform'].includes(info.brand) && category === 'panno';
    const source = auditedBrand ? auditedArtwork(info, productPhotos) : info.sourceImage || productPhotos.find(url => /[_-]preview[_.]/i.test(url)) ||
        (allToWallImage && allToWallImage[1] + allToWallImage[2] + '_preview.jpg');
    const photos = auditedBrand ? [...new Set([...productPhotos, source, info.img].filter(Boolean))] : info.kind === 'Панно Lines' && info.img
        ? [...new Set([info.img, source, ...productPhotos].filter(Boolean))].filter((url,_,all) => !/^https?:/i.test(url) || !all.some(local => /img\/affresco\/lines\//i.test(local)))
        : category === 'panno' && source && !info.patternImage
        ? [...new Set([source, ...productPhotos])] : productPhotos;
    const showPhoto = setupShopGallery(document.getElementById('product-image'), document.getElementById('product-gallery'),
        document.getElementById('product-image-missing'), info.title, photos, info.imageBackup || productPhotos[0] || info.img);
    if (info.patternImage || (auditedBrand && source)) {
        const artworkImage = info.patternImage || source;
        const gallery = document.getElementById('product-gallery');
        const patternThumb = [...gallery.children].find(thumb => thumb.dataset.photo === artworkImage);
        if (patternThumb) {
            patternThumb.setAttribute('aria-label', 'Фактура без интерьера');
            patternThumb.title = 'Фактура без интерьера';
            const action = document.createElement('button');
            action.type = 'button';
            action.className = 'shop-button';
            action.textContent = 'Фактура без интерьера';
            action.addEventListener('click', () => showPhoto(artworkImage));
            gallery.after(action);
        }
    }
    const defaultColor = category === 'wallpaper' ? info.colorOptions?.find(option => option.image === photos[0]) : undefined;
    const selectedColor = configureColors(info.colorOptions, showPhoto, defaultColor);
    const getArtwork = () => auditedBrand ? source || '' : selectedColor()?.image || source ||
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
            (materialGroups.get(option.format) || grid).append(materialTile(info, option, button));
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
    for (const option of textures) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = option.name;
        detail.textContent = materialDescription(info, option);
        row.append(term, detail);
        if (!option.image && option.source) {
            const reference = document.createElement('a'); reference.href=option.source; reference.target='_blank'; reference.rel='noopener noreferrer'; reference.textContent='Описание у производителя'; detail.append(' · ',reference);
        }
        const images = materialImages(option);
        if (images.length) {
            const samples = document.createElement('dd');
            samples.className = 'texture-guide-samples';
            for (const sample of images) {
                const figure = document.createElement('figure');
                const image = document.createElement('img');
                image.src = sample.backup || sample.image;
                image.alt = option.name + ' — ' + sample.label;
                image.loading = 'lazy';
                const caption = document.createElement('figcaption');
                caption.textContent = image.alt;
                const zoom = document.createElement('button');
                zoom.type = 'button';
                zoom.className = 'material-guide-zoom';
                zoom.setAttribute('aria-label', 'Увеличить ' + image.alt);
                zoom.append(image);
                zoom.addEventListener('click', () => openMaterialZoom(info, option));
                figure.append(zoom, caption);
                samples.append(figure);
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

// Shared material help and zoom. Separate buttons never alter the selected finish.
const materialDescriptions = {
    Affresco: {
        Satin: 'Мелкозернистая декоративная штукатурка на флизелине, с визуально ровной поверхностью.',
        Velure: 'Мягкий матовый рельеф, напоминающий бархат.',
        Savanna: 'Декоративная штукатурка с заметной зернистостью и шероховатостью.',
        Beze: 'Выразительный рельеф, напоминающий венецианскую штукатурку.',
        Colore: 'Рельефные мазки чередуются с гладкими перламутровыми участками; оттенок меняется при разном освещении.',
        'Colore Light': 'Светлый вариант фактурной штукатурки Colore.',
        Velatura: 'Матовая поверхность с рельефом широких мазков кисти.',
        Sabbia: 'Штукатурка с песчаным зернистым рельефом.',
        Craquelure: 'Декоративная сеть трещин с эффектом состаренной поверхности.',
        Pietra: 'Выраженный рельеф, имитирующий природный камень.'
    },
    RFresco: {
        PRIME: 'Почти гладкая матовая штукатурка на флизелине, с тонким рельефом до 1 мм.',
        LIGHT: 'Мелкопесчаная фактура с мягкой зернистостью, рельеф около 1–1,5 мм.',
        'ART-HOLST': 'Рельеф имитирует переплетение нитей художественного холста.',
        'ART-CRACK': 'Тонкий декоративный рисунок трещин на поверхности штукатурки.',
        'ART-ARTE': 'Рельеф с характером мазков кисти, около 1 мм.',
        PENA: 'Неравномерные вспененные островки рельефа с лёгким мерцанием.',
        POLARIS: 'Двухслойное покрытие с деликатным сатиновым блеском.',
        AURORA: 'Глянцевая поверхность с перламутровым эффектом.',
        SHELL: 'Рельеф с характером природного песчаника.',
        VERNIS: 'Фактура с выразительными широкими следами кисти.',
        ARIA: 'Сочетание мерцающих гладких участков и рельефных островков.',
        ARTE: 'Круговые мазки образуют ажурный рисунок рельефа.',
        'Crack (S/G)': 'Многослойная штукатурка с глубокими декоративными трещинами, до 3 мм.',
        DUNA: 'Равномерная плотная фактура с рельефом около 2–2,5 мм.',
        SAND: 'Многослойная выразительная штукатурка, напоминающая венецианскую.',
        Silk: 'Мелкие трещинки и глянцевая поверхность с эффектом керамики.',
        ALBA: 'Поверхность с деликатным шелковистым блеском.',
        Farfor: 'Вариант покрытия «Фарфор». Точный рельеф и свойства уточняются по образцу фабрики.',
        'Farfor gold': 'Вариант покрытия «Фарфор» с золотистым эффектом. Свойства уточняются по образцу.',
        'Farfor silver': 'Вариант покрытия «Фарфор» с серебристым эффектом. Свойства уточняются по образцу.',
        Facade: 'Фасадный вариант покрытия; условия эксплуатации уточняются у фабрики.'
    },
    'Ортограф': {
        'Флок': 'Мелкозернистая декоративная штукатурка на флизелиновой основе.',
        'Филиграна': 'Тонкий рельеф, напоминающий морозный узор, с защитным лаком.',
        'Флора': 'Деликатная шероховатая поверхность с защитным лаком.',
        'Сахара': 'Выразительное крупное зерно с эффектом песка.',
        'Флорентина': 'Фактура старинной дворцовой штукатурки с неровным рельефом.',
        'Флок Суперфасад': 'Усиленное мелкозернистое покрытие для наружного применения.',
        'Флорентина Суперфасад': 'Усиленный вариант рельефной штукатурки Флорентина для фасадов.',
        'Кракелюр': 'Декоративные трещины с эффектом состаренной поверхности.',
        'Кракелюр Серебро': 'Декоративные трещины с серебристым отблеском.',
        'Кракелюр Золото': 'Декоративные трещины с золотистым отблеском.'
    },
    'Room Reform': {
        'Флиз RM': 'Флизелиновое полотно для фотопанно; материал пропускает воздух, печать выполняется чернилами без выраженного запаха.',
        'Винил RZ': 'Лёгкое виниловое покрытие на флизелиновой основе с заметной текстильной фактурой.'
    },
    Alltowall: {
        SCANDI: 'Флизелиновые рулонные обои с лёгким песчаным рельефом.',
        KANTRI: 'Флизелиновые рулонные обои с фактурой холста.',
        PRO: 'Гладкий флизелин с защитной матовой поверхностью.',
        NEO: 'Бесшовные обои на тканевой основе.',
        SHINE: 'Бесшовный полиэстер с лёгким рельефом и микроблёстками.',
        OPTIMA: 'Бесшовная тканевая основа повышенной прочности с лёгкой фактурой.',
        TERRA: 'Равномерная природная шероховатость, напоминающая грунт.',
        TEMPERA: 'Фактура со следами кисти, подчёркивающая объём рисунка.',
        AURA: 'Мягкий светлый рельеф с деликатным тёплым оттенком.'
    }
};
function materialDescription(info, option) {
    return materialDescriptions[info.brand]?.[option.name] || option.description ||
        (option.name + ': подробные характеристики производитель пока не предоставил. Уточните у специалиста.');
}
function materialImages(option) {
    const original = /^https:\/\/[^?#]+\.(?:jpg|jpeg|png|webp)(?:[?#].*)?$/i.test(option.source || '') ? option.source : option.image;
    const images = option.samples?.length ? option.samples : option.image ? [{image: original, backup: option.image, label: 'образец фактуры'}] : [];
    return images.filter(sample => sample.image);
}
let materialDialog;
function openMaterialZoom(info, option) {
    if (!materialDialog) {
        materialDialog = document.createElement('dialog');
        materialDialog.className = 'material-zoom-dialog';
        materialDialog.setAttribute('aria-labelledby', 'material-zoom-title');
        materialDialog.innerHTML = '<header><h2 id="material-zoom-title"></h2><form method="dialog"><button type="submit" class="texture-guide-close" aria-label="Закрыть">×</button></form></header><div class="material-zoom-body"></div>';
        document.body.append(materialDialog);
        materialDialog.addEventListener('click', event => { if (event.target === materialDialog) materialDialog.close(); });
    }
    materialDialog.querySelector('h2').textContent = option.name;
    const body = materialDialog.querySelector('.material-zoom-body');
    body.replaceChildren();
    const images = materialImages(option);
    for (const sample of images) {
        const figure = document.createElement('figure');
        const image = document.createElement('img');
        image.alt = option.name + ' — ' + sample.label;
        image.referrerPolicy = 'no-referrer';
        const caption = document.createElement('figcaption');
        caption.textContent = image.alt;
        image.addEventListener('error', () => {
            if (sample.backup && image.getAttribute('src') !== sample.backup) { image.src = sample.backup; return; }
            image.hidden = true; caption.textContent = 'Фото образца недоступно';
        });
        image.src = sample.image;
        figure.append(image, caption);
        body.append(figure);
    }
    const description = document.createElement('p');
    description.textContent = materialDescription(info, option);
    body.append(description);
    materialDialog.showModal();
}
let materialHelpId = 0;
function materialTile(info, option, selectButton) {
    const tile = document.createElement('div');
    tile.className = 'material-swatch-tile';
    tile.dataset.texture = option.name;
    const help = document.createElement('button');
    help.type = 'button';
    help.className = 'material-tile-action material-help';
    help.textContent = '?';
    help.setAttribute('aria-label', 'Описание материала ' + option.name);
    const tip = document.createElement('span');
    tip.id = 'material-help-' + ++materialHelpId;
    tip.className = 'material-tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.textContent = materialDescription(info, option);
    help.setAttribute('aria-describedby', tip.id);
    help.setAttribute('aria-expanded', 'false');
    help.addEventListener('click', () => {
        const open = tile.classList.toggle('material-help-open');
        help.setAttribute('aria-expanded', String(open));
    });
    function closeHelp() { tile.classList.remove('material-help-open'); help.setAttribute('aria-expanded','false'); }
    tile.addEventListener('focusout', event => { if (!tile.contains(event.relatedTarget)) closeHelp(); });
    help.addEventListener('keydown', event => { if (event.key === 'Escape') { closeHelp(); help.blur(); } });
    document.addEventListener('pointerdown', event => { if (!tile.contains(event.target)) closeHelp(); });
    tile.append(selectButton, help, tip);
    if (materialImages(option).length) {
        const zoom = document.createElement('button');
        zoom.type = 'button';
        zoom.className = 'material-tile-action material-zoom';
        zoom.textContent = '⛶';
        zoom.setAttribute('aria-label', 'Увеличить образец ' + option.name);
        zoom.setAttribute('aria-haspopup', 'dialog');
        zoom.title = 'Увеличить образец';
        zoom.addEventListener('click', () => openMaterialZoom(info, option));
        tile.append(zoom);
    }
    return tile;
}

// Artwork references checked against manufacturer pages, not interior thumbnails.
const reviewedCreativilleArtwork = {"054525":"https://creativille.ru/upload/resize_cache/iblock/9f1/1600_864_05e42ace21127a32771e54cd46a32e52b/u65oad7vsfszmfkz5bv4jn1fq8cziikg.jpg","494231":"https://creativille.ru/upload/resize_cache/iblock/e3a/1600_864_0b0035f755077247ad0984ebf218c5caa/4m3xu6c8g1ejgx92sulrfdyxoqdsgzwy.jpg","838022":"https://creativille.ru/upload/resize_cache/iblock/8a5/1600_864_0042c43c5610660e784ea368cde1d6d62/75lccnchybd4zte5dt4a9vsf3jev9xc3.jpg","264527":"https://creativille.ru/upload/resize_cache/iblock/3bb/1600_864_0e9477f5a8f48e95ec8c270f9defcc517/25mnwxiycp4pggq7726aeq0orrcbp4jw.jpg","075001":"https://creativille.ru/upload/resize_cache/iblock/761/1600_864_0fd90a45914db126395fa8e9138af1edb/lcav0qltsafs7ojw8urfxyllezsbvrw0.jpg","264806":"https://creativille.ru/upload/resize_cache/iblock/0c5/1600_864_06a16c262921ca81d2086ed8713cf816b/cia90338ab0mog8e18k2ts1xo35k6820.jpg","442401":"https://creativille.ru/upload/resize_cache/iblock/6b7/1600_864_0e52718037ac1704eccf74d8c925e4d58/le1tl2esu0kvh1hrehd6m3e5h7910vos.jpg","078323":"https://creativille.ru/upload/resize_cache/iblock/070/1600_864_014751b98a4af7ff4c697ad93c6bed732/8xcioeb0hemi2z9yrr9140mmrmfj17nk.jpg","830839":"https://creativille.ru/upload/resize_cache/iblock/e6e/1600_864_012e2129c93abe924eca30b9fb30d25ad/xh64lvatsmorvhyuu1hrm52shrrv3bms.jpg","074012":"https://creativille.ru/upload/resize_cache/iblock/92d/1600_864_0b8fcef0e67c58499aa44816ed805b4e3/1h33hh1g9lzwl1q3hs7l4bwqn0l2y2hl.jpg","900017":"https://creativille.ru/upload/resize_cache/iblock/41f/1600_864_009e9da8f400d8e7667f2e6e19998b094/6zk6e5sddp35ink98fx6u07p2q9k4f1d.jpg","172004":"https://creativille.ru/upload/resize_cache/iblock/7f3/1600_864_07a03379ca66570292dc0719b320f443c/abkcdbty9mxl6r634l1l7jmvv6y8y5lf.jpg","429105":"https://creativille.ru/upload/resize_cache/iblock/78a/1600_864_050ce7a31a93580cdb67fda5ec0090398/dtve3okw3g9epebutnruet39ethbrafx.jpg","259105":"https://creativille.ru/upload/resize_cache/iblock/739/1600_864_0414ea9941d25922a2d320cdb4dd546ab/68oiutnrazuqyv122n6z76kb09d0pei5.jpg","442004":"https://creativille.ru/upload/resize_cache/iblock/90c/1600_864_017731a6e21212d54aaf5f12318d9fed4/90cb3f1ac3def47f1d0d61abd8ac3c55.jpg","203216":"https://creativille.ru/upload/resize_cache/iblock/4a8/1600_864_0c233173012c9a399903edbe9bc401e67/6l258ftlev1s3nfi8rqckj4bcjaxyyxf.jpg","264506":"https://creativille.ru/upload/resize_cache/iblock/e9f/1600_864_0ab7cf39a400239dfe076b95067893085/izbz2qvqkiylukuprn44rxi2dtrb9ir0.jpg","494501":"https://creativille.ru/upload/resize_cache/iblock/c83/1600_864_03ba16d637a68c2ee618e91001737bd3a/vlpcn5epk53zv27wuf5bac4vfsa1wkce.jpg","080004":"https://creativille.ru/upload/resize_cache/iblock/083/1600_864_0863f1c3c81114291b6138053c43de042/no2a38s4kx511ubrvoivnufuske79vah.jpg","059202":"https://creativille.ru/upload/resize_cache/iblock/ca8/1600_864_0217fc94ee6b25ba92dc8f6a9b7f3c108/tvnwqkvs6oiexvsjrpn9hf9sput7yjff.jpg","830802":"https://creativille.ru/upload/resize_cache/iblock/71f/1600_864_0242d58858f703c705a13d61896985ca7/ouq6t1ijnh2s5jdm1zavmnknc2m2m4hf.jpg","266203":"https://creativille.ru/upload/resize_cache/iblock/b9e/1600_864_0d619088e9925ecf9bba5b6b7b05dd6a7/3wp2r10hi105jykgo139aa4p0wlgcw8f.jpg","079823":"https://creativille.ru/upload/resize_cache/iblock/3c5/1600_864_0118558da1c7cc4a7bfef187618acc3f1/2er7x1duoioq93wgips5ak9no81tzh88.jpg","082516":"https://creativille.ru/upload/resize_cache/iblock/ac0/1600_864_04b385f3b09825d800eb040ccc63a7989/0egof7x76bq3xpf114rjlnzt80hei39v.jpg","092205":"https://creativille.ru/upload/resize_cache/iblock/f5e/1600_864_050728633686b25025c4b1276120a9451/v5rawf5kfvwnuv2x3zab9ve0x8ad6ssg.jpg","476001":"https://creativille.ru/upload/resize_cache/iblock/598/1600_864_0f9f4731842ea8db5847fc7b4f8fad0ce/598620586becdac53ec9989825768d8e.jpg","494603":"https://creativille.ru/upload/resize_cache/iblock/edf/1600_864_011db1ee0c68203692311c3a80507e41e/5dgsshc68qeu82qw1ozddzjjohcp5nmx.jpg","266505":"https://creativille.ru/upload/resize_cache/iblock/e1a/1600_864_0defdcd42b16755274462a0d24c64cdf2/kgtn7lh1xqw4d12jpw3j01n752v2j2kh.jpg","275228":"https://creativille.ru/upload/resize_cache/iblock/f28/1600_864_0ff6f3276d00c65bcae8780be2fc2c368/5p685if30s414h86no204t1ro2dc2z1f.jpg","071018":"https://creativille.ru/upload/resize_cache/iblock/fbf/1600_864_0330aa8f6f3998cd5f74756a6537f73da/uwrc514j5iy3nq011h6qm2s65xiacimn.jpg","811001":"https://creativille.ru/upload/resize_cache/iblock/7b5/1600_864_03812dde52c85a94c2092ee2b4df07198/1qutq47mz1cpzyjbpy6jlq4u8e24qb5w.jpg","237004":"https://creativille.ru/upload/resize_cache/iblock/c38/1600_864_042ebe073acf656793222cb366befe3a8/sb24vdhgjc8tuvzupwutk5rgraznlnbi.jpg","071505":"https://creativille.ru/upload/resize_cache/iblock/a7c/1600_864_05bd02fe22ce30ced8e53e6d4428ff310/5t7vr458zpzuf5vfdf63iufqgkctatyj.jpg","498002":"https://creativille.ru/upload/resize_cache/iblock/1b3/1600_864_0c1fe89580e01867c125232e51ad4af9c/zkugiq22ku2m7pxojyfkks6ffq2gesi9.jpg","066106":"https://creativille.ru/upload/resize_cache/iblock/788/1600_864_0018d85bbb02a5e25c242bc3607450abc/xuvkcqhnilplnmcqi4eadjh84ppf245f.jpg","073002":"https://creativille.ru/upload/resize_cache/iblock/54a/1600_864_0f2aac273b11b9814fe49dc5152a05132/zzt17tpbpx1xoc7z7o2mocj31mirdkgv.jpg","083401":"https://creativille.ru/upload/resize_cache/iblock/42d/1600_864_0748e35a4241f9db1336ac9416955a664/mctvfde4i2m7ifbgf5z1xic506tcijv9.jpg","162505":"https://creativille.ru/upload/resize_cache/iblock/e98/1600_864_0ab32e6de1cec44e3121cd955bdb4fadc/5ofjzzz1ri86ph0hvfvetuyb4luvbe9h.jpg","123007":"https://creativille.ru/upload/resize_cache/iblock/782/1600_864_00ba971f5f95e50c703aa48960d8d626a/x9vyochljd9edgg1ywymqtvkefkrg0bn.jpg","830825":"https://creativille.ru/upload/resize_cache/iblock/b75/1600_864_040ece149d0b6d17b0a3a5a5ee64d4256/aqf3n48kzr2br8bodyg56iykt34aw40m.jpg","415306":"https://creativille.ru/upload/resize_cache/iblock/071/1600_864_0a988190aa6afed9e6ebe65ed839b2ede/9nt1xadacnxvc5z1b6adbg78u03who6m.jpg","494011":"https://creativille.ru/upload/resize_cache/iblock/c3f/1600_864_095577439efa590f0ad7f2ebc2ab413d8/3beptlhstjbr160vk85eowtf8i5ghpey.jpg","490002":"https://creativille.ru/upload/resize_cache/iblock/4de/1600_864_0d4d844d6ed446c951e5411b4cfa00a50/4decf797a5cd57540572f639f842a15d.jpg","051003":"https://creativille.ru/upload/resize_cache/iblock/8b7/1600_864_093721143d4d8fa0b622c26f0a72fd437/4gpn3vi4a86x4b8i8n0hs404fewjlau0.jpg","079245":"https://creativille.ru/upload/resize_cache/iblock/711/1600_864_0e8c32a46a844e70805198c42d1737ab1/65apw6y3le8kv1gg71r334yuim9aa763.jpg","837315":"https://creativille.ru/upload/resize_cache/iblock/7c6/1600_864_060f11e6a240387e988a307faf7e8359c/h1vuuwsv9f3j1wwxsi6xbeb03a62vwcc.jpg","260610":"https://creativille.ru/upload/resize_cache/iblock/af9/1600_864_0942aa51841af0e382c652e48a6c0e866/5gz287gpq0be5xquhg5ib09tbae518y3.jpg","207700":"https://creativille.ru/upload/resize_cache/iblock/131/1600_864_0e66c734241b0193d2ba710fbdf55a12b/fukrj1cibmneolup6uij233pfpk4y2nn.jpg","811735":"https://creativille.ru/upload/resize_cache/iblock/7f2/1600_864_09c73c0eed33dc675b3a3f824a72ff22a/t2ubztfxtcyip8o4wu7fu5loh5ii8mxi.jpg","050706":"https://creativille.ru/upload/resize_cache/iblock/b91/1600_864_0c35a929879b703ec23b865e3f36a2137/kc2wf42r5t1dw84s2f0ggxmss9m3r5ns.jpg","424601":"https://creativille.ru/upload/resize_cache/iblock/c3e/1600_864_0cd6e234507043d9cb8bc428487861c1c/i648bth9skxche72hr1nc8ra0yf92jyp.jpg","163005":"https://creativille.ru/upload/resize_cache/iblock/9e7/1600_864_0ca003d541dacf034c8b93bb159cb432d/anuxhsm9s88jxauh6aud1u931xru64uq.jpg","054210":"https://creativille.ru/upload/resize_cache/iblock/ccf/1600_864_01b2ffda6af2b9264468e7213c4d38164/lpzqj2hp4ny1vdno0i5gqjxqltfc30as.jpg","054203":"https://creativille.ru/upload/resize_cache/iblock/83d/1600_864_029c1c2be00389fb5005821fb122fba8e/ubw9gqh76zitgt5porc1fmyr0kaki0vy.jpg","083616":"https://creativille.ru/upload/resize_cache/iblock/a73/1600_864_0d3ebbc89a7885d4ebb45103c456c8191/64660n195oivahw6iqs9emmi4qw8odu7.jpg","422351":"https://creativille.ru/upload/resize_cache/iblock/014/1600_864_0d6ef67a26073c7327aefbf2a355e31b0/uw1i7whgro7rk7wc92kj4mmcpj4pfi11.jpg","838024":"https://creativille.ru/upload/resize_cache/iblock/3a4/1600_864_0e53c97440bb89e8f551ccce08f3e081b/zdbd510c8gdtg1nl61algcudmdjth8mv.jpg","277820":"https://creativille.ru/upload/resize_cache/iblock/791/1600_864_0c38121a3421c9f19f93aa1f093b7c65f/c9bfcsdffnoxda4stb932n3kinuucxoz.jpg","837001":"https://creativille.ru/upload/resize_cache/iblock/37b/1600_864_072803bc0ad5853984b9ce1d397d02f3f/yrffgsgxcydcu6e7fjbimtl0rygcq0lr.jpg","065003":"https://creativille.ru/upload/resize_cache/iblock/ccf/1600_864_06a5bf574fde5f7551331f989a3a3f950/w6wq3p952uplq0m6b2vdnjr5jv56boru.jpg","162154":"https://creativille.ru/upload/resize_cache/iblock/38b/1600_864_0a843739ade24258dd37a8a7ba68ac5dd/t1t7hfivi2h638lcs6xmu0nbmxk3mdkm.jpg","077515":"https://creativille.ru/upload/resize_cache/iblock/08e/1600_864_07b5c56f841a5d40642abe457e8901f3c/4xq3rpt08ewvti5qj6p0b73h3xemezyl.jpg","900010":"https://creativille.ru/upload/resize_cache/iblock/1f7/1600_864_0c6f892e2a1d26088ea4d88859e44a11f/75deq1jlagfntxc4itypqmkhzyutsrfx.jpg","266215":"https://creativille.ru/upload/resize_cache/iblock/2ba/1600_864_0c052f3abdd9919c6f182ef116f78f400/eb50vn8raah9e1hbucbkbir1niqrclc7.jpg","077233":"https://creativille.ru/upload/resize_cache/iblock/fb3/1600_864_0669d0457f2c835392842093dbac70bb1/b5lgorgwqwsktl473cjqcak1kn9ae1r0.jpg","062505":"https://creativille.ru/upload/resize_cache/iblock/849/1600_864_09e60db1fa5a7011342da941b26218092/qx8gfrglvpj6o4j3ya2civiyacejnld3.jpg","830931":"https://creativille.ru/upload/resize_cache/iblock/02c/1600_864_0ef41df649c835327fa02d82a6d495783/fbrkhgycz26cqo6o8sz019gp7ern01mz.jpg","829010":"https://creativille.ru/upload/resize_cache/iblock/a7e/1600_864_02ca9537f81f81e0d364fd415ebe3a857/sly9lpvu31tji0cmqo08vmez8cjo9tjj.jpg","852021":"https://creativille.ru/upload/resize_cache/iblock/d94/1600_864_00e2e0538fd2ae6bb02b43027403e626b/8fsy4tzonift8b6ssbum5hr44jmzce5n.jpg","830132":"https://creativille.ru/upload/resize_cache/iblock/5fd/1600_864_03dbbca75ed4bde08700b434de8148403/rq78pd9r7mmf5v6gxcnpx220br0qlxfi.jpg","066001":"https://creativille.ru/upload/resize_cache/iblock/8a1/1600_864_0f8bc0e2c64f4b4b77b63d675e178c59d/22g705lxbvr0fby9o33qfvzs6vjrful7.jpg","423008":"https://creativille.ru/upload/resize_cache/iblock/276/1600_864_0d0836b48f23f700c02ed26a1d021e2ee/k2w0c236ckg3wstgtug31txc1dbrmafw.jpg","510501":"https://creativille.ru/upload/resize_cache/iblock/5d6/1600_864_09c9eb6e820a3c7f69f983130668a0958/n48v0wp8tq5cjbb8t5yemmihj7i1ricj.jpg","079103":"https://creativille.ru/upload/resize_cache/iblock/5e1/1600_864_09d1b93cb02921b5594bdf50e4fc850b9/qavjgogue5zh3shvzt9zdqti0j29k7p5.jpg","082502":"https://creativille.ru/upload/resize_cache/iblock/8dc/1600_864_007eeb2238a04d9c9fe426b7ce8a8a94e/znrznnn7qqi5485balj4l2abdp0658sj.jpg","207601":"https://creativille.ru/upload/resize_cache/iblock/81c/1600_864_0aab5ec87ddb5ce34318a677ac02e5f03/algmj6l3lpizlo9heb8vh3i6ndktiddj.jpg","251203":"https://creativille.ru/upload/resize_cache/iblock/61c/1600_864_0576b61e5b80f599d01dc98623a514ff3/fziis71tazrkb67j6zsyiq0csyek8tqh.jpg","828334":"https://creativille.ru/upload/resize_cache/iblock/755/1600_864_01b08ac4593f782c950ee62d7f5701738/lfg9ngav4ftw2key6g1hmppi6yxc5nmz.jpg","256011":"https://creativille.ru/upload/resize_cache/iblock/84a/1600_864_09316744aefe8f9bee27e6975a1772203/qf8525ccshpxlau8wex5c96dpqyv5uk6.jpg","122031":"https://creativille.ru/upload/resize_cache/iblock/9f2/1600_864_0aa4a957430886f17dcfe591db749d00f/m5uekz8q44n69r9my9y1b35l1onn7kwa.jpg","165608":"https://creativille.ru/upload/resize_cache/iblock/c77/1600_864_0c6723b04ff623f40c866e177cb344666/jgd3xb8iusrdel1dfrn6d67cxdov32rs.jpg","837008":"https://creativille.ru/upload/resize_cache/iblock/83d/1600_864_03b3bbf0a00e45e745292518046fe5d7e/90d0xpiczpmtpkzcdq7z590gcnrh8xbh.jpg","458224":"https://creativille.ru/upload/resize_cache/iblock/7d9/1600_864_0a073edb709f4649387e991c7fa5e9bf5/2kxwr1sg1946qnmy3gqdsh9om3espc7e.jpg","810804":"https://creativille.ru/upload/resize_cache/iblock/047/1600_864_0c671fae9526573ab3a10071411e9f386/gbvqxmiw1urrxrp6c59uilbdc7m6gd18.jpg","811110":"https://creativille.ru/upload/resize_cache/iblock/a65/1600_864_0ce24cc2182c94ac37665494be693c814/keci2diutfnurknp55bkfafxenwxakxh.jpg","361501":"https://creativille.ru/upload/resize_cache/iblock/92a/1600_864_07fedef45a745aa07157f1a7994aad49c/hp95tstsvc178svoulkkrcylzobc71jy.jpg","162155":"https://creativille.ru/upload/resize_cache/iblock/152/1600_864_00510794544923b72903fc261ed78cff8/e4mihxm2be7uleohwjq8m5rno1vn1fb9.jpg","820112":"https://creativille.ru/upload/resize_cache/iblock/ddc/1600_864_075a60911d4f68058caee76ea8bf12d1c/b2vdnkv8x7iboxauefh5hds3rw7m9hm8.jpg","441313":"https://creativille.ru/upload/resize_cache/iblock/a4c/1600_864_08d4586d920bf3b64950d7bcf4a1f1b89/abcgkni34h88tjadtfrv924b3dcborgv.jpg","079710":"https://creativille.ru/upload/resize_cache/iblock/684/1600_864_00489b1b8cb9692ac022e7246a7a2c603/tqqsbkiqvygvvegxcw0gsyvvl06si65l.jpg","837101":"https://creativille.ru/upload/resize_cache/iblock/651/1600_864_08d2352348489b70455a705a2322976db/gdyc71cp1ukjw3me38cmqmot6jlnilxm.jpg","828036":"https://creativille.ru/upload/resize_cache/iblock/3f0/1600_864_0c99b06104b5c2c07bfbc594214c26536/cthe29od32lh8lxet0kyyuhh1pvveda1.jpg","204503":"https://creativille.ru/upload/resize_cache/iblock/7b3/1600_864_0dc94529d96365bc37b782f469244234d/534qel9c61ngs1ecxxang3l113yxpjaw.jpg","830504":"https://creativille.ru/upload/resize_cache/iblock/cde/1600_864_08662fb75a685730116ab3ed13a38d726/iiq24p7p5h1np51m10tfgm7ag9s7i5aj.jpg","381055":"https://creativille.ru/upload/resize_cache/iblock/dd3/1600_864_05cbfabc7f17928db2324f73bbcb81ebb/ep734pljs9vcywruhfmcskvtr3ylem42.jpg","380902":"https://creativille.ru/upload/resize_cache/iblock/cee/1600_864_0516b00dc720ce7ce0b5f8b2cd1960b97/hdr8z1th29s6dx8zjaayfnu7duc6hsdv.jpg","277029":"https://creativille.ru/upload/resize_cache/iblock/f9a/1600_864_08e38bede069c8daa3ae86117db7c98d1/1yx49sddzcm1nhpe0manmv5iie4bl2tn.jpg","812011":"https://creativille.ru/upload/resize_cache/iblock/06e/1600_864_067af6f481d2054f2d7b9d11266fdaf4d/iuq2z9xsfo0m31s0ek1uj7eqegf1e0nj.jpg","064020":"https://creativille.ru/upload/resize_cache/iblock/8ef/1600_864_09ae5263ee02bf1726c3b95d1b84a4dae/dy5lp1xyyqve4mr017kxwyg5ixm863rr.jpg","066124":"https://creativille.ru/upload/resize_cache/iblock/986/1600_864_065a22df872ccb2ba7c90421df4dc528a/6r1a3tzum1avx25e4nws83uikxlg9jue.jpg","837301":"https://creativille.ru/upload/resize_cache/iblock/c6e/1600_864_0c6e6c8723bad7d147f2c31ca6cdf3f57/zwat05vy7g88eh3yfivrbnvusnqbvjd4.jpg","900022":"https://creativille.ru/upload/resize_cache/iblock/05c/1600_864_0a0e5fecd77ddb1e4797803a73348d5de/59897q0htpniz4gd53gg7i0jcqsnxuw0.jpg","811105":"https://creativille.ru/upload/resize_cache/iblock/4a8/1600_864_0c32dbf49a1adc9dbcb878418536c7496/frm4udwj031f3epky4nh1ir73wkfrn3y.jpg","366018":"https://creativille.ru/upload/resize_cache/iblock/403/1600_864_0cf26245521d0889d16796830e0785a37/hsvow73mm1w95gk9037m5231iintqn41.jpg","370109":"https://creativille.ru/upload/resize_cache/iblock/1a2/1600_864_00f13de633a00bc5665f94b7d68f02cec/l7rrwp1qz3mt0l4n88hjx23h35hf6v0z.jpg","381028":"https://creativille.ru/upload/resize_cache/iblock/6f0/1600_864_022211087f31dad695d3395b0db168227/63sqc3zjwajp92s2rkqcqlngvywcoznn.jpg","079327":"https://creativille.ru/upload/resize_cache/iblock/821/1600_864_028c2528bf513a689b28cf017ed6bacd7/7qgk0rkubmyug3jaz2hahzc67lzsr289.jpg","079326":"https://creativille.ru/upload/resize_cache/iblock/824/1600_864_0a442299c1a364512ccc42d11ed495534/nf36c0zyf2qe35fe3h93amaawqg5o947.jpg","080028":"https://creativille.ru/upload/resize_cache/iblock/39a/1600_864_02378f73ac54359a0321f43a62682a46e/n2eeh8oir8hq8qrgrfvnixipb3v3u2lh.jpg","370104":"https://creativille.ru/upload/resize_cache/iblock/bda/1600_864_02b73cf2632f13dee93f952f940a12f1f/huo1pk8bylxvdo1e3b3s07euvdxlk1zr.jpg","381004":"https://creativille.ru/upload/resize_cache/iblock/e76/1600_864_0dd684c0b159f7d6cc92b534fe5f41722/kyi55ipfzk9vq3cc1qsvuun896hhlu44.jpg","850234":"https://creativille.ru/upload/resize_cache/iblock/ec2/1600_864_0736cb957b7dde357f72e0634f5a85031/sodaa4jo9sm0ny2rdtciziopxhzpp0ax.jpg","079311":"https://creativille.ru/upload/resize_cache/iblock/0b4/1600_864_0ae7151b6ac16192d1aa08a15ff9819c9/otf3fetxp2bm68vit5zlqh2idjbbpvmc.jpg","370103":"https://creativille.ru/upload/resize_cache/iblock/ee6/1600_864_01b44d75c522815a000566a89aca348be/ih7lgzutrcbvvtjuwirmt6c5upw21vsq.jpg","811023":"https://creativille.ru/upload/resize_cache/iblock/f54/1600_864_0cdf3bb038f58270cf689f474d10778b7/a3q2nsl6vl8grtp14uch5k0wpobyg06u.jpg","264844":"https://creativille.ru/upload/resize_cache/iblock/7f9/1600_864_0/fhgpcfckaqhuuo966ksmfh8ok38b8q36.jpg","490203":"https://creativille.ru/upload/resize_cache/iblock/c04/1600_864_0a862024a958c777f8681852d3dcbcbc7/3ooct4mrrszvyvpa3bbm9no76z7w6f77.jpg","510507":"https://creativille.ru/upload/resize_cache/iblock/dd9/1600_864_04614a49f4797b09dbc1e0ada323e1aba/n7lipt9644uilk3jiofiia63j3vjvoev.jpg","264801":"https://creativille.ru/upload/resize_cache/iblock/b36/1600_864_0/d7x6gs5y42hgk33zld8eqlq2y5xbsc29.jpg","381036":"https://creativille.ru/upload/resize_cache/iblock/abc/1600_864_0838882a967f1103418f0ee6c40c09d7e/wgo9v7q04u6yeh4vinbs5wqb2ssaknap.jpg","445001":"https://creativille.ru/upload/resize_cache/iblock/b4c/1600_864_046445cbf549276d65ba19c297f3d0902/n22qotjo1d6z07oivrzvhj8lnyj9h118.jpg","062504":"https://creativille.ru/upload/resize_cache/iblock/0a4/1600_864_0f5edf81b3853be07f21ec1250b4b0ee5/1vphfioihc1zn4pogcu23zkmw543wkx3.jpg","811901":"https://creativille.ru/upload/resize_cache/iblock/6d0/1600_864_0079ffd2828aa1a08eb8004aca28c41ec/0n4svb5cir8xp1un1j1pomu8v28hjptu.jpg","837321":"https://creativille.ru/upload/resize_cache/iblock/472/1600_864_05675228093f22c840199eb86f5029c2e/gkynoscizjv61aqpwo39ozdvsi9qgo1l.jpg","062503":"https://creativille.ru/upload/resize_cache/iblock/cd4/1600_864_04f6e14f23a010af04c6956c808c36e26/2q8j1q2056byhnnqlnea6w0iclfr2nuz.jpg","050703":"https://creativille.ru/upload/resize_cache/iblock/55c/1600_864_014729a89684e37da70f1f4919d468abd/f60je95z4c8fj146lwusbd1i501x2w7r.jpg","522110":"https://creativille.ru/upload/resize_cache/iblock/f2e/1600_864_0a1662821438e72a1366da4cee3f1edca/jfzlryup771uq7ckychv7gpl6p1z3dk4.jpg","165516":"https://creativille.ru/upload/resize_cache/iblock/9d0/1600_864_0edc8ca4c0e4c47eb59c0113b6c2b5264/wj2v7n6nt3y6nmcb6i9xjxmklhnlo7qr.jpg","381012":"https://creativille.ru/upload/resize_cache/iblock/35a/1600_864_0919ad6876f76d40f3bbd84d1630619bf/i275xu3ckcdda1205vkmlfh6p3tdzawn.jpg","079303":"https://creativille.ru/upload/resize_cache/iblock/693/1600_864_0103f10ff9822880e56e81991c0e05041/ex4heeyjc4214lfap986rl8ya3b5opzn.jpg","828210":"https://creativille.ru/upload/resize_cache/iblock/b1b/1600_864_00225ee310b76fb007bbf0a9e15e40656/yzxr6wla1zben7k35y962zd29b4rwdjy.jpg","811104":"https://creativille.ru/upload/resize_cache/iblock/5b7/1600_864_06134a6d40828858dbeb557d372a6b6cb/9gc0kybm16hgyfi2v9u3qmi1kw4v6gtt.jpg","828031":"https://creativille.ru/upload/resize_cache/iblock/5b1/1600_864_07c5b21061a5b7ec3fb7fdabb38bbadba/s0ugc2h6t2rdcuzyqhvl77lbtbtrfkjw.jpg","366002":"https://creativille.ru/upload/resize_cache/iblock/e26/1600_864_044cdc065dbb009f31635f298bcc32d56/8gbx16t6lle0izwtj0xyvh94g0v4k7et.jpg","050708":"https://creativille.ru/upload/resize_cache/iblock/f43/1600_864_0810f5081e002de77db88ddbe736ab9b0/ue9jwn62r5r7k9azra56soho6ns8mje3.jpg","832505":"https://creativille.ru/upload/resize_cache/iblock/5c3/1600_864_09d1aeea1651fa6f1ed5400574eeeb40e/gv5ad8qngkjubm6zw7besvdykqdbjq6w.jpg","257107":"https://creativille.ru/upload/resize_cache/iblock/ffa/1600_864_04c5efdea1830153a39f3fd2c92e9432a/km3e65otqzkag2fqax3777xmztjylzzp.jpg","850241":"https://creativille.ru/upload/resize_cache/iblock/77f/1600_864_0bace595df6a6247a977fd6b2da36e934/ja0ofqiyp9lrc6w2fckgf85rn64w77gz.jpg","837305":"https://creativille.ru/upload/resize_cache/iblock/9d3/1600_864_0a458a4daf2864f9092b8b772e70c0eca/xdchikvs6ucqweccj0lv5xjz2pjvc5si.jpg","370116":"https://creativille.ru/upload/resize_cache/iblock/aad/1600_864_070ea91d8915f8d99cf8ac901acb5dcfd/05le5os2bw522ekkt1ab5ym12lyf3ebj.jpg","066126":"https://creativille.ru/upload/resize_cache/iblock/793/1600_864_0232aa9e7e9244dca54ca7fb38f700365/sag3iqsbrqm1m5izpdqw584qllpi7c80.jpg","237020":"https://creativille.ru/upload/resize_cache/iblock/f97/1600_864_0b431463c827e0c2a6da221f93bad5735/edktwmy1ctooj66edk37xww04xzqki6w.jpg","423104":"https://creativille.ru/upload/resize_cache/iblock/549/1600_864_0321e932357b523b4a97480bc2286e8d3/d72idbv1kvqedx7fv9wqbm3ib81jwzj0.jpg","460110":"https://creativille.ru/upload/resize_cache/iblock/fcf/1600_864_0c85b822dc193f60cd65f548ea4587db9/tbberfycegowzntxwhj2juwpwuwckyfq.jpg","062516":"https://creativille.ru/upload/resize_cache/iblock/472/1600_864_0762abe647a78b33477b1f91fdb22ad30/1ttvzple4v3514asd0w41cm34n2j3dkn.jpg","850244":"https://creativille.ru/upload/resize_cache/iblock/f90/1600_864_0d1abd1e72f08fd78df246d0328ad6837/zxlkqv12ri3vxyv31wi87jlqh4fdjxht.jpg","832908":"https://creativille.ru/upload/resize_cache/iblock/4a0/1600_864_0b5bb3b4797d544188041e2dc53ef935e/6jv89a5c3jy8spdvv7z76wgo4flmu1y4.jpg","454237":"https://creativille.ru/upload/resize_cache/iblock/9c3/1600_864_0434df10dd8025fdafe4b51bdcd2cebbe/k5fp1muonbz2k4iqa0kczj70qup7dl58.jpg","837509":"https://creativille.ru/upload/resize_cache/iblock/fb5/1600_864_0f5b6904a215beffc32292239fe038ea4/mshnvyon6h5hiq8pb3wv1k7opq838q5z.jpg","062502":"https://creativille.ru/upload/resize_cache/iblock/4eb/1600_864_03487939a3209aa5995e44c04461acd0a/fst36tboh33qg4ujs1km0tho05at1vcd.jpg","254001":"https://creativille.ru/upload/resize_cache/iblock/6f6/1600_864_0216ca3ededf018eaf1d4f721ce55fe25/e0pk7m831gtcunrglwjfedzij0th7o5j.jpg","209005":"https://creativille.ru/upload/resize_cache/iblock/1ed/1600_864_0a459826b3b4459ed753ac67021a6323b/1sb2s8f1tyd96mmasi2qi8f4nne5vqi9.jpg","900014":"https://creativille.ru/upload/resize_cache/iblock/1a9/1600_864_0f8a98cc0d10f471349fb66180a651bef/q3trk0227vfz7n2uel2lt5lz2o85zsns.jpg","381034":"https://creativille.ru/upload/resize_cache/iblock/e57/1600_864_0d90e9e0d254d19c61bf43c3ab3e11a6a/a7ki279hqxbyna41u2ndhe9qvquluo6x.jpg","817012":"https://creativille.ru/upload/resize_cache/iblock/1a9/1600_864_0e35d185b7643a725a0015f458860cf62/mu2k1x668w42r9noconge6it4dxx40lq.jpg","162010":"https://creativille.ru/upload/resize_cache/iblock/259/1600_864_0132a19b0dd0bbb4dbfdab06e6cd78911/jak9shwzy5lkk27b4zohc40pqmsxtjv6.jpg","259223":"https://creativille.ru/upload/resize_cache/iblock/966/1600_864_081bbb60d35ec082c77a1aea434957edc/51k88iogb5o3zttbfjysfuficopr1zci.jpg","079301":"https://creativille.ru/upload/resize_cache/iblock/670/1600_864_02c77ebe99470a25723dcdabddc5ae2b5/dnecfgddyf6t0zivdr07kt0ppvkp4jyf.jpg","050701":"https://creativille.ru/upload/resize_cache/iblock/6c4/1600_864_0768bb78a2e3e901e4c142cc4c4b58069/ejzwkz8cpq5quug1lpti6dlm1fw60shv.jpg","257022":"https://creativille.ru/upload/resize_cache/iblock/69e/1600_864_0ae348904a266508da4f381d39ce430be/98emi7c0i1txg83f2jdd4kqwwx0u3bnc.jpg","380928":"https://creativille.ru/upload/resize_cache/iblock/f2b/1600_864_0f147e0f22c2cada11eae181b3a5ce3f1/eln1kwa9kj7b3wy24l1ituxy4h6qypp1.jpg","163619":"https://creativille.ru/upload/resize_cache/iblock/f91/1600_864_0f1c6d134b6ab6a5cff054b3abc002d73/hmgx37x7urkx9arhm0dkn39i2yy579t0.jpg","852111":"https://creativille.ru/upload/resize_cache/iblock/ff2/1600_864_00e500a20d98ca9b16061fd6b0df4c05a/zf8ql0j6ubxhqbpas43uxtv2f1uw8sin.jpg","811626":"https://creativille.ru/upload/resize_cache/iblock/b9b/1600_864_0d3cfb08db690617130d549c2f4d5f2d9/6l9g2r3cvmrcfyocg60c27amj1mszyr8.jpg","079017":"https://creativille.ru/upload/resize_cache/iblock/cf6/1600_864_0e90af3fae8db0d2ac2793877ab7458ad/cgu35tunzwxzi9sdxgxevoz6lfn5vghs.jpg","163604":"https://creativille.ru/upload/resize_cache/iblock/c5a/1600_864_0882599f8ff6822dff87a637ef57e5836/fcctyk4uoub8qn2p3h7p6fh7011kj0sy.jpg","900009":"https://creativille.ru/upload/resize_cache/iblock/0e0/1600_864_0ead78286be3b33e948e6dfac6402fe57/humyfaeqbevtjzc39kmh2xbwrgcogshz.jpg","380929":"https://creativille.ru/upload/resize_cache/iblock/14f/1600_864_0a4c7e0489bc3b7e5c04e3ef5b87cd95b/29q7cen32ujryf8sswqtnpo4waqbwoh5.jpg","075203":"https://creativille.ru/upload/resize_cache/iblock/508/1600_864_058603265aaff6838e60ab69f03fee484/mmsw046ekewyq5xw6w5zp8sl1cs1pxsy.jpg","292001":"https://creativille.ru/upload/resize_cache/iblock/d9a/1600_864_058bd469a9af3f68cd71661b5bb441f45/e663z7dp8y7fee5pthnsctqnkeayb2gm.jpg","259107":"https://creativille.ru/upload/resize_cache/iblock/490/1600_864_0ac78d30aa6c58f30ef4cfc9bbbe2f983/2ap3tp55gz9k4n8vrs9vzibmt07dz37v.jpg","277021":"https://creativille.ru/upload/resize_cache/iblock/f2a/1600_864_0c0fbaeacf526e71880f8a911fc0b9fb7/snxlb6wg492rhmtnjuudm2g19vpys4w3.jpg","832924":"https://creativille.ru/upload/resize_cache/iblock/faf/1600_864_072c83c6ee8c967decc30e4c7c92285b5/ym25ovsrpyho09mkpu0lbyk864kg6i6f.jpg","830545":"https://creativille.ru/upload/resize_cache/iblock/f03/1600_864_04c8020a2b5dcefbea87d39d22b3c5bed/sg3dbj8a20r8488rzwtjnva1a0im1d0u.jpg","838027":"https://creativille.ru/upload/resize_cache/iblock/b18/1600_864_0cf8553a19883aee7f9dfdcd321078ffa/ed4lxllpvvs297opj0ktgjtn13af732k.jpg","458030":"https://creativille.ru/upload/resize_cache/iblock/cfd/1600_864_09e26675dd2426f97b92874a63a2a26c0/73y731jhqc6at0m9dl7tk0lnwx7h5v92.jpg","264804":"https://creativille.ru/upload/resize_cache/iblock/1c1/1600_864_0/9t79arrp6f146aetd7htzn8zpig8jy7f.jpg","853305":"https://creativille.ru/upload/resize_cache/iblock/f76/1600_864_05a45811724322df725699efec321d094/fyiwv2knx23tfphfgyroffhbrxr9n8fp.jpg","366010":"https://creativille.ru/upload/resize_cache/iblock/7cf/1600_864_0727fae9425caa29bcd910e792aefa10f/xyoy1s3b81od3y11pcrppi3hfruo7ea5.jpg","900013":"https://creativille.ru/upload/resize_cache/iblock/1c9/1600_864_0af6778883d8bac21e17969c867ed7797/vy3sdrb3o621n48uqiennb7z0l8cwljf.jpg","080011":"https://creativille.ru/upload/resize_cache/iblock/aa5/1600_864_0edb6bfd7adfd14dae2ae916bbbff19c6/2gyetme68vnb1bdwt4685thxgm3by0al.jpg","381021":"https://creativille.ru/upload/resize_cache/iblock/342/1600_864_07cfb112b37964c9d36b3135987f74839/99drk1akanlt6zj1kac7bhl4imths794.jpg","380910":"https://creativille.ru/upload/resize_cache/iblock/c9f/1600_864_0176a6ada1b2eed3f94c890640617d6e8/ese6ulc4e3q81zdya885xuyt4797s0xb.jpg","400055":"https://creativille.ru/upload/resize_cache/iblock/8c1/1600_864_035f70124fbd4062c06c7946d31ffa041/8c12b8d78038d350c46c82e294388410.jpg","180103":"https://creativille.ru/upload/resize_cache/iblock/aa6/1600_864_086cd7d1b561608003d27af370c86576a/pftc4rc29whoh2hpufqko4fx2iz57s1o.jpg","264842":"https://creativille.ru/upload/resize_cache/iblock/3a2/1600_864_0/6m0ekxyua29na3ugfmen83wpvsj49lnp.jpg","254012":"https://creativille.ru/upload/resize_cache/iblock/071/1600_864_01d7fa969371bc6ced4d7c42469ea063a/jykirv9e1n7ppe33gu4uuu1gdjmy9d1k.jpg","079340":"https://creativille.ru/upload/resize_cache/iblock/74d/1600_864_0457e7af0e3ad37dcb9c8896deb82c1b1/cij635oao33dbhj2wpdld52p05hwr4no.jpg","828229":"https://creativille.ru/upload/resize_cache/iblock/972/1600_864_0d1a3c21e30128d197e6dd37a1617eb6f/n13oiflbzagbdbjnab2pk8iylp3bum79.jpg","162504":"https://creativille.ru/upload/resize_cache/iblock/5fd/1600_864_09b36f3b0d627d560fd99dc48cc83f44b/47ci0i512jbmxmur7r9sywxaf0hd9njs.jpg","829505":"https://creativille.ru/upload/resize_cache/iblock/7de/1600_864_06f1eb56404498875a4ed03fcdafd4afc/o85gjdbghhfh15msagbr44kyoiuu5u0c.jpg","832519":"https://creativille.ru/upload/resize_cache/iblock/39d/1600_864_0041963904d6f5ad0510ec33c0698141c/hgsiuxtubtxqxqdh8c73izze34nafmdz.jpg","457002":"https://creativille.ru/upload/resize_cache/iblock/c5f/1600_864_0b8c1b29842a374f67b1ddf99c8782249/vn6mo0fwy0ndrxybnbsd9o63y3c8ckms.jpg","078034":"https://creativille.ru/upload/resize_cache/iblock/51d/1600_864_0514ed05bdc96c40c9d68e29cee62a36f/zr92mzklv7d07yznsenneo7dcrmhckkq.jpg","831520":"https://creativille.ru/upload/resize_cache/iblock/8e4/1600_864_0a543779a7a3980d4d744ae36eb0f5763/6s4q7qqb2i2daj3cqofz5tzc06kibd4v.jpg","375052":"https://creativille.ru/upload/resize_cache/iblock/1a2/1600_864_0435ec6afac3729b39223a59de9a5feb4/6o5c1agt8cwzy16yarv0ezn9e8fy0k6j.jpg","850233":"https://creativille.ru/upload/resize_cache/iblock/2fd/1600_864_04a7468eb55434d2fce675fe14f7709bb/hh73l62ngb4sdnavnzgic9kalls2s3f0.jpg","361401":"https://creativille.ru/upload/resize_cache/iblock/ae9/1600_864_089c6171abd09d7d560af845fd4903b78/2r7pjb4xlwlrlq6k24l0jii77li8b0pe.jpg","498034":"https://creativille.ru/upload/resize_cache/iblock/728/1600_864_0467c3eca4294330f8af41e534fd03848/x85oyvgdyc34rtdq4whgv1jwc2xns3n8.jpg","423108":"https://creativille.ru/upload/resize_cache/iblock/795/1600_864_0de112dcfc568941464d2c9cf916fb267/vvt5ccw23i8pg9y7bxtpe1oqwz410xqi.jpg","060507":"https://creativille.ru/upload/resize_cache/iblock/711/1600_864_09527f4017dd673226cc4e5bb14446068/tsuzns8dtl0wqef0vl47hsa8r4br2ykh.jpg","061011":"https://creativille.ru/upload/resize_cache/iblock/15e/1600_864_0ad4163a99965fedc486034f004e36ed8/r9gx96jrl7b5e2z503x8a17oav3hj8lv.jpg","054605":"https://creativille.ru/upload/resize_cache/iblock/dc1/1600_864_0761d4ee7bd5eb438bf8e41927856749c/ainls1p9w2bq330ngqlpaz7xkt0vpnva.jpg","254502":"https://creativille.ru/upload/resize_cache/iblock/6de/1600_864_0a8c7e4556a4e174c59f6528e6594c28e/8h2m0zwo8k3qtf6guo69vcsnnukkf1to.jpg","852032":"https://creativille.ru/upload/resize_cache/iblock/adc/1600_864_0a64b99fb8306d05162ec6faa20bcfc4a/4v0g08wqdkyoj1oyfufq1slju0fl6932.jpg","831710":"https://creativille.ru/upload/resize_cache/iblock/ddc/1600_864_09d8c9f9261a48cae4678e9066b7007f8/67aevj3yx33yt4fx2l54i1m9pe6n3no1.jpg","853311":"https://creativille.ru/upload/resize_cache/iblock/e8b/1600_864_0043d46b43d143659d39b49593823fe19/kdm7yjslk8i795wgbvs5g5c7g3se7y4s.jpg","850231":"https://creativille.ru/upload/resize_cache/iblock/11f/1600_864_0e6d11a0a7687d53e32f5c983727c6b2f/jkmv68dc1rkbvjgscdswdf46qwr2p1bg.jpg","852045":"https://creativille.ru/upload/resize_cache/iblock/e1f/1600_864_03171392e557fa809935ea60afd9368a3/2rc2zm2hvs5f583dn411phr9l92was9g.jpg","074008":"https://creativille.ru/upload/resize_cache/iblock/4b6/1600_864_0489bd97a4e4c86f84a477595bc85cbf5/drgbx8cyn720rc3g4lau3kxp5m098m8o.jpg","837202":"https://creativille.ru/upload/resize_cache/iblock/a4f/1600_864_00940bc1c02c341431f787523a3d11605/vo9riw9j0ilg4hy2i4fn0pu3u03rvxy3.jpg","827820":"https://creativille.ru/upload/resize_cache/iblock/4f1/1600_864_01a5bac8fad2cb8f89c37ddb36ee878db/rz5rwuihg8hh1qx5pmychbghevwmvkof.jpg","421201":"https://creativille.ru/upload/resize_cache/iblock/2d9/1600_864_05aef4e001d140515ddbfd0406520ab5b/2d989082ce793d4dedc074b79f4d8ba0.jpg","442200":"https://creativille.ru/upload/resize_cache/iblock/b91/1600_864_05015a9b1dbb787a139683ae9a842be1b/m5mx0mam37bwypc7mvp0wyrn92vj3d44.jpg","491500":"https://creativille.ru/upload/resize_cache/iblock/c06/1600_864_069254d70d96bb544295a919d4b42e224/c06037b4ee128b63a15de6b67aa7409e.jpg","838009":"https://creativille.ru/upload/resize_cache/iblock/1c6/1600_864_0b650e44a0a15d07ea7fe50f091aa2d7b/c809fxfxlwwyghogf1tcu7kgw7rzawux.jpg","066101":"https://creativille.ru/upload/resize_cache/iblock/02b/1600_864_0aa52284b051b26e106327374972350ca/ssu2siow5clu12823ee7bplgjblfds93.jpg","264002":"https://creativille.ru/upload/resize_cache/iblock/9f8/1600_864_04c6d5683c3345c722071c59fe944f2bd/ebkm2a94wtyryc7jd1hsvzx1utwkjbxx.jpg","361210":"https://creativille.ru/upload/resize_cache/iblock/ced/1600_864_096add2b5858142dd3ed8e81fb2a9aa58/gh9whty7rc3v0bxm4fynmtfi54u2avck.jpg","082007":"https://creativille.ru/upload/resize_cache/iblock/9dd/1600_864_0d07cce0cf25d3863973271cbc37c96c9/23ga51j4mx9c9sb7ey184xbf89785q9i.jpg","830735":"https://creativille.ru/upload/resize_cache/iblock/2ce/1600_864_05c8f1eda4a886439eb8058c3251946bb/ybc81d6cm3udsefu90gpjlv92q1c17vr.jpg","811617":"https://creativille.ru/upload/resize_cache/iblock/d31/1600_864_0e8eab36de1e2bfe8c832e2beee462c8e/yfah1dz4dmtx8xt3l35zx7l3ftwm9nnb.jpg","838143":"https://creativille.ru/upload/resize_cache/iblock/b46/1600_864_0364ef5082c25c31c254b08d4d12b4104/jhgp3nhxv1qeolvq3p9lvnxuui61j5fn.jpg","900025":"https://creativille.ru/upload/resize_cache/iblock/88d/1600_864_0ad131337ffea4e6f1a36864696402674/7gtqo5kmqu6ooq2x0zsibni8tdn5fdle.jpg","853039":"https://creativille.ru/upload/resize_cache/iblock/aed/1600_864_0c601aaaffdda8bfab8591fffa4472268/nafx72atlzduibtf2wr54yueodiatw2x.jpg","361201":"https://creativille.ru/upload/resize_cache/iblock/19f/1600_864_03e1eebb19dcb30ca241cde63d7f0824a/r30ti5puumg5alf8ui30lsxmk0x59vc5.jpg","832901":"https://creativille.ru/upload/resize_cache/iblock/8c8/1600_864_0d3144c12c464934fd9e810101bc7e085/b4eekbve2m048h91odlzn2wugtc28cbs.jpg","830002":"https://creativille.ru/upload/resize_cache/iblock/faf/1600_864_0ed4b79402b89f7a119fb2a7cefe8b0ea/7mhdzslc98how1ic9q1yohffgzk6vm2d.jpg","830925":"https://creativille.ru/upload/resize_cache/iblock/2e1/1600_864_079a26dc4b0f68e69c6826bb9330f426a/2si4rgnwd33e0cn4kjgxnf7vf875n54s.jpg","494007":"https://creativille.ru/upload/resize_cache/iblock/02e/1600_864_01c098ba52ffe108ba9d474fbad3099bb/tpzblxxr5sxtyw1ac6hjuy71qtlbc25o.jpg","077381":"https://creativille.ru/upload/resize_cache/iblock/074/1600_864_02f91fd36ecd33e6acf4b8820a549de94/fljk5jka0ol49npu7jrkij0m812tlw0c.jpg","072403":"https://creativille.ru/upload/resize_cache/iblock/283/1600_864_0401bd993ad050202eb762fc311d4ad6f/rtuvhm7jzbnkxteh26omsitke39j697k.jpg","828240":"https://creativille.ru/upload/resize_cache/iblock/f93/1600_864_0cd2e2873a38afafe58481153734da380/ryj4b00hv88ckak1uagdlvb5014kcbvz.jpg","079201":"https://creativille.ru/upload/resize_cache/iblock/fe5/1600_864_05a524d403eea3c83e088ccdaf6ff8e83/8cv9ash04b3a188ejz7ltz0brthh0g3w.jpg","829031":"https://creativille.ru/upload/resize_cache/iblock/04b/1600_864_0cb7f1741d728b7de963e23907a5185ad/perv7i50uiwx1p3r70ephbp1nu0e3ieq.jpg","458013":"https://creativille.ru/upload/resize_cache/iblock/1ef/1600_864_0e9311eac8520b8be1231bebb1f787fdd/w552e32p0ar3z2mpnq2wjd7mskt5nuwi.jpg","054502":"https://creativille.ru/upload/resize_cache/iblock/c22/1600_864_029f48d9c65c8a225361a01a7d16630df/2n4p20y3o3m1am1efeiqi1yqfgzklc08.jpg","814000":"https://creativille.ru/upload/resize_cache/iblock/98b/1600_864_0a10c3b79f1909e6a19003173fa2a10c4/pqse8qah6dtqs2ychbxlq0h5iazyo76d.jpg","831301":"https://creativille.ru/upload/resize_cache/iblock/62e/1600_864_0c762aab0c51dbde471746b4a9bab6176/3pj7075cjw3981ampj6rrmjakfxx2ul6.jpg","361212":"https://creativille.ru/upload/resize_cache/iblock/919/1600_864_0d8d8e51414461039a0706342bacb1417/i6nhjifwlyycykqq6w51gwnh1v01nco6.jpg","063011":"https://creativille.ru/upload/resize_cache/iblock/196/1600_864_05e26a9cd89ce832491682c786409fe67/5egqyvlm3vbokb1yftsd71803dyjdffz.jpg","900029":"https://creativille.ru/upload/resize_cache/iblock/da6/1600_864_04d297d62199915ddc27dc8f10a3599b0/zgj6eol8c7mr0oy3r1oi6qkjr6x5dd0z.jpg","265036":"https://creativille.ru/upload/resize_cache/iblock/a30/1600_864_0597a823111dcead72a5e824f9b0460ad/4v0rwexobogal1slu9whiw0saxa0k062.jpg","811620":"https://creativille.ru/upload/resize_cache/iblock/18b/1600_864_06d8ffe5a1e52b48002d753026d5384bc/9lixnn783y4u9anppzd8btotasykqzpr.jpg","850243":"https://creativille.ru/upload/resize_cache/iblock/9ca/1600_864_0ec60134d6addc491e1d059e48f382f20/ykqajwv9v11iv10o7ibtf11fb741mpfz.jpg","830432":"https://creativille.ru/upload/resize_cache/iblock/2ae/1600_864_0e60d13ab99f07245dcf752291e13faf5/5k6soz62llimr2396aqini4gqih9k8ai.jpg","068015":"https://creativille.ru/upload/resize_cache/iblock/7ba/1600_864_088dee2e12d906ef9f908c919053fdf42/rx1bzigeukt019xnacaixjqrzwzd99tb.jpg","837121":"https://creativille.ru/upload/resize_cache/iblock/884/1600_864_0658f75b14518f21c9190554d4f0a07e4/kaydr5aqg9evqpl0z08q3iy3qeifippl.jpg","820111":"https://creativille.ru/upload/resize_cache/iblock/615/1600_864_03918d454e5b9b80b1f8b9646ad0c5620/4ckr7r5x6wm3fot5r858um2dq9x08lpi.jpg","852047":"https://creativille.ru/upload/resize_cache/iblock/cdf/1600_864_027a47b7ddf189f96251e2f21edd5994e/1swpepknpeih25bb5qad20np6m92r0wl.jpg","275061":"https://creativille.ru/upload/resize_cache/iblock/ab2/1600_864_0e34e18ee6caaff967fc33d58b1f02d60/9i3219ucv5xg81wk7mr047u4sit4vth2.jpg","837508":"https://creativille.ru/upload/resize_cache/iblock/2ff/1600_864_02d80211cb72e65f6f2d51355c8807e01/3x2jjdf8ri9scuzb1yrsftpy3kuckr74.jpg","055003":"https://creativille.ru/upload/resize_cache/iblock/619/1600_864_02e0fb67e423cc74def13e4deb1b5a97d/oy3mysxivazm28jlvijp6m718lqp3ocg.jpg","264010":"https://creativille.ru/upload/resize_cache/iblock/0d3/1600_864_0a5e84c30531378e6fbf59e5f01ee3557/6rqin6kptd44ks59u53i6gay51ybk8y9.jpg","838150":"https://creativille.ru/upload/resize_cache/iblock/d76/1600_864_0d66a54d6dd762137a19597a9b2a2578f/1sv5v5twmfapuosnc5hj0rhtdrvzg6yv.jpg","837609":"https://creativille.ru/upload/resize_cache/iblock/6cf/1600_864_0c9a6304b0d84f26db6efddcb546706b6/ol59v1ryr2a06c4r1h1it5lt4wyf9vl0.jpg","830932":"https://creativille.ru/upload/resize_cache/iblock/6e6/1600_864_013a0b83f915d0146cb5670915519fbea/212401i6ue2moqx2jkbs9a0tx0p0e7hx.jpg","820212":"https://creativille.ru/upload/resize_cache/iblock/7f8/1600_864_0a8950d563bdff3f2595940952aeed0cf/ps4n5aynsbv1t6u9umswsjf2nz779k85.jpg","065905":"https://creativille.ru/upload/resize_cache/iblock/1de/1600_864_0cc88e79fc59d6827a71cb739c6b79a08/jlqfuduelwiid0rnvydgavgb0nk08667.jpg","832503":"https://creativille.ru/upload/resize_cache/iblock/d00/1600_864_08d71b33adc657673bbfbed607075f8b0/4drytu7u1zjx4hu6weu1kn8se6owega3.jpg","375051":"https://creativille.ru/upload/resize_cache/iblock/e2f/1600_864_0aed1e125dddd3333d9ff8b2905b2fb12/1cr2gjp00pfmk0ov3vu27wc0tzh2x7yw.jpg","424010":"https://creativille.ru/upload/resize_cache/iblock/d75/1600_864_0a1d5453341a766abbc2a40abc5970659/b3olg0hlql8323dilqpujs9cm9uvkste.jpg","256201":"https://creativille.ru/upload/resize_cache/iblock/eca/1600_864_0834010170f04bcfe5edfc386c56aa055/lk9x7il0d5nfs33lh1bxux4fdeprfgce.JPG","442404":"https://creativille.ru/upload/resize_cache/iblock/4be/1600_864_08aa6f7068cca0fa670e4efed10c22428/4be46be2265682a658b92dd851d366a8.jpg","838002":"https://creativille.ru/upload/resize_cache/iblock/0db/1600_864_09f5cda02ec1d5b26f7e796e100bca8ef/y03cuzoxsdhwoi5kd4fnw15l9srdem8d.jpg","441025":"https://creativille.ru/upload/resize_cache/iblock/166/1600_864_00abd010de5a799f1049ad46d2091b8e8/166079d7a37219d8ef067967d4c7a072.jpg","293051":"https://creativille.ru/upload/resize_cache/iblock/262/1600_864_04e734186fe9474b39e95f109464d49cd/qktzhb37b8kyycqy1ikgbqosvwlw6gxa.jpg","838120":"https://creativille.ru/upload/resize_cache/iblock/c5c/1600_864_06d51e5d97a49f33fbad17ad32c81e2b0/pe19a6m3kviobpun7jggt9g0ui67n80s.jpg","421103":"https://creativille.ru/upload/resize_cache/iblock/fd1/1600_864_0a98e41afef36efd076a1962c6be50841/fd1d7c5f4203929649e89b9e621e7994.jpg","256204":"https://creativille.ru/upload/resize_cache/iblock/05f/1600_864_0a490dedffe1ed2ff184a6e12cd332b56/m184uw8935vcc6acxf69jekxz129yq8b.jpg","421260":"https://creativille.ru/upload/resize_cache/iblock/685/1600_864_079e939344f427717e4b0e3d8450fb26a/685af12fed540216408c09729fa8f64a.jpg","830419":"https://creativille.ru/upload/resize_cache/iblock/b16/1600_864_06f3ac9119584085477fd133cb0b3546b/vxy0z8zmd0z4g1b6z77vqx4j53b9v2u2.jpg","066212":"https://creativille.ru/upload/resize_cache/iblock/26f/1600_864_0c1c7ae34c2eda386467b2e4b34aaf94a/tatslxl36zpeap03hycioqcl5m3wn2rf.jpg","066213":"https://creativille.ru/upload/resize_cache/iblock/a9e/1600_864_0ef33d320f3ee5a49c86a2bb0bef6645e/szjnqmdnx2z7gyt27balmxv1lm6867ul.jpg","264406":"https://creativille.ru/upload/resize_cache/iblock/d33/1600_864_065f2f136740a251076e7ec24c7035790/vw8q924g79914kb6mh9clspdc6g5ddi1.jpg","264408":"https://creativille.ru/upload/resize_cache/iblock/56d/1600_864_0819646446235c84ffd15d0bda7e41563/235cuz1f2a2xxwtho31d6u76gz92bip6.jpg","264404":"https://creativille.ru/upload/resize_cache/iblock/eac/1600_864_0b84655f52aaee853cf2d980e13409adb/z3ukuo6m4k6sa2my963d03bbxkxpbb79.jpg","066211":"https://creativille.ru/upload/resize_cache/iblock/6e2/1600_864_0f46f8c7e91af5709940d179067e4dbde/pgw5dlsnu5jzj851wafs4n2hxhsiqkj2.jpg"};
const verifiedRoomReformArt = new Set(["C2203","C2104","C0001","B8703","B8802","B2004","C8801","C9201","B9301","C8001","C1302","C5801","B3102","C3101","B9702","B5302","B5903","B9201","C9101","C9001","B9002","B9401","B5001","C9301","C5501","C7701","B9402","B9501","C5001","C0401","C0104","C2601","C3401","C3302","C7801","C8201","C8901","B2401","C4501","B2903","C0702","C2902","F0501","C8401","C4001","B8501","C8101","C4102","C4201","B2101","C8502","C8601","C6401","C1202","C3501","C5701","C3303","C7901","F1001","C5602","C3201","B9901","B9802","F0401","C8301","C6101","B0404","C3901","C4301","B8603","C8701","C2101","C3701","F1201","C1402","B1601","B1304","C2501","C6802","C2303","C6901","F0701","B9602","C3001","F0901","C2701"]);

const reviewedRoomReformArtwork = {"rr020404":"https://roomreform.ru/upload/iblock/d61/n5d15gsk1id76q3buxpykhcrer117ee2.jpg","rr020701":"https://roomreform.ru/upload/iblock/27a/v6uo9x0zb24comr5ierx5ah6loezlref.jpg","rr020402":"https://roomreform.ru/upload/iblock/20e/jxa41ouvhusfss0hahwh57r5byuvylz0.jpg","C7001":"https://roomreform.ru/upload/iblock/d14/74zx9752y57gkgnrh5hgr3c2nzefop0r.jpg","B2301_7":"https://roomreform.ru/upload/iblock/6b9/mcpzyyra6sleran3vlva9ruptv8eq135.jpg","rr020703":"https://roomreform.ru/upload/iblock/5f3/phy1em35f1so49bi89ds35o89ps3ucfg.jpg","rr020403":"https://roomreform.ru/upload/iblock/f34/prgpc3wr5s2ugzuu0jb5mv30lod33kgs.jpg","rr020101":"https://roomreform.ru/upload/iblock/a70/azomtbdsp1gf6boae6rzh5lsndevucty.jpg","rr020103":"https://roomreform.ru/upload/iblock/f5c/fhkqwc8k101o8ntfgmj4dsubwmiw1z3r.jpg","rr020102":"https://roomreform.ru/upload/iblock/a32/5vfo9k85hf3nw3u5plqnyft9ac5yiz9a.jpg","rr020401":"https://roomreform.ru/upload/iblock/250/xrb6bj9oaaeyh46sxnlitxi4si11dpeb.jpg","rr020104":"https://roomreform.ru/upload/iblock/758/tgqdg5r5q7dd8csrl7ol1yjfs2rr2m2k.jpg","rr020702":"https://roomreform.ru/upload/iblock/0a7/7bjm7bd024kdvfh1neqtcp65gixyutf4.jpg","rr020704":"https://roomreform.ru/upload/iblock/833/bi32lf4566223vvd11laybb40si3qtvb.jpg"};
function auditedArtwork(info, photos) {
    if (info.brand === 'Room Reform') {
        return verifiedRoomReformArt.has(info.sku)
            ? 'https://content.disignum.it/jvtradenet/images/FILE_' + info.sku + '.jpg'
            : reviewedRoomReformArtwork[info.sku] || '';
    }
    if (Object.hasOwn(reviewedCreativilleArtwork, info.sku)) return reviewedCreativilleArtwork[info.sku];
    if (info.cleanDesignCredit && info.sourceImage) return info.sourceImage;
    // The usual three-photo supplier gallery is interior / flat artwork / detail.
    const keys = photos.map(url => url.match(/^https:\/\/creativille\.ru\/upload\/resize_cache\/iblock\/[^/]+\/(1600_864_[a-f0-9]{33})\//i)?.[1]);
    return photos.length === 3 && keys[0] && keys.every(key => key === keys[0]) ? photos[1] : '';
}
