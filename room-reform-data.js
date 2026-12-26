const roomReformSeries = [
    {id: 'author', title: 'Авторские стеновые панели', cover: 'author-interior', samples: []},
    {id: 'silk', title: 'Имитация шёлка', cover: 7, samples: [
        '0901', '0902', '0903', '0904', '0905', '0906', '0908', '0909',
        '0910', '0911', '0912', '0913', '0914', '0915', '0916', '0917',
        '0918', '0919', '0920', '0921', '0922', '0923', '0925', '0926',
        '0927', '0929', '0933', '0935', '0937', '0938', '0940', '0950',
        '0951', '0953', '0973', '0975', '0977', '0978', '0979', '0986'
    ].map(code => 'P-IS' + code)},
    {id: 'wood', title: 'Деревянная серия', cover: 13, samples: numberedRoomReformSamples('W', 30)},
    {id: 'metal', title: 'Металлическая серия', cover: 18, samples: numberedRoomReformSamples('M', 16)},
    {id: 'stone', title: 'Каменная серия', cover: 21, samples: numberedRoomReformSamples('S', 16)},
    {id: 'leather', title: 'Кожаная серия', cover: 24, samples: numberedRoomReformSamples('L', 10)},
    {id: 'textile', title: 'Текстильная серия', cover: 27, samples: numberedRoomReformSamples('T', 9)},
    {id: 'solid', title: 'Однотонная серия', cover: 30, samples: numberedRoomReformSamples('C', 9)},
    {id: 'italian', title: 'Итальянская серия', cover: 33, samples: [
        'P-IT6842', 'P-IT6844', 'P-IT6845', 'P-IT6853', 'P-IT50730',
        'P-IT50731', 'P-IT50734', 'P-IT50735', 'P-IT50736'
    ]},
    {id: 'natural', title: 'Натуральные покрытия', cover: 'natural-cover', samples: []}
];

const roomReformDescriptions = {
    author: [
        'В дополнение к имеющимся классическим вариантам декоров мы производим панели с печатью на любом материале.',
        'Технология позволяет перенести на стеновые панели любой сюжет: от индивидуальных эскизов до шедевров из наших авторских коллекций. Это абсолютная свобода самовыражения, превращающая стены в масштабные художественные полотна с безупречной детализацией и глубиной цвета.'
    ],
    silk: 'Тонкие нити и мягкий перелив напоминают шёлковое полотно. При боковом освещении рисунок становится заметнее. В серии есть холодные серые, тёплые бежевые и приглушённые оливковые оттенки.',
    wood: 'Декоры с продольным рисунком древесины: от светлых песочных тонов до глубоких коричневых и графитовых. Выраженный рисунок подходит для акцентной стены, а спокойные варианты — для отделки всей комнаты.',
    metal: 'Декоры с металлическим отблеском, тонкой шлифовкой или мелким рельефом. Серебристые, графитовые и тёплые оттенки по-разному раскрываются при боковом свете.',
    stone: 'В серии собраны спокойные минеральные фактуры и контрастные рисунки с мраморными прожилками. Светлые варианты дают нейтральный фон, а тёмные помогают выделить отдельную стену или нишу.',
    leather: 'Мелкозернистые фактуры напоминают выделанную кожу. Палитра от светлых кремовых до кофейных и графитовых оттенков подходит для стены за изголовьем или отделки кабинета.',
    textile: 'Рисунок переплетённых нитей придаёт стене глубину. В серии есть светлые нейтральные, серые и приглушённые розовые оттенки, которые легко сочетать с деревом и однотонной мебелью.',
    solid: 'Однотонные панели в молочных, песочных, серых и приглушённых зелёных оттенках. Их удобно сочетать с выразительным камнем, древесиной или панно, сохраняя спокойный фон.',
    italian: 'В серии есть декоры с тонкими продольными штрихами и более заметным плетением. Приглушённые кремовые, серые и оливковые тона подчёркивают разницу между фактурами.',
    natural: 'Покрытия из шёлка, льна и хлопка сохраняют видимое переплетение волокон. Фактура особенно заметна при боковом свете и хорошо сочетается с деревом, камнем и мягким текстилем.'
};

function numberedRoomReformSamples(prefix, count) {
    return Array.from({length: count}, (_, index) => prefix + '-' + String(index + 1).padStart(3, '0'));
}

