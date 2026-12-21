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
        combined.specifications = {...combined.specifications, 'Код материала':base, 'Единица расчёта':'Погонный метр'};
        const fixedMaterial = {R1B:'Винил на флизелине', RB1:'Винил на флизелине',RZ1:'Винил на флизелине',R1Z:'Винил на флизелине',R1M:'Матовый флизелин',RM1:'Матовый флизелин',R1A:'Флизелин',RA1:'Флизелин'}[base];
        if (fixedMaterial) {combined.material ||= fixedMaterial; combined.texture ||= fixedMaterial+' ('+base+')';}
        if (/^(R1B|RB1)$/.test(base)) combined.specifications['Ширина полотна']='96 см';
        if (/^(R1Z|RZ1|R1M|RM1|R1A|RA1)$/.test(base)) combined.specifications['Ширина полотна']='100 см';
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
    // Keep supplier collection names; use the brand as the index when the supplier has no series.
    combined.collection ||= combined.collections?.[0] || combined.brand;
    if (!combined.collections?.length) combined.collections = [combined.collection];
    if (combined.collection && !combined.collections.includes(combined.collection)) combined.collections = [combined.collection,...combined.collections];
    if (!combined.material && combined.brand === 'RFresco' && combined.collection !== 'SALE') combined.material = 'Флизелиновая основа и декоративное покрытие (зависит от фактуры)';
    if (!combined.material && combined.brand === 'Room Reform') combined.material = 'Флизелин или винил';
    if (!combined.material && combined.brand === 'Ортограф' && combined.kind === 'Фреска') combined.material = 'Декоративная штукатурка или ЭКО-фактура';
    if (combined.brand === 'Creativille' && combined.kind === photoPannoTitle) combined.showReferencePrices = true;
    const rates = productTextures(combined).filter(texture => !texture.unavailable).map(texture => texture.price).filter(price => Number.isFinite(price) && price > 0);
    if (rates.length) {
        combined.supplierPrice = 'от ' + frescoPricePerMeter(Math.min(...rates));
    }
    return artworkImages(combined);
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

