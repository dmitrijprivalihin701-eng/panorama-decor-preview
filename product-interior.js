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
    {name:'Гостиная', photo:'img/panno-preview-living.webp', bounds:[17,10,68,52],
        wall:[[4,0],[95.2,0],[94.6,73.6],[89.6,72.8],[89.8,67.6],[78.9,67.8],[77.4,66.6],
            [76.6,69.8],[36,70.2],[32.9,69.8],[33.4,67.8],[26.8,67.8],[26.5,65.6],[20,68],
            [16.4,67.4],[17.4,72.6],[13.2,71.2],[10.2,73],[8,78],[7.2,89.5],[4.9,90.4],
            [3.8,70],[5.3,59],[7.8,50],[5.2,48],[10.5,43],[6.3,39],[10.8,35],[3.1,34],
            [4,27],[7.5,19],[9.2,15],[7.6,11],[10.2,11],[8,8],[4,6]]},
    {name:'Спальня', photo:'img/panno-preview-bedroom.webp', bounds:[23,12,59,50],
        wall:[[8,0],[100,0],[100,33.4],[95.1,36.5],[96.1,40.5],[91.3,43.7],[93.4,47.5],
            [92.9,52.4],[97.3,56.5],[95.7,66],[99,75.2],[99,92],[94,92],[94,81],
            [90,79],[88,79],[89,76.4],[88,73.4],[85.1,73.4],[84.3,77.1],[81,79.8],[78.3,80],
            [77.1,67],[75.6,65.6],[22.7,65.8],[21.5,68.3],[21.7,79.9],[20.7,85],[20.7,81.4],
            [18.1,80.3],[16.4,79],[15.4,73.5],[18.1,67.1],[15.5,65],[16.6,62.1],[12.1,63.4],
            [9.6,61.6],[8.6,63.6],[8.7,21],[8.1,5]]},
    {name:'Кухня', photo:'img/panno-preview-kitchen.webp', bounds:[27,10,54,47],
        wall:[[6.4,0],[94,0],[93.2,33],[93.6,35],[90.8,44.5],[91.7,50],[90.6,53],
            [93.1,56.3],[92.4,60],[92.7,91.3],[89.5,91.3],[89.5,85],[86,81.8],[85,68.7],
            [79.7,68.2],[73.2,67.1],[72.8,70.4],[67.9,70.1],[67.6,77.5],[55.2,77.3],
            [52.7,74.9],[48.3,75.4],[46.9,72.9],[51.8,70.9],[53.6,68.3],[49.1,66.1],
            [48.3,64.7],[45.4,65],[44.5,61.6],[41.4,64.4],[39.8,67],[35.3,68.2],[38.6,70.5],
            [42.5,73.5],[42,77.4],[25.4,77.3],[24.6,68.3],[21.1,69.9],[13.7,70.2],[14,79],
            [9,85],[8.6,94],[6.1,94],[6.1,66.5],[7.8,62],[6.2,61],[7.6,55],[6.1,52],[6.3,46]]},
    {name:'Прихожая', photo:'img/panno-preview-hall.webp', bounds:[25,10,55,45],
        wall:[[4,0],[100,0],[100,28.7],[96.1,28.8],[94.8,33],[95.4,35],[92.8,39],[91.8,45.1],
            [90.3,47.3],[90.7,53.8],[88.4,57.4],[86.6,61.9],[87.9,65],[87.5,70.9],[91.2,74.1],
            [94.2,76.6],[93.7,82.8],[93.7,92],[82.8,92],[83.4,77],[82.5,75.6],[76.1,75.2],
            [76.5,70.9],[68.2,70.9],[69.5,74.9],[21.7,75.2],[20.6,72.2],[17.2,72.3],
            [14.5,69.8],[11.3,70.2],[10,72.3],[7.5,74],[6.8,80],[6.7,93],[5.2,93],[5.2,7]]}
];

