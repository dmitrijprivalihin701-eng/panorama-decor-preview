const codePatternFiles = {
    "00001": "https://content.disignum.it/jvtradenet/images/FILE_RR_00001.jpg",
    "00002": "https://content.disignum.it/jvtradenet/images/FILE_RR_00002.jpg",
    "00003": "https://content.disignum.it/jvtradenet/images/FILE_RR_00003.jpg",
    "00004": "https://content.disignum.it/jvtradenet/images/FILE_RR_00004.jpg",
    "00011": "https://content.disignum.it/jvtradenet/images/FILE_RR_00011.jpg",
    "00012": "https://content.disignum.it/jvtradenet/images/FILE_RR_00012.jpg",
    "00013": "https://content.disignum.it/jvtradenet/images/FILE_RR_00013.jpg",
    "00014": "https://content.disignum.it/jvtradenet/images/FILE_RR_00014.jpg",
    "00021": "https://content.disignum.it/jvtradenet/images/FILE_RR_00021.jpg",
    "00022": "https://content.disignum.it/jvtradenet/images/FILE_RR_00022.jpg",
    "00023": "https://content.disignum.it/jvtradenet/images/FILE_RR_00023.jpg",
    "00024": "https://content.disignum.it/jvtradenet/images/FILE_RR_00024.jpg",
    "00031": "https://content.disignum.it/jvtradenet/images/FILE_RR_00031.jpg",
    "00032": "https://content.disignum.it/jvtradenet/images/FILE_RR_00032.jpg",
    "00033": "https://content.disignum.it/jvtradenet/images/FILE_RR_00033.jpg",
    "00034": "https://content.disignum.it/jvtradenet/images/FILE_RR_00034.jpg",
    "00041": "https://content.disignum.it/jvtradenet/images/FILE_RR_00041.jpg",
    "00042": "https://content.disignum.it/jvtradenet/images/FILE_RR_00042.jpg",
    "00043": "https://content.disignum.it/jvtradenet/images/FILE_RR_00043.jpg",
    "00044": "https://content.disignum.it/jvtradenet/images/FILE_RR_00044.jpg",
    "00051": "https://content.disignum.it/jvtradenet/images/FILE_RR_00051.jpg",
    "00052": "https://content.disignum.it/jvtradenet/images/FILE_RR_00052.jpg",
    "00053": "https://content.disignum.it/jvtradenet/images/FILE_RR_00053.jpg",
    "00054": "https://content.disignum.it/jvtradenet/images/FILE_RR_00054.jpg",
    "00061": "https://content.disignum.it/jvtradenet/images/FILE_RR_00061.jpg",
    "00062": "https://content.disignum.it/jvtradenet/images/FILE_RR_00062.jpg",
    "00063": "https://content.disignum.it/jvtradenet/images/FILE_RR_00063.jpg",
    "00064": "https://content.disignum.it/jvtradenet/images/FILE_RR_00064.jpg",
    "00071": "https://content.disignum.it/jvtradenet/images/FILE_RR_00071.jpg",
    "00072": "https://content.disignum.it/jvtradenet/images/FILE_RR_00072.jpg",
    "00073": "https://content.disignum.it/jvtradenet/images/FILE_RR_00073.jpg",
    "00074": "https://content.disignum.it/jvtradenet/images/FILE_RR_00074.jpg",
    "00081": "https://content.disignum.it/jvtradenet/images/FILE_RR_00081.jpg",
    "00082": "https://content.disignum.it/jvtradenet/images/FILE_RR_00082.jpg",
    "00083": "https://content.disignum.it/jvtradenet/images/FILE_RR_00083.jpg",
    "00084": "https://content.disignum.it/jvtradenet/images/FILE_RR_00084.jpg",
    "00091": "https://content.disignum.it/jvtradenet/images/FILE_RR_00091.jpg",
    "00092": "https://content.disignum.it/jvtradenet/images/FILE_RR_00092.jpg",
    "00093": "https://content.disignum.it/jvtradenet/images/FILE_RR_00093.jpg",
    "00094": "https://content.disignum.it/jvtradenet/images/FILE_RR_00094.jpg",
    "00101": "https://content.disignum.it/jvtradenet/images/FILE_RR_00101.jpg",
    "00102": "https://content.disignum.it/jvtradenet/images/FILE_RR_00102.jpg",
    "00103": "https://content.disignum.it/jvtradenet/images/FILE_RR_00103.jpg",
    "00104": "https://content.disignum.it/jvtradenet/images/FILE_RR_00104.jpg",
    "00111": "https://content.disignum.it/jvtradenet/images/FILE_RR_00111.jpg",
    "00112": "https://content.disignum.it/jvtradenet/images/FILE_RR_00112.jpg",
    "00113": "https://content.disignum.it/jvtradenet/images/FILE_RR_00113.jpg",
    "00114": "https://content.disignum.it/jvtradenet/images/FILE_RR_00114.jpg",
    "00121": "https://content.disignum.it/jvtradenet/images/FILE_RR_00121.jpg",
    "00122": "https://content.disignum.it/jvtradenet/images/FILE_RR_00122.jpg",
    "00123": "https://content.disignum.it/jvtradenet/images/FILE_RR_00123.jpg",
    "00124": "https://content.disignum.it/jvtradenet/images/FILE_RR_00124.jpg",
    "D0001": "https://content.disignum.it/jvtradenet/images/FILE_D0001.jpg",
    "D0002": "https://content.disignum.it/jvtradenet/images/FILE_D0002.jpg",
    "D0003": "https://content.disignum.it/jvtradenet/images/FILE_D0003.jpg",
    "D0004": "https://content.disignum.it/jvtradenet/images/FILE_D0004.jpg",
    "D0011": "https://content.disignum.it/jvtradenet/images/FILE_D0011.jpg",
    "D0012": "https://content.disignum.it/jvtradenet/images/FILE_D0012.jpg",
    "D0013": "https://content.disignum.it/jvtradenet/images/FILE_D0013.jpg",
    "D0014": "https://content.disignum.it/jvtradenet/images/FILE_D0014.jpg",
    "D0021": "https://content.disignum.it/jvtradenet/images/FILE_D0021.jpg",
    "D0022": "https://content.disignum.it/jvtradenet/images/FILE_D0022.jpg",
    "D0023": "https://content.disignum.it/jvtradenet/images/FILE_D0023.jpg",
    "D0024": "https://content.disignum.it/jvtradenet/images/FILE_D0024.jpg",
    "D0031": "https://content.disignum.it/jvtradenet/images/FILE_D0031.jpg",
    "D0032": "https://content.disignum.it/jvtradenet/images/FILE_D0032.jpg",
    "D0033": "https://content.disignum.it/jvtradenet/images/FILE_D0033.jpg",
    "D0034": "https://content.disignum.it/jvtradenet/images/FILE_D0034.jpg",
    "D0041": "https://content.disignum.it/jvtradenet/images/FILE_D0041.jpg",
    "D0042": "https://content.disignum.it/jvtradenet/images/FILE_D0042.jpg",
    "D0043": "https://content.disignum.it/jvtradenet/images/FILE_D0043.jpg",
    "D0044": "https://content.disignum.it/jvtradenet/images/FILE_D0044.jpg",
    "D0051": "https://content.disignum.it/jvtradenet/images/FILE_D0051.jpg",
    "D0052": "https://content.disignum.it/jvtradenet/images/FILE_D0052.jpg",
    "D0053": "https://content.disignum.it/jvtradenet/images/FILE_D0053.jpg",
    "D0054": "https://content.disignum.it/jvtradenet/images/FILE_D0054.jpg",
    "D0061": "https://content.disignum.it/jvtradenet/images/FILE_D0061.jpg",
    "D0062": "https://content.disignum.it/jvtradenet/images/FILE_D0062.jpg",
    "D0063": "https://content.disignum.it/jvtradenet/images/FILE_D0063.jpg",
    "D0064": "https://content.disignum.it/jvtradenet/images/FILE_D0064.jpg",
    "D0071": "https://content.disignum.it/jvtradenet/images/FILE_D0071.jpg",
    "D0072": "https://content.disignum.it/jvtradenet/images/FILE_D0072.jpg",
    "D0073": "https://content.disignum.it/jvtradenet/images/FILE_D0073.jpg",
    "D0074": "https://content.disignum.it/jvtradenet/images/FILE_D0074.jpg",
    "D0081": "https://content.disignum.it/jvtradenet/images/FILE_D0081.jpg",
    "D0082": "https://content.disignum.it/jvtradenet/images/FILE_D0082.jpg",
    "D0083": "https://content.disignum.it/jvtradenet/images/FILE_D0083.jpg",
    "D0084": "https://content.disignum.it/jvtradenet/images/FILE_D0084.jpg",
    "D0091": "https://content.disignum.it/jvtradenet/images/FILE_D0091.jpg",
    "D0092": "https://content.disignum.it/jvtradenet/images/FILE_D0092.jpg",
    "D0093": "https://content.disignum.it/jvtradenet/images/FILE_D0093.jpg",
    "D0094": "https://content.disignum.it/jvtradenet/images/FILE_D0094.jpg",
    "D0101": "https://content.disignum.it/jvtradenet/images/FILE_D0101.jpg",
    "D0102": "https://content.disignum.it/jvtradenet/images/FILE_D0102.jpg",
    "D0103": "https://content.disignum.it/jvtradenet/images/FILE_D0103.jpg",
    "D0104": "https://content.disignum.it/jvtradenet/images/FILE_D0104.jpg",
    "D0111": "https://content.disignum.it/jvtradenet/images/FILE_D0111.jpg",
    "D0112": "https://content.disignum.it/jvtradenet/images/FILE_D0112.jpg",
    "D0113": "https://content.disignum.it/jvtradenet/images/FILE_D0113.jpg",
    "D0114": "https://content.disignum.it/jvtradenet/images/FILE_D0114.jpg",
    "D0121": "https://content.disignum.it/jvtradenet/images/FILE_D0121.jpg",
    "D0122": "https://content.disignum.it/jvtradenet/images/FILE_D0122.jpg",
    "D0123": "https://content.disignum.it/jvtradenet/images/FILE_D0123.jpg",
    "D0124": "https://content.disignum.it/jvtradenet/images/FILE_D0124.jpg",
    "D0131": "https://content.disignum.it/jvtradenet/images/FILE_D0131.jpg",
    "D0132": "https://content.disignum.it/jvtradenet/images/FILE_D0132.jpg",
    "D0133": "https://content.disignum.it/jvtradenet/images/FILE_D0133.jpg",
    "D0134": "https://content.disignum.it/jvtradenet/images/FILE_D0134.jpg",
};
const codeRunningMeterRates = {"R1B": 2500, "RZ1": 1500, "R1Z": 1500, "R1M": 1500, "R1A": 2000, "RM1": 1500, "RB1": 2500, "RA1": 2000};
const rfrescoReadyPanelPrices = {"Б12": [18906, false], "Б24": [30570, false], "Б26": [4537, false], "Б36": [23876, false], "Б37": [29318, false], "Б39": [31693, false], "Б4": [2100, false], "Б44": [30264, false], "Б45": [43305, false], "Б46": [1000, false], "Б49": [45380, false], "Б50": [45018, false], "Б57": [17180, false], "Б58": [22643, false], "Б61": [43794, false], "Б74": [10096, false], "Б75": [11621, false], "Б77": [16532, false], "Б78": [19958, false], "Б80": [12100, false], "Б81": [26100, false], "Б82": [16300, true]};

