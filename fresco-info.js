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

const madeToMeasurePannoTitle = 'Панно под заказ (по вашим размерам)';
const photoPannoTitle = 'Фотообои-панно';

function wallArtBrandTitle(brand, category) {
    if (category === 'panno' && brand === 'Creativille') return photoPannoTitle;
    return brand === 'FACTURA' ? madeToMeasurePannoTitle : brand;
}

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
