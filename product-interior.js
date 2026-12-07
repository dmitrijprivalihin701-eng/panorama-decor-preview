const previewRooms = [
    {name:'Гостиная', photo:'img/wallpaper-preview-room.webp',
        wall:'0 0,100% 0,100% 82%,60% 82%,57% 72%,48% 65%,16% 65%,6% 70%,0 76%'},
    {name:'Спальня', photo:'img/bedroom.jpg',
        wall:'58% 23%,96% 12%,96% 61%,85% 70%,72% 54%,58% 48%'},
    {name:'Кухня', photo:'img/int_kitchen.jpg',
        wall:'2% 55%,36% 55%,36% 95%,2% 95%'},
    {name:'Прихожая', photo:'img/int_blue_hall.jpg',
        wall:'59% 0,100% 0,100% 61%,78% 58%,65% 62%,59% 63%'},
    {name:'Ванная', photo:'img/vannaya_poster.jpg',
        wall:'3% 3%,97% 3%,97% 54%,69% 54%,70% 22%,63% 14%,51% 11%,39% 15%,32% 24%,31% 55%,4% 55%'}
];

function addInteriorPreview(product, item, getTexture) {
    const section = document.createElement('section');
    section.className = 'product-interior shop-product-details';
    section.id = 'interior-preview';
    section.innerHTML = `
      <h2>Посмотреть в интерьере</h2>
      <div class="interior-rooms" role="group" aria-label="Выберите помещение"></div>
      <div class="interior-layout">
        <figure class="interior-stage">
          <img class="interior-base" alt="">
          <img class="interior-pattern" alt="">
        </figure>
        <div class="interior-copy">
          <p>Эскиз помогает оценить рисунок в комнате. Масштаб, цвет и свет при монтаже могут отличаться.</p>
          <label>Примерить на моём фото <input type="file" accept="image/*"></label>
          <div class="interior-controls" hidden>
            <label>По горизонтали <input type="range" min="0" max="100" value="50" data-wall="x"></label>
            <label>По вертикали <input type="range" min="0" max="100" value="32" data-wall="y"></label>
            <label>Размер области <input type="range" min="20" max="100" value="60" data-wall="size"></label>
          </div>
          <small class="interior-status" role="status"></small>
          <a class="shop-button" data-tryon>Запросить ИИ-примерку</a>
        </div>
      </div>
      <dl class="shop-specs interior-policies">
        <div><dt>Срок изготовления</dt><dd data-production></dd></div>
        <div><dt>Условия доставки</dt><dd>Москва, область и регионы России. Доставка за счёт покупателя, возможен самовывоз. Срок и стоимость уточним при заказе.</dd></div>
      </dl>`;
    const details = product.querySelector('.shop-product-details');
    details.before(section);
    const navigation = details.querySelector('.product-detail-nav');
    const quickLink = document.createElement('a');
    quickLink.href = '#interior-preview';
    quickLink.textContent = 'Примерка и доставка';
    navigation?.append(quickLink);

    section.querySelector('[data-production]').textContent = item.production ||
        item.specifications?.['Изготовление'] || item.specs?.['Срок изготовления'] ||
        'Уточним по артикулу и параметрам заказа.';
    const request = section.querySelector('[data-tryon]');
    const href = location.href.startsWith('http://127.0.0.1') ? '' : location.href;
    const message = ['Хочу заказать ИИ-примерку.', item.title, item.sku && 'Артикул: ' + item.sku, href,
        'Фото комнаты приложу к письму.'].filter(Boolean).join('\r\n');
    request.href = 'mailto:lili.mulahanova@yandex.ru?subject=' + encodeURIComponent('ИИ-примерка · ' + item.title) +
        '&body=' + encodeURIComponent(message);

    const base = section.querySelector('.interior-base');
    const stage = section.querySelector('.interior-stage');
    const pattern = section.querySelector('.interior-pattern');
    const controls = section.querySelector('.interior-controls');
    const status = section.querySelector('.interior-status');
    const buttons = [];
    let activeRoom = 0;
    let localPhoto;

    base.addEventListener('load', () => {
        stage.style.maxWidth = Math.min(560, 520 * base.naturalWidth / base.naturalHeight) + 'px';
    });

    function updateWall() {
        const image = getTexture();
        if (image && pattern.getAttribute('src') !== image) pattern.src = image;
        if (activeRoom >= 0) {
            pattern.style.clipPath = 'polygon(' + previewRooms[activeRoom].wall + ')';
        } else {
            const read = key => Number(controls.querySelector('[data-wall="' + key + '"]').value);
            const width = read('size');
            const height = width * .74;
            const left = read('x') * (100 - width) / 100;
            const top = read('y') * (100 - height) / 100;
            pattern.style.clipPath = `inset(${top}% ${100 - left - width}% ${100 - top - height}% ${left}%)`;
        }
    }

    function showRoom(index) {
        activeRoom = index;
        const room = previewRooms[index];
        base.src = room?.photo || localPhoto;
        base.alt = room?.name || 'Ваша комната';
        controls.hidden = Boolean(room);
        for (const [position, button] of buttons.entries()) button.setAttribute('aria-pressed', String(position === index));
        status.textContent = room ? '' : 'Фото остаётся в вашем браузере.';
        updateWall();
    }

    pattern.addEventListener('error', () => {
        pattern.hidden = true;
        status.textContent = 'Фото рисунка сейчас недоступно.';
    });
    pattern.addEventListener('load', () => { pattern.hidden = false; });
    const rooms = section.querySelector('.interior-rooms');
    for (const [index, room] of previewRooms.entries()) {
        const button = document.createElement('button');
        button.className = 'shop-button';
        button.type = 'button';
        button.textContent = room.name;
        button.addEventListener('click', () => showRoom(index));
        buttons.push(button);
        rooms.append(button);
    }
    section.querySelector('input[type="file"]').addEventListener('change', event => {
        const photo = event.target.files[0];
        if (!photo) return;
        if (localPhoto) URL.revokeObjectURL(localPhoto);
        localPhoto = URL.createObjectURL(photo);
        showRoom(-1);
    });
    controls.addEventListener('input', updateWall);
    product.querySelector('#color-grid')?.addEventListener('click', updateWall);
    showRoom(0);
}