// Only reviewed, exact SKU matches. Raw supplier rows are retained for restoration.
const hiddenArtwork = new Set(["Affresco:ID135612","Affresco:ID135647","Affresco:ID138130"]);
const restoredArtwork = {"Affresco:6883":"https://affresco.ru/upload/iblock/a46/n8tf9syjaok4kau6nrlsyv0oi41ep90t/6883.jpg","Affresco:6885":"https://affresco.ru/upload/iblock/e7e/3970wy3xfsglwb1fblz36932c1s54msn/6885.jpg","Affresco:6888":"https://affresco.ru/upload/iblock/9fb/q55yilxi5crigrxvsbw84v0hlp023337/6888.jpg","Affresco:6919":"https://affresco.ru/upload/iblock/311/aqlt91gxk3ec7s9bactnrxncadj7s5tf/6919.jpg","Affresco:6939":"https://affresco.ru/upload/iblock/b73/d6hclyjrschm7ee797uikvkcqplezp0t/6939.jpg","Affresco:6906":"https://affresco.ru/upload/resize_cache/iblock/aa159b16ba/oouzdqc1a9lxfzzxet8z4fhogjcavghx/1740_1200_1379f0dd385b6f6bb5efd54096e76b093/6906.jpg","Creativille:064020":"https://creativille.ru/upload/resize_cache/iblock/8db/1600_864_0/anwb26hdd9m2tx3vygxrtitth07majos.jpg","Affresco:ID138551":"https://affresco.ru/upload/resize_cache/iblock/e837ab9652/9zvmjery7m29586b2rjbpecdpvltyium/1740_1200_1379f0dd385b6f6bb5efd54096e76b093/id138551.jpg","Affresco:6899":"https://affresco.ru/upload/iblock/dc3/u060jubvwznb2fg0amcf933y4ne98ibr/6899.jpg","Affresco:6880":"https://affresco.ru/upload/iblock/aef/73cfabulzsmfm6k54iofhiyg2s74znx9/6880.jpg","Affresco:6889":"https://affresco.ru/upload/iblock/434/bm8dwcij6qnh343ijhk1tlpvvkt4ou6d/6889.jpg","Affresco:6917":"https://affresco.ru/upload/iblock/98d/a3u4vnftt99fxr0iwpj1g232chr0ofma/6917.jpg"};
const obsoleteBackups = new Set(["Affresco:ID138368","Affresco:ID138388","Affresco:6311","Affresco:6340","Affresco:6472","Affresco:6480","Affresco:6483","Affresco:6501","Affresco:6545","Affresco:6700","Affresco:7041","Affresco:7052","Affresco:7054","Affresco:7057","Affresco:7080","Affresco:7086","Affresco:7088","Affresco:7104","Affresco:7109","Affresco:7110","Affresco:7112","Affresco:7116","Affresco:7135","Affresco:7138","Affresco:7146","Affresco:7180","Affresco:7182","Affresco:7244","Affresco:7246","Affresco:7248","Affresco:7250","Affresco:9543","Affresco:9544","Affresco:9545","Affresco:9550","Affresco:9551","Affresco:9661","Affresco:9663","Affresco:9680","Affresco:9693","Affresco:9697","Affresco:9698","Affresco:9715","Affresco:9717","Affresco:9718","Affresco:9719","Affresco:9720","Affresco:ID13317","Affresco:ID13359","Affresco:ID13365","Affresco:ID135592","Affresco:ID135607","Affresco:ID135608","Affresco:ID135609","Affresco:ID135610","Affresco:ID135614","Affresco:ID135615","Affresco:ID135617","Affresco:ID135632","Affresco:ID135644","Affresco:ID135655","Affresco:ID135704","Affresco:ID135705","Affresco:ID135712","Affresco:ID135715","Affresco:ID135717","Affresco:ID135718","Affresco:ID135721","Affresco:ID135722","Affresco:ID135724","Affresco:ID135725","Affresco:ID135733","Affresco:ID135744","Affresco:ID135747","Affresco:ID135750","Affresco:ID135751","Affresco:ID135762","Affresco:ID135765","Affresco:ID135766","Affresco:ID135767","Affresco:ID135768","Affresco:ID135770","Affresco:ID135771","Affresco:ID135772","Affresco:ID135773","Affresco:ID135775","Affresco:ID135776","Affresco:ID135779","Affresco:ID135780","Affresco:ID135782","Affresco:ID135785","Affresco:ID135786","Affresco:ID135788","Affresco:ID135790","Affresco:ID135791","Affresco:ID135792","Affresco:ID135796","Affresco:ID135799","Affresco:ID135802","Affresco:ID135803","Affresco:ID135804","Affresco:ID135805","Affresco:ID135806","Affresco:ID135807","Affresco:ID135812","Affresco:ID135814","Affresco:ID135815","Affresco:ID135816","Affresco:ID135818","Affresco:ID135819","Affresco:ID135820","Affresco:ID135822","Affresco:ID135823","Affresco:ID135824","Affresco:ID135825","Affresco:ID135826","Affresco:ID135827","Affresco:ID135828","Affresco:ID135830","Affresco:ID135832","Affresco:ID135833","Affresco:ID135834","Affresco:ID135836","Affresco:ID135837","Affresco:ID135841","Affresco:ID135843","Affresco:ID135848","Affresco:ID135851","Affresco:ID135852","Affresco:ID135853","Affresco:ID135858","Affresco:ID135861","Affresco:ID135862","Affresco:ID135866","Affresco:ID135867","Affresco:ID135871","Affresco:ID135872","Affresco:ID135876","Affresco:ID135878","Affresco:ID135882","Affresco:ID135884","Affresco:ID135886","Affresco:ID135889","Affresco:ID135919","Affresco:ID135928","Affresco:ID135945","Affresco:ID135953","Affresco:ID135955","Affresco:ID135970","Affresco:ID135971","Affresco:ID135972","Affresco:ID135973","Affresco:ID135974","Affresco:ID135975","Affresco:ID135976","Affresco:ID135977","Affresco:ID135978","Affresco:ID135979","Affresco:ID135980","Affresco:ID135981","Affresco:ID135982","Affresco:ID135983","Affresco:ID135984","Affresco:ID135985","Affresco:ID135986","Affresco:ID135987","Affresco:ID135988","Affresco:ID135989","Affresco:ID135990","Affresco:ID135991","Affresco:ID135992","Affresco:ID135993","Affresco:ID135994","Affresco:ID135995","Affresco:ID135996","Affresco:ID135997","Affresco:ID135998","Affresco:ID135999","Affresco:ID136000","Affresco:ID136001","Affresco:ID136002","Affresco:ID136003","Affresco:ID136004","Affresco:ID136005","Affresco:ID136006","Affresco:ID136007","Affresco:ID136008","Affresco:ID136009","Affresco:ID136010","Affresco:ID136011","Affresco:ID136012","Affresco:ID136013","Affresco:ID136014","Affresco:ID136015","Affresco:ID136016","Affresco:ID136017","Affresco:ID136018","Affresco:ID136019","Affresco:ID136020","Affresco:ID136021","Affresco:ID136022","Affresco:ID136023","Affresco:ID136024","Affresco:ID136025","Affresco:ID136026","Affresco:ID136027","Affresco:ID136028","Affresco:ID136029","Affresco:ID136030","Affresco:ID136032","Affresco:ID136033","Affresco:ID136035","Affresco:ID136036","Affresco:ID136037","Affresco:ID136038","Affresco:ID136039","Affresco:ID136040","Affresco:ID136041","Affresco:ID136042","Affresco:ID136043","Affresco:ID136044","Affresco:ID136045","Affresco:ID136046","Affresco:ID136047","Affresco:ID136048","Affresco:ID136049","Affresco:ID136050","Affresco:ID136051","Affresco:ID136052","Affresco:ID136053","Affresco:ID136054","Affresco:ID136055","Affresco:ID136056","Affresco:ID136057","Affresco:ID136058","Affresco:ID136059","Affresco:ID136060","Affresco:ID136061","Affresco:ID136062","Affresco:ID136063","Affresco:ID136064","Affresco:ID136065","Affresco:ID136066","Affresco:ID136067","Affresco:ID136068","Affresco:ID136069","Affresco:ID136070","Affresco:ID136071","Affresco:ID136072","Affresco:ID136073","Affresco:ID136074","Affresco:ID136075","Affresco:ID136076","Affresco:ID136077","Affresco:ID136078","Affresco:ID136079","Affresco:ID136081","Affresco:ID136082","Affresco:ID136083","Affresco:ID136084","Affresco:ID136085","Affresco:ID136086","Affresco:ID136087","Affresco:ID136088","Affresco:ID136089","Affresco:ID136090","Affresco:ID136091","Affresco:ID136093","Affresco:ID136094","Affresco:ID136097","Affresco:ID136098","Affresco:ID136100","Affresco:ID136101","Affresco:ID136102","Affresco:ID136104","Affresco:ID136105","Affresco:ID136106","Affresco:ID136107","Affresco:ID136108","Affresco:ID136109","Affresco:ID136110","Affresco:ID136111","Affresco:ID136112","Affresco:ID136113","Affresco:ID136114","Affresco:ID136115","Affresco:ID136116","Affresco:ID136118","Affresco:ID136119","Affresco:ID136120","Affresco:ID136121","Affresco:ID136122","Affresco:ID136123","Affresco:ID136124","Affresco:ID136125","Affresco:ID136126","Affresco:ID136127","Affresco:ID136128","Affresco:ID136129","Affresco:ID136132","Affresco:ID136133","Affresco:ID136134","Affresco:ID136135","Affresco:ID136136","Affresco:ID136137","Affresco:ID136138","Affresco:ID136139","Affresco:ID136145","Affresco:ID136146","Affresco:ID136147","Affresco:ID136148","Affresco:ID136149","Affresco:ID136150","Affresco:ID136151","Affresco:ID136160","Affresco:ID136161","Affresco:ID136162","Affresco:ID136163","Affresco:ID136164","Affresco:ID136165","Affresco:ID136166","Affresco:ID136167","Affresco:ID136168","Affresco:ID136170","Affresco:ID136171","Affresco:ID136172","Affresco:ID136173","Affresco:ID136174","Affresco:ID136175","Affresco:ID136176","Affresco:ID136177","Affresco:ID136179","Affresco:ID136180","Affresco:ID136182","Affresco:ID136183","Affresco:ID136184","Affresco:ID136185","Affresco:ID136188","Affresco:ID136189","Affresco:ID136190","Affresco:ID136191","Affresco:ID136192","Affresco:ID136193","Affresco:ID136194","Affresco:ID136195","Affresco:ID136196","Affresco:ID136197","Affresco:ID136198","Affresco:ID136199","Affresco:ID136200","Affresco:ID136201","Affresco:ID136204","Affresco:ID136205","Affresco:ID136206","Affresco:ID136207","Affresco:ID136208","Affresco:ID136209","Affresco:ID136210","Affresco:ID136211","Affresco:ID136212","Affresco:ID136213","Affresco:ID136214","Affresco:ID136215","Affresco:ID136216","Affresco:ID136217","Affresco:ID136218","Affresco:ID136219","Affresco:ID136220","Affresco:ID136222","Affresco:ID136223","Affresco:ID136224","Affresco:ID136225","Affresco:ID136226","Affresco:ID136227","Affresco:ID136228","Affresco:ID136229","Affresco:ID136230","Affresco:ID136231","Affresco:ID136232","Affresco:ID136233","Affresco:ID136234","Affresco:ID136236","Affresco:ID136238","Affresco:ID136239","Affresco:ID136240","Affresco:ID136241","Affresco:ID136242","Affresco:ID136243","Affresco:ID136244","Affresco:ID136245","Affresco:ID136246","Affresco:ID136247","Affresco:ID136248","Affresco:ID136249","Affresco:ID136250","Affresco:ID136251","Affresco:ID136252","Affresco:ID136253","Affresco:ID136255","Affresco:ID136256","Affresco:ID136257","Affresco:ID136258","Affresco:ID136259","Affresco:ID136260","Affresco:ID136261","Affresco:ID136262","Affresco:ID136263","Affresco:ID136264","Affresco:ID136265","Affresco:ID136266","Affresco:ID136267","Affresco:ID136269","Affresco:ID136270","Affresco:ID136271","Affresco:ID136272","Affresco:ID136273","Affresco:ID136274","Affresco:ID136275","Affresco:ID136276","Affresco:ID136277","Affresco:ID136278","Affresco:ID136279","Affresco:ID136280","Affresco:ID136281","Affresco:ID136282","Affresco:ID136283","Affresco:ID136284","Affresco:ID136285","Affresco:ID136286","Affresco:ID136287","Affresco:ID136288","Affresco:ID136289","Affresco:ID136290","Affresco:ID136291","Affresco:ID136292","Affresco:ID136293","Affresco:ID136294","Affresco:ID136295","Affresco:ID136296","Affresco:ID136297","Affresco:ID136298","Affresco:ID136299","Affresco:ID136300","Affresco:ID136301","Affresco:ID136303","Affresco:ID136304","Affresco:ID136305","Affresco:ID136306","Affresco:ID136307","Affresco:ID136308","Affresco:ID136309","Affresco:ID136310","Affresco:ID136311","Affresco:ID136312","Affresco:ID136313","Affresco:ID136314","Affresco:ID136315","Affresco:ID136316","Affresco:ID136317","Affresco:ID136318","Affresco:ID136319","Affresco:ID136321","Affresco:ID136322","Affresco:ID136323","Affresco:ID136324","Affresco:ID136325","Affresco:ID136326","Affresco:ID136327","Affresco:ID136328","Affresco:ID136329","Affresco:ID136330","Affresco:ID136331","Affresco:ID136332","Affresco:ID136333","Affresco:ID136334","Affresco:ID136335","Affresco:ID136336","Affresco:ID136337","Affresco:ID136338","Affresco:ID136339","Affresco:ID136340","Affresco:ID136341","Affresco:ID136342","Affresco:ID136343","Affresco:ID136344","Affresco:ID136345","Affresco:ID136346","Affresco:ID136348","Affresco:ID136349","Affresco:ID136350","Affresco:ID136351","Affresco:ID136352","Affresco:ID136353","Affresco:ID136355","Affresco:ID136356","Affresco:ID136357","Affresco:ID136358","Affresco:ID136359","Affresco:ID136360","Affresco:ID136361","Affresco:ID136362","Affresco:ID136363","Affresco:ID136364","Affresco:ID136365","Affresco:ID136367","Affresco:ID136368","Affresco:ID136369","Affresco:ID136370","Affresco:ID136371","Affresco:ID136373","Affresco:ID136375","Affresco:ID136376","Affresco:ID136377","Affresco:ID136378","Affresco:ID136379","Affresco:ID136380","Affresco:ID136381","Affresco:ID136382","Affresco:ID136383","Affresco:ID136384","Affresco:ID136385","Affresco:ID136386","Affresco:ID136387","Affresco:ID136388","Affresco:ID136389","Affresco:ID136390","Affresco:ID136391","Affresco:ID136392","Affresco:ID136393","Affresco:ID136394","Affresco:ID136395","Affresco:ID136396","Affresco:ID136397","Affresco:ID136398","Affresco:ID136399","Affresco:ID136400","Affresco:ID136401","Affresco:ID136402","Affresco:ID136403","Affresco:ID136404","Affresco:ID136407","Affresco:ID136409","Affresco:ID136616","Affresco:ID136617","Affresco:ID136618","Affresco:ID136619","Affresco:ID136620","Affresco:ID136622","Affresco:ID136624","Affresco:ID136625","Affresco:ID136626","Affresco:ID136627","Affresco:ID136628","Affresco:ID136629","Affresco:ID136630","Affresco:ID136631","Affresco:ID136632","Affresco:ID136633","Affresco:ID136634","Affresco:ID136635","Affresco:ID137600","Affresco:ID137601","Affresco:ID137602","Affresco:ID137603","Affresco:ID137604","Affresco:ID137605","Affresco:ID137607","Affresco:ID137608","Affresco:ID137609","Affresco:ID137610","Affresco:ID137611","Affresco:ID137612","Affresco:ID137625","Affresco:ID137626","Affresco:ID137627","Affresco:ID137628","Affresco:ID137629","Affresco:ID137630","Affresco:ID137631","Affresco:ID137632","Affresco:ID137633","Affresco:ID137634","Affresco:ID137635","Affresco:ID137636","Affresco:ID137637","Affresco:ID137638","Affresco:ID137639","Affresco:ID137640","Affresco:ID137641","Affresco:ID137642","Affresco:ID137643","Affresco:ID137644","Affresco:ID137645","Affresco:ID137646","Affresco:ID137648","Affresco:ID137649","Affresco:ID137650","Affresco:ID137651","Affresco:ID137652","Affresco:ID137653","Affresco:ID137654","Affresco:ID137655","Affresco:ID137656","Affresco:ID137657","Affresco:ID137658","Affresco:ID137659","Affresco:ID137660","Affresco:ID137661","Affresco:ID137662","Affresco:ID137663","Affresco:ID137664","Affresco:ID137665","Affresco:ID137666","Affresco:ID137667","Affresco:ID137668","Affresco:ID137669","Affresco:ID137670","Affresco:ID137671","Affresco:ID137672","Affresco:ID137673","Affresco:ID137674","Affresco:ID137675","Affresco:ID137677","Affresco:ID137678","Affresco:ID137679","Affresco:ID137680","Affresco:ID137681","Affresco:ID137682","Affresco:ID137683","Affresco:ID137684","Affresco:ID137685","Affresco:ID137686","Affresco:ID137687","Affresco:ID137688","Affresco:ID137689","Affresco:ID138153","Affresco:ID138154","Affresco:ID138155","Affresco:ID138156","Affresco:ID138160","Affresco:ID138161","Affresco:ID138162","Affresco:ID138163","Affresco:ID138164","Affresco:ID138165","Affresco:ID138166","Affresco:ID138170","Affresco:ID138171","Affresco:ID138172","Affresco:ID138173","Affresco:ID138174","Affresco:ID138177","Affresco:ID138178","Affresco:ID138179","Affresco:ID138180","Affresco:ID138181","Affresco:ID138182","Affresco:ID138183","Affresco:ID138184","Affresco:ID138186","Affresco:ID138187","Affresco:ID138188","Affresco:ID138189","Affresco:ID138190","Affresco:ID138191","Affresco:ID138192","Affresco:ID138193","Affresco:ID138195","Affresco:ID138196","Affresco:ID138197","Affresco:ID138199","Affresco:ID138200","Affresco:ID138205","Affresco:ID138206","Affresco:ID138207","Affresco:ID138208","Affresco:ID138209","Affresco:ID138210","Affresco:ID138211","Affresco:ID138212","Affresco:ID138213","Affresco:ID138214","Affresco:ID138215","Affresco:ID138216","Affresco:ID138217","Affresco:ID138218","Affresco:ID138221","Affresco:ID138224","Affresco:ID138225","Affresco:ID138226","Affresco:ID138227","Affresco:ID138228","Affresco:ID138230","Affresco:ID138232","Affresco:ID138241","Affresco:ID138242","Affresco:ID138244","Affresco:ID138245","Affresco:ID138246","Affresco:ID138247","Affresco:ID138248","Affresco:ID138249","Affresco:ID138250","Affresco:ID138251","Affresco:ID138252","Affresco:ID138253","Affresco:ID138254","Affresco:ID138255","Affresco:ID138256","Affresco:ID138257","Affresco:ID138261","Affresco:ID138262","Affresco:ID138271","Affresco:ID138274","Affresco:ID138275","Affresco:ID138276","Affresco:ID138277","Affresco:ID138288","Affresco:ID138289","Affresco:ID138290","Affresco:ID138295","Affresco:ID138299","Affresco:ID138300","Affresco:ID138301","Affresco:ID138302","Affresco:ID138303","Affresco:ID138304","Affresco:ID138305","Affresco:ID138306","Affresco:ID138307","Affresco:ID138308","Affresco:ID138309","Affresco:ID138310","Affresco:ID138311","Affresco:ID138312","Affresco:ID138313","Affresco:ID138314","Affresco:ID138315","Affresco:ID138316","Affresco:ID138317","Affresco:ID138318","Affresco:ID138319","Affresco:ID138320","Affresco:ID138321","Affresco:ID138322","Affresco:ID138323","Affresco:ID138324","Affresco:ID138325","Affresco:ID138326","Affresco:ID138327","Affresco:ID138328","Affresco:ID138329","Affresco:ID138330","Affresco:ID138331","Affresco:ID138332","Affresco:ID138333","Affresco:ID138334","Affresco:ID138335","Affresco:ID138336","Affresco:ID138337","Affresco:ID138338","Affresco:ID138339","Affresco:ID138340","Affresco:ID138341","Affresco:ID138342","Affresco:ID138343","Affresco:ID138344","Affresco:ID138345","Affresco:ID138346","Affresco:ID138347","Affresco:ID138348","Affresco:ID138349","Affresco:ID138350","Affresco:ID138351","Affresco:ID138352","Affresco:ID138353","Affresco:ID138354","Affresco:ID138355","Affresco:ID138356","Affresco:ID138357","Affresco:ID138358","Affresco:ID138359","Affresco:ID138360","Affresco:ID138361","Affresco:ID138362","Affresco:ID138363","Affresco:ID138364","Affresco:ID138365","Affresco:ID138366","Affresco:ID138369","Affresco:ID138370","Affresco:ID138371","Affresco:ID138372","Affresco:ID138373","Affresco:ID138374","Affresco:ID138375","Affresco:ID138376","Affresco:ID138377","Affresco:ID138378","Affresco:ID138379","Affresco:ID138380","Affresco:ID138382","Affresco:ID138383","Affresco:ID138384","Affresco:ID138385","Affresco:ID138386","Affresco:ID138387","Affresco:ID138389","Affresco:ID138390","Affresco:ID138391","Affresco:ID138392","Affresco:ID138393","Affresco:ID138394","Affresco:ID138395","Affresco:ID138396","Affresco:ID138397","Affresco:ID138398","Affresco:ID138399","Affresco:ID138401","Affresco:ID138402","Affresco:ID138403","Affresco:ID138404","Affresco:ID138405","Affresco:ID138406","Affresco:ID138407","Affresco:ID138408","Affresco:ID138409","Affresco:ID138410","Affresco:ID138411","Affresco:ID138412","Affresco:ID138413","Affresco:ID138414","Affresco:ID138415","Affresco:ID138416","Affresco:ID138417","Affresco:ID138418","Affresco:ID138419","Affresco:ID138420","Affresco:ID138421","Affresco:ID138422","Affresco:ID138423","Affresco:ID138424","Affresco:ID138425","Affresco:ID138426","Affresco:ID138427","Affresco:ID138428","Affresco:ID138429","Affresco:ID138430","Affresco:ID138431","Affresco:ID138432","Affresco:ID138433","Affresco:ID138434","Affresco:ID138435","Affresco:ID138436","Affresco:ID138437","Affresco:ID138438","Affresco:ID138439","Affresco:ID138440","Affresco:ID138441","Affresco:ID138442","Affresco:ID138443","Affresco:ID138444","Affresco:ID138445","Affresco:ID138446","Affresco:ID138447","Affresco:ID138448","Affresco:ID138449","Affresco:ID138450","Affresco:ID138451","Affresco:ID138452","Affresco:ID138453","Affresco:ID138454","Affresco:ID138455","Affresco:ID138456","Affresco:ID138457","Affresco:ID138458","Affresco:ID138459","Affresco:ID138460","Affresco:ID138461","Affresco:ID138462","Affresco:ID138463","Affresco:ID138464","Affresco:ID138465","Affresco:ID138466","Affresco:ID138467","Affresco:ID138468","Affresco:ID138469","Affresco:ID138470","Affresco:ID138471","Affresco:ID138472","Affresco:ID138473","Affresco:ID138474","Affresco:ID138475","Affresco:ID138476","Affresco:ID138477","Affresco:ID138478","Affresco:ID138479","Affresco:ID138480","Affresco:ID138481","Affresco:ID138482","Affresco:ID138483","Affresco:ID138484","Affresco:ID138485","Affresco:ID138486","Affresco:ID138487","Affresco:ID138488","Affresco:ID138489","Affresco:ID138490","Affresco:ID138491","Affresco:ID138492","Affresco:ID138493","Affresco:ID138494","Affresco:ID138495","Affresco:ID138496","Affresco:ID138497","Affresco:ID138498","Affresco:ID138499","Affresco:ID138500","Affresco:ID138501","Affresco:ID138502","Affresco:ID138503","Affresco:ID138504","Affresco:ID138505","Affresco:ID138506","Affresco:ID138507","Affresco:ID138508","Affresco:ID138509","Affresco:ID138511","Affresco:ID138512","Affresco:ID138513","Affresco:ID138514","Affresco:ID138515","Affresco:ID138516","Affresco:ID138517","Affresco:ID138518","Affresco:ID138519","Affresco:ID138520","Affresco:ID138521","Affresco:ID138522","Affresco:ID138523","Affresco:ID138524","Affresco:ID138525","Affresco:ID138526","Affresco:ID138527","Affresco:ID138528","Affresco:ID138529","Affresco:ID138530","Affresco:ID138531","Affresco:ID138532","Affresco:ID138533","Affresco:ID138534","Affresco:ID138537","Affresco:ID138548","Affresco:ID138549","Affresco:ID138550","Affresco:ID138552","Affresco:ID138553","Affresco:ID138554","Affresco:ID138555","Affresco:ID139016","Affresco:id136623","Alltowall:s527","Alltowall:s528","Creativille:064003","Creativille:064014","Creativille:064026","Creativille:066227","Creativille:163002","Creativille:163034","Creativille:163038","Creativille:166004","Creativille:166006","Creativille:166012","Creativille:166016","Creativille:166024","Creativille:166035","Creativille:429501","Creativille:429502","Creativille:429505","Creativille:454707","Creativille:454708","Creativille:454710","Creativille:454715","Creativille:832101","Creativille:832102","Creativille:832106","Creativille:832107"]);
const rejectedArtImages = {"Affresco:ID139745":["https://affresco.ru/upload/iblock/5d3/b9z55culmpsmozfnr2fze0wgeu6szhn1/id139745.jpg"],"Alltowall:s216":["https://alltowall.ru/upload/shop_5/6/2/2/item_6223/s216_interior_new_02.jpg"],"Alltowall:s183":["https://alltowall.ru/upload/shop_5/6/1/2/item_6127/s183_interior_01.jpg"],"Alltowall:s728":["https://alltowall.ru/upload/shop_5/9/8/7/item_9877/s728_preview.jpg"],"Alltowall:s679":["https://alltowall.ru/upload/shop_5/9/2/5/item_9250/s679_interior.jpg","https://alltowall.ru/upload/shop_5/9/2/5/item_9250/small_s679_interior.jpg"],"Alltowall:s604":["https://alltowall.ru/upload/shop_5/8/6/0/item_8605/s604_interior_02.jpg","https://alltowall.ru/upload/shop_5/8/6/0/item_8605/small_s604_interior_02.jpg"],"Alltowall:s588":["https://alltowall.ru/upload/shop_5/8/5/0/item_8504/s588_detail_01.jpg"],"Affresco:ID139747":["https://affresco.ru/upload/iblock/10f/sgdy4n4k8b86i7tobgs9745g6am64s62/id139747.jpg"],"Affresco:ID139646":["https://affresco.ru/upload/iblock/395/k9z8iqs8xmmmymv8vi4ljr98o6z2l3uo/id139646.jpg"],"Affresco:ID139645":["https://affresco.ru/upload/iblock/aff/qpqy35v5k9r0w4t78hxe9tkdyd7rxspy/id139645.jpg"],"Affresco:ID139647":["https://affresco.ru/upload/iblock/a71/12zjmnzejnyepn8jri9p8fd9jzgv529x/id139647.jpg"],"Affresco:ID139746":["https://affresco.ru/upload/iblock/45a/8yk6its3av4zdtfmuvs3ts3deammvh74/id139746.jpg"],"Affresco:ID139748":["https://affresco.ru/upload/iblock/9cb/iooiiuu7rqpbzkwspd305nn21bp97al4/id139748.jpg"],"Affresco:ID139649":["https://affresco.ru/upload/iblock/b34/stx4nofq1h7m2futridr1f37s81sp9u3/id139649.jpg"],"FACTURA:FACTURA-5726":["https://ffactura.ru/wp-content/uploads/2025/07/garland_01_fr2.jpg"],"FACTURA:FACTURA-5915":["https://ffactura.ru/wp-content/uploads/2025/07/int_palermo_01_.jpg"],"FACTURA:FACTURA-5975":["https://ffactura.ru/wp-content/uploads/2025/07/integral_map_01_fr2.jpg"],"Creativille:050708":["https://creativille.ru/upload/resize_cache/iblock/9a2/1600_864_0810f5081e002de77db88ddbe736ab9b0/qejbzt3yocaf44pmppqj4upzo7j14qis.jpg"],"Creativille:062505":["https://creativille.ru/upload/resize_cache/iblock/932/1600_864_09e60db1fa5a7011342da941b26218092/swq4n152p229limxskiqu60uq0p7bk61.jpg"],"Creativille:066211":["https://creativille.ru/upload/resize_cache/iblock/156/1600_864_0f46f8c7e91af5709940d179067e4dbde/5v8pviba2lndqgjkeo8rhjjgiyw90ky7.jpg","https://creativille.ru/upload/resize_cache/iblock/747/592_320_2/4nfybkfwwqyssq2hwata311bndygy5zo.jpg","https://creativille.ru/upload/resize_cache/iblock/f1e/1600_864_0f46f8c7e91af5709940d179067e4dbde/ry0xbj9i2rtl3pvyaxh1lfx3k7tisl72.jpg"],"Creativille:066212":["https://creativille.ru/upload/resize_cache/iblock/4c9/1600_864_0c1c7ae34c2eda386467b2e4b34aaf94a/2waxeqx92lubc011uhuwhpy94ao58jpg.jpg","https://creativille.ru/upload/resize_cache/iblock/6d5/592_320_2/l1oxrlddt3rcfqwc02wakhv5an2hn4d3.jpg","https://creativille.ru/upload/resize_cache/iblock/c21/1600_864_0c1c7ae34c2eda386467b2e4b34aaf94a/65y74fmcrqqd5tldyc5af780h0pspuvl.jpg"],"Creativille:066213":["https://creativille.ru/upload/resize_cache/iblock/61b/1600_864_0ef33d320f3ee5a49c86a2bb0bef6645e/p23r9dhf62rgkv6llwp2kwu3rgosfayi.jpg","https://creativille.ru/upload/resize_cache/iblock/f8b/592_320_2/lqshviylygrrdl96ytwnznb4zdjltbyo.jpg"],"Creativille:163005":["https://creativille.ru/upload/resize_cache/iblock/0b2/1600_864_0ca003d541dacf034c8b93bb159cb432d/f0dm6an4oxr67b9e37u7dfsbhjkq1nua.jpg","https://creativille.ru/upload/resize_cache/iblock/3dc/592_320_2/mhjuskcseqlouvxnmlanefxnlm9b99fg.jpg"],"Creativille:163604":["https://creativille.ru/upload/resize_cache/iblock/643/1600_864_0882599f8ff6822dff87a637ef57e5836/ezhvus4n5dm3hlfzyzkmgwuqn50jjn08.jpg","https://creativille.ru/upload/resize_cache/iblock/d07/592_320_2/a6wj576c2b3mseu7h8yhk7mlknt0xun4.jpg"],"Creativille:264404":["https://creativille.ru/upload/resize_cache/iblock/0a4/1600_864_0b84655f52aaee853cf2d980e13409adb/7pv61ph4fnjt679csaajdm49y11ngh5i.jpg","https://creativille.ru/upload/resize_cache/iblock/322/592_320_2/wqwrd190bbqkeazrwpoiaqtm0ic6n1y6.jpg"],"Creativille:264406":["https://creativille.ru/upload/resize_cache/iblock/401/592_320_2/68o7atha6ya69nlcb7ha1t1j5smvnubr.jpg","https://creativille.ru/upload/resize_cache/iblock/f50/1600_864_065f2f136740a251076e7ec24c7035790/0ubq2u1unbjhc0nidky81ep1g4i0sare.jpg"],"Creativille:264408":["https://creativille.ru/upload/resize_cache/iblock/74d/592_320_2/mpwi2b5lndhithce2b5l108a02vh1lou.jpg","https://creativille.ru/upload/resize_cache/iblock/8aa/1600_864_0819646446235c84ffd15d0bda7e41563/izb8zmd9cx19ygstthbrdcj72gfdj7y9.jpg"],"Creativille:366018":["https://creativille.ru/upload/resize_cache/iblock/ab6/1600_864_0cf26245521d0889d16796830e0785a37/x3mqag4sxpxz3hp8tzmud0t4occu5t4g.jpg"],"Creativille:370103":["https://creativille.ru/upload/resize_cache/iblock/0da/1600_864_01b44d75c522815a000566a89aca348be/f7cd8zb3wknjwxws0rznnwozkyno0r73.jpg"],"Creativille:370104":["https://creativille.ru/upload/resize_cache/iblock/163/1600_864_02b73cf2632f13dee93f952f940a12f1f/vlfx0vrk5zbmnk53csfot17epvr9ys5n.jpg"],"Creativille:370109":["https://creativille.ru/upload/resize_cache/iblock/340/1600_864_00f13de633a00bc5665f94b7d68f02cec/2pt6vn7x4cehtv6fzdfgn1usg4cusuv6.jpg"],"Creativille:370116":["https://creativille.ru/upload/resize_cache/iblock/a11/1600_864_070ea91d8915f8d99cf8ac901acb5dcfd/u3cxfmc75shm166bjh2qb6c2xasyyc4l.jpg"],"Creativille:381004":["https://creativille.ru/upload/resize_cache/iblock/169/1600_864_0dd684c0b159f7d6cc92b534fe5f41722/azylk5glgbbuybv41q8juz9sy1r8m3b1.jpg","https://creativille.ru/upload/resize_cache/iblock/ca9/592_320_2/wnpy1rbdymsn22cmyhw1uaan6wu38h3h.jpg"],"Creativille:381012":["https://creativille.ru/upload/resize_cache/iblock/d0d/592_320_2/wggqz0sdljphmg7aokmbs61wvlo405xz.jpg","https://creativille.ru/upload/resize_cache/iblock/d81/1600_864_0919ad6876f76d40f3bbd84d1630619bf/51mlzr50cexvsiheszx735c63mgq6ha8.jpg"],"Creativille:381021":["https://creativille.ru/upload/resize_cache/iblock/915/592_320_2/cvhf4ibyywl7e19l6hze70x6ci22kma1.jpg","https://creativille.ru/upload/resize_cache/iblock/e69/1600_864_07cfb112b37964c9d36b3135987f74839/s9gypzbe9sa2ev05sak33agxg6soiv19.jpg"],"Creativille:381028":["https://creativille.ru/upload/resize_cache/iblock/0f7/1600_864_022211087f31dad695d3395b0db168227/2gpzrfcwqrxlxz8q1god1euqayhldjjj.jpg","https://creativille.ru/upload/resize_cache/iblock/7ae/592_320_2/1a056u3v15ircx82og183j9vtjf7e45k.jpg"],"Creativille:381034":["https://creativille.ru/upload/resize_cache/iblock/a38/592_320_2/ae91304ifb1hnn8scmtbg3596oem0b2u.jpg","https://creativille.ru/upload/resize_cache/iblock/a82/1600_864_0d90e9e0d254d19c61bf43c3ab3e11a6a/xatydy4y0pti8oido9315zauths3alm7.jpg"],"Creativille:381036":["https://creativille.ru/upload/resize_cache/iblock/0a3/1600_864_0838882a967f1103418f0ee6c40c09d7e/qwo95nwcicmaxul37oi0czkn3zbdnpk9.jpg"],"Creativille:381055":["https://creativille.ru/upload/resize_cache/iblock/4ac/1600_864_05cbfabc7f17928db2324f73bbcb81ebb/luym1tasr9magc5v7d15ksp1g0suipt1.jpg","https://creativille.ru/upload/resize_cache/iblock/4ba/592_320_2/ac80xj23qn3jd2x6xid7hr37hprsbhvo.jpg"]};
const verifiedArtAlternatives = {"Affresco:ID139745":"img/textures/photo-affresco-id139745.jpg","Alltowall:s679":"https://alltowall.ru/upload/shop_5/9/2/5/item_9250/s679_preview.jpg","Alltowall:s604":"https://alltowall.ru/upload/shop_5/8/6/0/item_8605/s604_interior_01.jpg","Affresco:ID139747":"https://affresco.ru/upload/resize_cache/iblock/16c0fc6e15/sgdy4n4k8b86i7tobgs9745g6am64s62/2320_1200_1379f0dd385b6f6bb5efd54096e76b093/id139747.jpg","Affresco:ID139646":"https://affresco.ru/upload/resize_cache/iblock/a3af7b3808/k9z8iqs8xmmmymv8vi4ljr98o6z2l3uo/2880_1200_1379f0dd385b6f6bb5efd54096e76b093/id139646.jpg","Affresco:ID139645":"https://affresco.ru/upload/resize_cache/iblock/543b4bb6a5/qpqy35v5k9r0w4t78hxe9tkdyd7rxspy/2880_1200_1379f0dd385b6f6bb5efd54096e76b093/id139645.jpg","Affresco:ID139647":"https://affresco.ru/upload/resize_cache/iblock/6c5edf4b80/12zjmnzejnyepn8jri9p8fd9jzgv529x/2880_1200_1379f0dd385b6f6bb5efd54096e76b093/id139647.jpg","Affresco:ID139746":"https://affresco.ru/upload/resize_cache/iblock/8f413d7bf5/8yk6its3av4zdtfmuvs3ts3deammvh74/2320_1200_1379f0dd385b6f6bb5efd54096e76b093/id139746.jpg","Affresco:ID139748":"https://affresco.ru/upload/resize_cache/iblock/3429f5b448/iooiiuu7rqpbzkwspd305nn21bp97al4/2320_1200_1379f0dd385b6f6bb5efd54096e76b093/id139748.jpg","Affresco:ID139649":"https://affresco.ru/upload/resize_cache/iblock/12ca2c442b/stx4nofq1h7m2futridr1f37s81sp9u3/2880_1200_1379f0dd385b6f6bb5efd54096e76b093/id139649.jpg","Creativille:062505":"https://creativille.ru/upload/resize_cache/iblock/849/1600_864_09e60db1fa5a7011342da941b26218092/qx8gfrglvpj6o4j3ya2civiyacejnld3.jpg","Creativille:066211":"https://creativille.ru/upload/resize_cache/iblock/710/1600_864_0f46f8c7e91af5709940d179067e4dbde/i9q0cu4l256o9oz7f5b2g5ispjbzx848.jpg","Creativille:066212":"https://creativille.ru/upload/resize_cache/iblock/99c/1600_864_0c1c7ae34c2eda386467b2e4b34aaf94a/qjam687rdk8h06e0ocw21qek569a2288.jpg","Creativille:066213":"https://creativille.ru/upload/resize_cache/iblock/a9e/1600_864_0ef33d320f3ee5a49c86a2bb0bef6645e/szjnqmdnx2z7gyt27balmxv1lm6867ul.jpg","Creativille:366018":"https://creativille.ru/upload/resize_cache/iblock/403/1600_864_0cf26245521d0889d16796830e0785a37/hsvow73mm1w95gk9037m5231iintqn41.jpg"};
function publicArtwork(item) {
    return !hiddenArtwork.has(item.brand + ':' + item.sku);
}
function artworkImages(item) {
    const key = item.brand + ':' + item.sku;
    if (key === 'FACTURA:FACTURA-6332' && item.colorOptions) {
        const colorOptions = item.colorOptions.map(option => {
            if (!['Цвет 1','Цвет 4'].includes(option.label)) return option;
            const image = option.image.replace(/(?:-1536x576)?\.jpg$/, '-1536x576.jpg');
            return {...option, image, thumbnail:image};
        });
        item = {...item,colorOptions};
    }
    const source = restoredArtwork[key];
    if (source) return {...item, img:source,sourceImage:source,photos:[source],thumbnail:undefined,imageBackup:undefined};
    const bad = rejectedArtImages[key];
    if (!bad && !obsoleteBackups.has(key)) return item;
    const next = {...item};
    if (obsoleteBackups.has(key)) delete next.imageBackup;
    if (bad) {
        for (const name of ['img','thumbnail','sourceImage','largeImage','imageBackup'])
            if (bad.includes(next[name])) delete next[name];
        if (next.photos) next.photos = next.photos.filter(u=>!bad.includes(u));
        next.img ||= verifiedArtAlternatives[key] || next.photos?.[0] || next.imageBackup;
    }
    return next;
}