function addInteriorPreview(product, item, getTexture, artType) {
    const wallArt = Boolean(artType);
    const fullFresco = artType === 'fresco';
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
          ${fullFresco ? `<fieldset class="interior-fresco-controls">
            <legend>Размер стены</legend>
            <div class="interior-fresco-dimensions">
              <label>Ширина, см<input type="number" inputmode="decimal" min="0.1" step="any" data-preview-size="width"></label>
              <label>Высота, см<input type="number" inputmode="decimal" min="0.1" step="any" data-preview-size="height"></label>
              <input type="range" min="1" max="600" aria-label="Ширина стены в сантиметрах" data-preview-range="width">
              <input type="range" min="1" max="500" aria-label="Высота стены в сантиметрах" data-preview-range="height">
            </div>
            <label class="interior-fresco-zoom">Масштаб рисунка <output data-fresco-scale-value>100%</output>
              <input type="range" min="100" max="180" value="100" aria-label="Масштаб рисунка" data-fresco-scale>
            </label>
          </fieldset>` : `<div class="interior-controls" hidden>
            <label>По горизонтали <input type="range" min="0" max="100" value="50" data-wall="x"></label>
            <label>По вертикали <input type="range" min="0" max="100" value="32" data-wall="y"></label>
            <label>Размер рисунка <input type="range" min="20" max="100" value="60" data-wall="size"></label>
          </div>`}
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
        section.querySelector('.interior-fresco-controls, .interior-controls').insertAdjacentHTML('beforebegin',
            '<div class="interior-preview-tools"><label><input type="checkbox" data-hide-art> Показать комнату без рисунка</label></div>');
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
    const frescoScale = section.querySelector('[data-fresco-scale]');
    const frescoScaleValue = section.querySelector('[data-fresco-scale-value]');

    function wallDimensions() {
        return ['width', 'height'].map((name, axis) => {
            const value = form?.elements[name].valueAsNumber;
            return value > 0 ? value : [320, 270][axis];
        });
    }

    if (fullFresco) {
        const sizes = ['width', 'height'].map((name, axis) => {
            const number = section.querySelector('[data-preview-size="' + name + '"]');
            const range = section.querySelector('[data-preview-range="' + name + '"]');
            const field = form.elements[name];
            const initialMax = Number(range.max);
            function applySize(input) {
                if (!(input.valueAsNumber > 0)) return;
                field.value = input.value;
                field.dispatchEvent(new Event('input', {bubbles:true}));
            }
            number.addEventListener('change', () => applySize(number));
            range.addEventListener('input', () => applySize(range));
            return {number, range, axis, initialMax};
        });
        function syncSizes() {
            const values = wallDimensions();
            for (const {number, range, axis, initialMax} of sizes) {
                number.value = values[axis];
                range.max = Math.max(initialMax, Math.ceil(values[axis]));
                range.value = values[axis];
            }
        }
        form.addEventListener('input', syncSizes);
        syncSizes();
        frescoScale.addEventListener('input', () => {
            frescoScaleValue.value = frescoScale.value + '%';
            updateWall();
        });
    }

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
        const paintedWall = custom ? points : fullFresco ? roomOptions[activeRoom].wall : null;
        const mask = paintedWall ? paintedWall.map(([left, top]) => left + '% ' + top + '%').join(',')
            : !wallArt && roomOptions[activeRoom]?.wall;
        surface.style.clipPath = mask ? 'polygon(' + mask + ')' : '';
        surface.classList.toggle('interior-tiled', tiled);
        surface.classList.toggle('interior-fresco-fill', fullFresco);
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
        const [left, top, width, height] = paintedWall ? wallBounds(paintedWall) : roomOptions[activeRoom].bounds;
        if (fullFresco) {
            const [wallWidth, wallHeight] = wallDimensions();
            const artworkRatio = pattern.naturalWidth / pattern.naturalHeight || 1;
            const crop = artworkRatio / (wallWidth / wallHeight);
            const zoom = Number(frescoScale.value) / 100;
            Object.assign(pattern.style, {
                left: left + width / 2 + '%',
                top: top + height / 2 + '%',
                width: width * Math.max(1, crop) * zoom + '%',
                height: height * Math.max(1, 1 / crop) * zoom + '%'
            });
        } else {
            const read = key => Number(controls.querySelector('[data-wall="' + key + '"]').value) / 100;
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
        if (controls) controls.hidden = !wallArt;
        if (wallArt && controls && room) controls.querySelector('[data-wall="size"]').value = 95;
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
    controls?.addEventListener('input', updateWall);
    scale.addEventListener('input', updateWall);
    compare?.addEventListener('change', updateWall);
    if (wallArt) form?.addEventListener('input', updateWall);
    product.querySelector('#color-grid')?.addEventListener('click', updateWall);
    showRoom(0);
    return section;
}

function wallBounds(points) {
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    return [left, top, Math.max(...xs) - left, Math.max(...ys) - top];
}