const wallArtSourceFiles = {
    "Creativille:061003": "img/textures/creativille-061003-art.webp",
    "Creativille:061011": "img/textures/creativille-061011-art.webp",
    "Room Reform:B0404": "img/textures/room-reform-b0404-art.webp",
    "Room Reform:C0401": "img/textures/room-reform-c0401-art.webp",
    "Room Reform:C8301": "img/textures/room-reform-c8301-art.webp",
    "Room Reform:C8901": "img/textures/room-reform-c8901-art.webp"
};

const creativille3dTextures = {
    '066120': 'img/textures/creativille-066120-3d.jpg',
    '837505': 'img/textures/creativille-837505-3d.jpg'
};

const photoPannoTitle = 'Фотообои-панно';


const frescoProfiles = {
    Affresco: {
        material: 'Флизелиновая основа и декоративная штукатурка',
        description: 'Изображение наносится на рельефную декоративную штукатурку с защитным покрытием. Полотно изготавливается по размерам стены.',
        minimumArea: '2 м²',
        production: '5–7 рабочих дней по прайсу фабрики',
        showReferencePrices: true,
        textures: Object.entries({Velure:3900, Beze:5200, Velatura:5800, Sabbia:6200, Pietra:7600,
            Craquelure:7000, Colore:5200, 'Colore Light':5200, Satin:3600, Savanna:4700})
            .map(([name, price]) => ({name, price}))
    },
    Alltowall: {
        minimumArea: '3 м²',
        showReferencePrices: true
    },
    'Ортограф': {showReferencePrices: true}
};

