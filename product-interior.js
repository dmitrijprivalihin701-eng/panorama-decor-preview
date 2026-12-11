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

const wallArtRooms = [
    {name:'Гостиная', photo:'img/panno-preview-living.webp', bounds:[17,10,68,52]},
    {name:'Спальня', photo:'img/panno-preview-bedroom.webp', bounds:[23,12,59,50]},
    {name:'Кухня', photo:'img/panno-preview-kitchen.webp', bounds:[27,10,54,47]},
    {name:'Прихожая', photo:'img/panno-preview-hall.webp', bounds:[25,10,55,45]}
];

function addInteriorPreview(product, item, getTexture, artType) {
    const wallArt = Boolean(artType);
    const roomOptions = wallArt ? wallArtRooms : previewRooms;
    const section = document.createElement('section');
    section.className = 'product-interior shop-product-details';
    section.id = 'interior-preview';
    section.innerHTML = `
      <h2>Посмотреть в интерьере</h2>
      <div class="interior-rooms" role="group" aria-label="Выберите помещение"></div>
      <div class="interior-layout">
        <figure class="interior-stage">
          <img class="interior-base" alt="">
          <div class="interior-surface"><img class="interior-pattern" alt=""></div>
          <div class="interior-corners" hidden></div>
        </figure>
        <div class="interior-copy">
          <p>Эскиз помогает оценить рисунок в комнате. Масштаб, цвет и свет при монтаже могут отличаться.</p>
          <label>Примерить на моём фото <input type="file" accept="image/*"></label>
          <div class="interior-controls" hidden>
            <label>По горизонтали <input type="range" min="0" max="100" value="50" data-wall="x"></label>
            <label>По вертикали <input type="range" min="0" max="100" value="32" data-wall="y"></label>
            <label>Размер рисунка <input type="range" min="20" max="100" value="60" data-wall="size"></label>
          </div>
          <div class="interior-wall-tools" hidden>
            <p>Перетащите четыре точки к углам стены. С клавиатуры используйте стрелки.</p>
            <label data-texture-scale>Масштаб текстуры <input type="range" min="20" max="100" value="45"></label>
          </div>
          <small class="interior-status" role="status"></small>
          <a class="shop-button" data-tryon>Запросить ИИ-примерку</a>
        </div>
      </div>
      <dl class="shop-specs interior-policies">
        <div><dt>Срок изготовления</dt><dd data-production></dd></div>
        <div><dt>Условия доставки</dt><dd>Москва, область и регионы России. Доставка за счёт покупателя, возможен самовывоз. Срок и стоимость уточним при заказе.</dd></div>
      </dl>`;
    if (wallArt) {
        section.classList.add('wall-art-try-on');
        const picker = section.querySelector('input[type="file"]');
        picker.id = 'wall-art-room-file';
        const upload = picker.closest('label');
        upload.className = 'interior-upload';
        upload.textContent = '+';
        upload.setAttribute('title', 'Добавить фото комнаты');
        upload.append(picker);
        picker.setAttribute('aria-label', 'Добавить фото комнаты');
        section.querySelector('.interior-rooms').append(upload);
        section.querySelector('.interior-copy > p').textContent = 'Выберите комнату или добавьте своё фото.';
        section.querySelector('.interior-controls').insertAdjacentHTML('beforebegin',
            '<div class="interior-preview-tools"><strong>Размещение рисунка</strong><label><input type="checkbox" data-hide-art> Показать комнату без рисунка</label></div>');
    }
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
    const surface = section.querySelector('.interior-surface');
    const corners = section.querySelector('.interior-corners');
    const wallTools = section.querySelector('.interior-wall-tools');
    const scale = wallTools.querySelector('input');
    const scaleField = scale.closest('label');
    const initialCorners = [[15, 13], [85, 13], [85, 77], [15, 77]];
    let points = initialCorners.map(point => [...point]);
    const controls = section.querySelector('.interior-controls');
    const status = section.querySelector('.interior-status');
    const buttons = [];
    let activeRoom = 0;
    let localPhoto;
    const form = product.querySelector('#fresco-request');
    const compare = section.querySelector('[data-hide-art]');

    base.addEventListener('load', () => {
        stage.style.maxWidth = Math.min(wallArt ? 740 : 560, 520 * base.naturalWidth / base.naturalHeight) + 'px';
        updateWall();
    });

    const cornerNames = ['Верхний левый', 'Верхний правый', 'Нижний правый', 'Нижний левый'];
    const handles = cornerNames.map((name, index) => {
        const handle = document.createElement('button');
        handle.type = 'button';
        handle.className = 'interior-corner';
        handle.textContent = index + 1;
        handle.setAttribute('aria-label', name + ' угол стены');
        function move(point) {
            points[index] = point.map(value => Math.min(100, Math.max(0, value)));
            updateWall();
        }
        function movePointer(event) {
            const rect = stage.getBoundingClientRect();
            move([100 * (event.clientX - rect.left) / rect.width, 100 * (event.clientY - rect.top) / rect.height]);
        }
        handle.addEventListener('pointerdown', event => {
            handle.setPointerCapture(event.pointerId);
        });
        handle.addEventListener('pointermove', event => {
            if (handle.hasPointerCapture(event.pointerId)) movePointer(event);
        });
        handle.addEventListener('keydown', event => {
            const offsets = {ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1]};
            const offset = offsets[event.key];
            if (!offset) return;
            event.preventDefault();
            move(points[index].map((value, axis) => value + offset[axis] * (event.shiftKey ? 5 : 1)));
        });
        corners.append(handle);
        return handle;
    });

    function customWall() {
        return activeRoom === -1;
    }

    function updateWall() {
        const image = getTexture();
        if (image && pattern.getAttribute('src') !== image) {
            pattern.dataset.failed = '';
            pattern.dataset.ready = '';
            pattern.src = image;
        }
        const custom = customWall();
        const tiled = custom && !wallArt;
        const mask = custom ? points.map(([left, top]) => left + '% ' + top + '%').join(',')
            : roomOptions[activeRoom]?.wall;
        surface.style.clipPath = mask ? 'polygon(' + mask + ')' : '';
        surface.classList.toggle('interior-tiled', tiled);
        surface.classList.toggle('interior-fresco-fill', custom && artType === 'fresco');
        const ready = Boolean(image && pattern.dataset.ready && !pattern.dataset.failed && !compare?.checked);
        surface.hidden = !ready;
        surface.style.backgroundImage = tiled && ready ? 'url(' + JSON.stringify(pattern.currentSrc || pattern.src) + ')' : '';
        surface.style.backgroundSize = scale.value + '% auto';
        if (custom) {
            for (const [index, [left, top]] of points.entries()) {
                handles[index].style.left = left + '%';
                handles[index].style.top = top + '%';
            }

        }
        if (!wallArt) return;
        const read = key => Number(controls.querySelector('[data-wall="' + key + '"]').value) / 100;
        const xs = points.map(point => point[0]);
        const ys = points.map(point => point[1]);
        const bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
        const [left, top, width, height] = custom ? bounds : roomOptions[activeRoom].bounds;
        if (custom && artType === 'fresco') {
            Object.assign(pattern.style, {left: left + '%', top: top + '%', width: width + '%', height: height + '%'});
        } else {
            const formWidth = form?.elements.width.valueAsNumber;
            const formHeight = form?.elements.height.valueAsNumber;
            const actualRatio = formWidth > 0 && formHeight > 0 ? formWidth / formHeight : 200 / 120;
            const roomRatio = base.naturalWidth / base.naturalHeight || 1.5;
            const ratio = actualRatio / roomRatio;
            const artWidth = Math.min(width, height * ratio) * read('size');
            const artHeight = artWidth / ratio;
            const centered = (start, span, size, anchor) =>
                Math.max(start, Math.min(start + span - size, start + span * anchor - size / 2));
            Object.assign(pattern.style, {
                left: centered(left, width, artWidth, read('x')) + '%',
                top: centered(top, height, artHeight, read('y')) + '%',
                width: artWidth + '%',
                height: artHeight + '%'
            });
        }
        if (!image) status.textContent = 'Для примерки нужно изображение рисунка без интерьера.';
    }

    function showRoom(index) {
        activeRoom = index;
        const room = roomOptions[index];
        base.src = room?.photo || localPhoto;
        base.alt = room?.name || 'Ваша комната';
        const custom = customWall();
        corners.hidden = !custom;
        wallTools.hidden = !custom;
        scaleField.hidden = wallArt;
        controls.hidden = !wallArt || (custom && artType === 'fresco');
        if (wallArt && room) controls.querySelector('[data-wall="size"]').value = 95;
        for (const [position, button] of buttons.entries()) button.setAttribute('aria-pressed', String(position === index));
        status.textContent = room ? '' : 'Фото остаётся в вашем браузере.';
        updateWall();
    }

    pattern.addEventListener('error', () => {
        pattern.dataset.failed = 'true';
        surface.hidden = true;
        status.textContent = 'Фото рисунка сейчас недоступно.';
    });
    pattern.addEventListener('load', () => {
        pattern.dataset.failed = '';
        pattern.dataset.ready = 'true';
        status.textContent = customWall() ? 'Фото остаётся в вашем браузере.' : '';
        updateWall();
    });
    const rooms = section.querySelector('.interior-rooms');
    for (const [index, room] of roomOptions.entries()) {
        const button = document.createElement('button');
        button.className = 'shop-button';
        button.type = 'button';
        button.textContent = room.name;
        button.addEventListener('click', () => showRoom(index));
        buttons.push(button);
        rooms.insertBefore(button, rooms.querySelector('.interior-upload'));
    }
    section.querySelector('input[type="file"]').addEventListener('change', event => {
        const photo = event.target.files[0];
        if (!photo) return;
        event.target.value = '';
        if (localPhoto) URL.revokeObjectURL(localPhoto);
        localPhoto = URL.createObjectURL(photo);
        points = initialCorners.map(point => [...point]);
        showRoom(-1);
    });
    controls.addEventListener('input', updateWall);
    scale.addEventListener('input', updateWall);
    compare?.addEventListener('change', updateWall);
    if (wallArt) form?.addEventListener('input', updateWall);
    product.querySelector('#color-grid')?.addEventListener('click', updateWall);
    showRoom(0);
    return section;
}