// Строки прайса для 5 и 8 мм: вес, цена за единицу, цена за панель,
// цена за единицу при заказе от 300 и от 600 м².
const roomReformStandardPrices = [
    [13, 3688, 13500, 3319, 2950],
    [18, 3961, 14500, 3564, 3168]
];
const roomReformSoftTouchPrices = [
    [13, 3961, 14500, 3564, 3168],
    [18, 4235, 15500, 3811, 3388]
];
const roomReformPrices = {
    author: {unit: 'пог. м', from: true, rows: [[13, 6500, 20000, 5850, 5200], [18, 6500, 20000, 5850, 5200]]},
    silk: {rows: [[14, 9836, 36000, 8852, 7868], [19, 10109, 37000, 9098, 8087]]},
    wood: {label: 'Стандарт', rows: roomReformStandardPrices},
    metal: {rows: [[14, 4508, 16500, 4057, 3606], [19, 4781, 17500, 4302, null]]},
    stone: {rows: roomReformStandardPrices},
    leather: {rows: roomReformStandardPrices},
    textile: {rows: roomReformStandardPrices},
    solid: {label: 'Soft Touch', rows: roomReformSoftTouchPrices},
    italian: {unit: 'пог. м', from: true, rows: [[13, 3500, 10500, 3150, 2800], [18, 3500, 10500, 3150, 2800]]},
    natural: {from: true, rows: [[13, 6500, 20000, 5850, 5200], [18, 6500, 20000, 5850, 5200]]}
};
const roomReformWoodSoftTouch = new Set(
    [1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 28].map(number => 'W-' + String(number).padStart(3, '0'))
);

function roomReformPriceOptions(seriesId, sku) {
    const regular = roomReformPrices[seriesId];
    if (seriesId !== 'wood') return [regular];
    const softTouch = {label: 'Soft Touch', rows: roomReformSoftTouchPrices};
    if (!sku) return [regular, softTouch];
    return [roomReformWoodSoftTouch.has(sku) ? softTouch : regular];
}

function roomReformPanelPrice(options) {
    const amounts = options.flatMap(option => option.rows.map(([, , panelPrice]) => panelPrice));
    const lowest = Math.min(...amounts);
    const from = options.some(option => option.from) || amounts.some(amount => amount !== lowest);
    return roomReformMoney(lowest, from) + ' / панель';
}

function roomReformMoney(amount, from = false) {
    if (amount === null) return 'Уточнить';
    return (from ? 'от ' : '') + amount.toLocaleString('ru-RU') + '\u00a0₽';
}

// Лёгкие изображения для списка; оригинальные фактуры — для карточки товара.
function roomReformSampleImagePath(code, thumbnail = false) {
    const folder = thumbnail ? 'thumbs' : 'samples';
    return 'img/room-reform/' + folder + '/' + code.toLowerCase() + '.webp?v=rr-photo-20261226-3';
}

const roomReformSampleCopy = {
    silk: 'Фактура с рисунком тонких нитей, напоминающим шёлковое полотно. Подходит для спокойной отделки и акцентных стен.',
    wood: 'Декор с древесным рисунком. Подойдёт для жилых пространств, кабинетов и оформления акцентной стены.',
    metal: 'Фактура с эффектом металла для современных интерьеров. Характер поверхности можно оценить на крупной фотографии образца.',
    stone: 'Декор с минеральным рисунком для выразительной отделки стен, ниш и акцентных зон.',
    leather: 'Фактура с рисунком, напоминающим выделанную кожу, для мягких акцентов в интерьере.',
    textile: 'Декор с текстильным рисунком, который хорошо сочетается с мебелью и натуральными оттенками.',
    solid: 'Однотонный декор для самостоятельной отделки или сочетания с другими фактурами.',
    italian: 'Декор итальянской серии Room Reform. Рассмотрите крупную фотографию, чтобы оценить рисунок поверхности.'
};

function roomReformSampleDescription(seriesId) {
    return roomReformSampleCopy[seriesId] || roomReformDescriptions[seriesId];
}

function roomReformImage(page) {
    const name = typeof page === 'number' ? 'page-' + String(page).padStart(2, '0') : page;
    return 'img/room-reform/' + name + '.jpg';
}

function roomReformLink(series) {
    return 'room-reform.html?' + new URLSearchParams({series: series.id});
}


function roomReformQuickOptions(entry, code) {
    if (!entry || !code || entry.id === 'author') return [];
    const option = roomReformPriceOptions(entry.id, code)[0];
    return [5, 8].map((thickness, index) => {
        const amount = option.rows[index][2];
        const texture = [thickness + ' мм', option.label].filter(Boolean).join(' · ');
        const href = roomReformLink(entry) + '&' + new URLSearchParams({thickness,sku:code});
        return {label:texture, line:{href,image:roomReformSampleImagePath(code), title:entry.title,
            sku:code,kind:'Бамбуковые панели Room Reform',width:122,height:300,size:'1 220 × 3 000 мм',
            texture,unitAmount:amount,priceFrom:Boolean(option.from),priceLabel:roomReformMoney(amount, option.from)+' / панель'}};
    });
}