const roomReformPannoProfile = {
    textures: [{name: 'Флиз RM', price: 1750}, {name: 'Винил RZ', price: 1500}],
    showReferencePrices: true
};

const affrescoLinesProfile = {
    specifications: {
        'Максимальный размер без стыков': '750 × 315 см',
        'Варианты фона': '36 цветов, возможен индивидуальный цвет',
        'Цвет рисунка': 'Золото, серебро, платина, медь, белый, чёрный',
        'Дизайн': 'Возможен индивидуальный дизайн'
    }
};

const creativillePannoProfile = {
    material: 'Флизелиновая основа',
    description: 'Фотообои-панно изготавливаются по размерам стены.',
    showReferencePrices: true,
    specifications: {
        'Тип полотна': 'Шовное (1 м) или бесшовное (3 м)',
        'Печать': 'Латексными чернилами',
        'Свойства': 'Прочное, влагостойкое покрытие',
        'Монтаж': 'Полосы шовного панно подрезаны для стыковки'
    }
};

const frescoDetails = {
    'Affresco:ID139729': {
        title: 'Плакучая ива',
        collection: 'Ботаника · Сады',
        referenceSize: '145 × 100 см (пропорции исходного сюжета)',
        textures: [{"name": "Velure", "price": 3900}, {"name": "Beze", "price": 5200}, {"name": "Velatura", "price": 5800}, {"name": "Sabbia", "price": 6200}, {"name": "Pietra", "price": 7600}, {"name": "Craquelure", "price": 7000}, {"name": "Colore", "price": 5200}, {"name": "Colore Light", "price": 5200}, {"name": "Satin", "price": 3600}, {"name": "Savanna", "price": 4700}],
        description: 'Декоративная фреска из раздела «Сады» с изображением плакучей ивы. Размер полотна задаётся при заказе.'
    },
    'Alltowall:s742': {
        photos: ["https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_interior.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_preview.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_detail_01.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_detail_02.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_detail_03.jpg"],
        minimumArea: '3 м²',
        description: 'Пастельный цветочный сюжет с альстромериями для спокойного интерьера спальни или гостиной.'
    },
    'Alltowall:s280': {
        excludedTextures: ['AURA'],
        sourceImage: 'https://alltowall.ru/upload/shop_5/6/4/6/item_6461/s280_preview_original.jpg'
    },
    'Room Reform:C8301': {
        photos: ['img/textures/photo-room-reform-c8301.jpg']
    },
    'Room Reform:C0401': {
        photos: ['img/textures/photo-room-reform-c0401.jpg',
            'https://roomreform.ru/upload/iblock/fc7/gu8we7b1l8u1bs1cv0otj8cn4k9sry4a.jpg']
    },
    'Room Reform:C8901': {
        description: 'Фотопанно Amaranth от JV LAB. Печатается по индивидуальным размерам.',
        photos: [
            'img/textures/photo-room-reform-c8901.jpg',
            'https://roomreform.ru/upload/iblock/986/i0uxjo77ruf685tsqh05vwsyiizv78ok.jpg'
        ]
    }
};

