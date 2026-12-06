const shopCartKey = 'panorama-cart-v1';

function readShopCart() {
    try {
        const items = JSON.parse(localStorage.getItem(shopCartKey) || '[]');
        return Array.isArray(items) ? items.filter(item => item && typeof item.key === 'string' &&
            typeof item.title === 'string' && Number.isInteger(item.quantity) && item.quantity > 0) : [];
    } catch {
        return [];
    }
}

function writeShopCart(items) {
    localStorage.setItem(shopCartKey, JSON.stringify(items));
    updateShopCartBadges(items);
}

function updateShopCartBadges(items) {
    const quantity = items.reduce((total, item) => total + item.quantity, 0);
    for (const count of document.querySelectorAll('.shop-cart-count')) {
        count.textContent = quantity;
        count.hidden = !quantity;
        count.parentElement.setAttribute('aria-label', quantity ? 'Корзина, позиций: ' + quantity : 'Корзина');
    }
}

function putInShopCart(item, status) {
    const items = readShopCart();
    const options = [item.href, item.width, item.height, item.texture];
    if (item.color) options.push(item.color);
    const key = JSON.stringify(options);
    const existing = items.find(entry => entry.key === key);
    if (existing) existing.quantity += 1;
    else items.push({...item, key, quantity: 1});
    try {
        writeShopCart(items);
        status.hidden = false;
        status.textContent = 'Добавлено в корзину. ';
        const link = document.createElement('a');
        link.href = 'cart.html';
        link.textContent = 'Перейти в корзину';
        status.append(link);
    } catch {
        status.hidden = false;
        status.textContent = 'Корзина недоступна в этом браузере.';
    }
}

function shopProductHref() {
    return location.pathname.split('/').pop() + location.search;
}

function setupCartPreview(triggers) {
    if (!triggers.length || typeof HTMLDialogElement === 'undefined') return;
    const dialog = document.createElement('dialog');
    dialog.className = 'mini-cart';
    dialog.setAttribute('aria-labelledby', 'mini-cart-title');
    dialog.innerHTML = `
      <form method="dialog" class="mini-cart-close"><button type="submit" aria-label="Закрыть корзину">×</button></form>
      <h2 id="mini-cart-title">Корзина</h2>
      <p class="mini-cart-count"></p>
      <ul class="mini-cart-items"></ul>
      <a class="mini-cart-checkout" href="cart.html#cart-quote">Оформить заказ</a>`;
    const count = dialog.querySelector('.mini-cart-count');
    const list = dialog.querySelector('.mini-cart-items');
    const checkout = dialog.querySelector('.mini-cart-checkout');
    document.body.append(dialog);
    function renderPreview() {
        const items = readShopCart();
        const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
        count.textContent = quantity ? 'Товаров в корзине: ' + quantity : 'Корзина пока пуста';
        list.replaceChildren(...items.map(item => {
            const row = document.createElement('li');
            const media = document.createElement('span');
            media.className = 'mini-cart-photo';
            if (item.image) {
                const image = document.createElement('img');
                image.src = item.image;
                image.alt = '';
                image.referrerPolicy = 'no-referrer';
                image.addEventListener('error', () => image.remove(), {once: true});
                media.append(image);
            }
            const copy = document.createElement('div');
            const title = document.createElement('a');
            title.href = item.href;
            title.textContent = item.title;
            const detail = document.createElement('small');
            detail.textContent = [item.sku, item.color, item.priceLabel && item.texture, item.priceLabel, item.quantity + ' шт.'].filter(Boolean).join(' · ');
            copy.append(title, detail);
            row.append(media, copy);
            return row;
        }));
        checkout.hidden = !quantity;
    }
    for (const trigger of triggers) {
        trigger.setAttribute('aria-haspopup', 'dialog');
        if (!trigger.querySelector('.shop-cart-count')) {
            const badge = document.createElement('span');
            badge.className = 'shop-cart-count';
            badge.hidden = true;
            trigger.append(' ', badge);
        }
        trigger.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
            event.preventDefault();
            renderPreview();
            dialog.showModal();
        });
    }
    window.addEventListener('storage', event => {
        if (event.key !== shopCartKey && event.key !== null) return;
        if (dialog.open) renderPreview();
    });
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
}