function frescoInfo(item) {
    let profile = item.kind === 'Авторские обои на заказ' ? {} : frescoProfiles[item.brand] || {};
    if (item.kind === 'Панно Lines') profile = affrescoLinesProfile;
    if (item.brand === 'Room Reform' && item.kind === 'Фотопанно') profile = roomReformPannoProfile;
    if (item.brand === 'Creativille' && item.kind === photoPannoTitle) profile = creativillePannoProfile;
    const detail = frescoDetails[item.brand + ':' + item.sku] || {};
    const combined = {...profile, ...item, ...detail};
    const localArt = wallArtSourceFiles[item.brand + ':' + item.sku];
    if (localArt) combined.sourceImage = localArt;
    if (localArt && item.brand === 'Creativille') {
        combined.photos = [localArt];
        combined.imageBackup = localArt;
        combined.cleanDesignCredit = true;
    }
    if (item.brand === 'Creativille' && Object.hasOwn(creativille3dTextures, item.sku)) {
        const texture = creativille3dTextures[item.sku];
        combined.sourceImage = texture;
        combined.thumbnail = texture;
        combined.cleanDesignCredit = true;
    }
    if (item.brand === 'Ортограф' && item.kind === 'Фреска' && !combined.textures) {
        combined.textures = catalogTextures['Ортограф'];
    }
    if (item.kind === 'Фактура фрески') combined.img ||= productTextures(item)[0]?.image || '';
    if (item.brand === 'Alltowall') {
        combined.textures = catalogTextures.Alltowall.filter(texture =>
            !combined.excludedTextures?.includes(texture.name));
    }
    if (item.brand === 'CoDe') {
        const [base, design] = item.sku.split(' ');
        const pattern = codePatternFiles[design];
        const rate = codeRunningMeterRates[base];
        if (pattern) {
            combined.patternImage = pattern;
            combined.sourceImage = pattern;
            combined.photos = [...new Set([...(combined.photos || []), combined.img, pattern].filter(Boolean))];
        }
        if (rate) {
            combined.showReferencePrices = true;
            combined.supplierPrice = rate.toLocaleString('ru-RU') + ' ₽ / пог. м';
        }
    }
    if (item.brand === 'RFresco') {
        const readyPanel = rfrescoReadyPanelPrices[item.sku];
        combined.showReferencePrices = true;
        if (readyPanel) {
            const [price, from] = readyPanel;
            combined.supplierPrice = (from ? 'от ' : '') + price.toLocaleString('ru-RU') + ' ₽ / полотно';
        } else {
            combined.textures = catalogTextures.RFresco;
        }
    }
    const rates = (combined.textures || []).filter(texture => !texture.unavailable).map(texture => texture.price).filter(price => Number.isFinite(price) && price > 0);
    if (rates.length) {
        combined.supplierPrice = 'от ' + frescoPricePerMeter(Math.min(...rates));
    }
    return combined;
}

function frescoPricePerMeter(price) {
    return price.toLocaleString('ru-RU') + ' ₽/м²';
}

function frescoLink(item) {
    return 'fresco.html?' + new URLSearchParams({brand: item.brand, sku: item.sku});
}

function wallArtCategory(item) {
    if (item.kind === 'Авторские обои на заказ') return 'wallpaper';
    return ['Фотопанно', 'Панно Lines', 'Панно под заказ', photoPannoTitle].includes(item.kind) ? 'panno' : 'fresco';
}