setupCartPreview(document.querySelectorAll('.header-cart:not([aria-current]), .hero-cart, .hero-menu-cart'));
updateShopCartBadges(readShopCart());
window.addEventListener('storage', event => {
    if (event.key === shopCartKey || event.key === null) updateShopCartBadges(readShopCart());
});

function renderShopDescription(container, description) {
    const lines = (Array.isArray(description) ? description : [description])
        .filter(line => typeof line === 'string' && line.trim())
        .map(line => line.trim());
    if (!lines.length) lines.push('Нет описания');
    container.classList.toggle('product-description-empty', lines[0] === 'Нет описания');
    for (const line of lines) {
        const paragraph = document.createElement('p');
        paragraph.textContent = line;
        container.append(paragraph);
    }
}

function renderShopRelated(section, records, productLink, catalogLink) {
    if (!records.length) return;
    section.querySelector('.product-related-heading a').href = catalogLink;
    const grid = section.querySelector('.product-related-grid');
    for (const record of records.slice(0, 3)) {
        const card = document.createElement('a');
        card.href = productLink(record);
        const image = document.createElement('img');
        image.src = record.img;
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        const title = document.createElement('span');
        title.textContent = record.title;
        card.append(image, title);
        if (record.sku) {
            const sku = document.createElement('small');
            sku.textContent = record.sku;
            card.append(sku);
        }
        grid.append(card);
    }
    section.hidden = false;
}

function setupShopPhotoZoom(image, title) {
    const stage = image.parentElement;
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;
    dialog.className = 'product-photo-dialog';
    dialog.setAttribute('aria-label', title);
    const zoomImage = document.createElement('img');
    zoomImage.alt = title;
    zoomImage.referrerPolicy = 'no-referrer';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'product-photo-close';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Закрыть фото');
    close.addEventListener('click', () => dialog.close());
    dialog.append(close, zoomImage);

    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'product-photo-zoom';
    zoom.textContent = '⛶';
    zoom.setAttribute('aria-label', 'Увеличить фото');
    zoom.hidden = true;
    image.addEventListener('load', () => { zoom.hidden = false; });
    image.addEventListener('error', () => { zoom.hidden = true; });
    zoom.addEventListener('click', () => {
        zoomImage.src = image.currentSrc || image.src;
        dialog.showModal();
    });
    stage.append(zoom, dialog);
}

function setupShopGallery(image, gallery, fallback, title, photos, backup) {
    function showPhoto(url) {
        for (const choice of gallery.children) {
            choice.setAttribute('aria-pressed', String(choice.dataset.photo === url));
        }
        image.src = url;
    }

    image.alt = title;
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('load', () => { image.hidden = false; fallback.hidden = true; });
    image.addEventListener('error', () => {
        if (backup && image.src !== new URL(backup, location.href).href) {
            image.src = backup;
            return;
        }
        image.hidden = true;
        fallback.hidden = false;
    });
    if (!photos.length) {
        image.hidden = true;
        fallback.hidden = false;
        return showPhoto;
    }
    setupShopPhotoZoom(image, title);
    image.src = photos[0];
    if (photos.length < 2) return showPhoto;
    gallery.hidden = false;
    for (const [index, url] of photos.entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.photo = url;
        button.setAttribute('aria-label', 'Фото ' + (index + 1));
        button.setAttribute('aria-pressed', String(index === 0));
        const thumbnail = document.createElement('img');
        thumbnail.alt = '';
        thumbnail.loading = 'lazy';
        thumbnail.referrerPolicy = 'no-referrer';
        thumbnail.addEventListener('error', () => {
            thumbnail.remove();
            button.textContent = String(index + 1);
        }, {once: true});
        thumbnail.src = url;
        button.append(thumbnail);
        button.addEventListener('click', () => showPhoto(url));
        gallery.append(button);
    }
    return showPhoto;
}
