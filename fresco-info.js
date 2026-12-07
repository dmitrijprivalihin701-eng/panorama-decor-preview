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
        textures: [{name: 'Terra', price: 5900}, {name: 'Tempera', price: 6300}, {name: 'Aura', price: 6500}],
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
        photos: ["https://affresco.ru/upload/resize_cache/iblock/91afd35005/i6xxwj4nlv4bs2k42cid192706iyczqj/1740_1200_1379f0dd385b6f6bb5efd54096e76b093/id139729.jpg"],
        textures: [{"name": "Velure", "price": 3900}, {"name": "Beze", "price": 5200}, {"name": "Velatura", "price": 5800}, {"name": "Sabbia", "price": 6200}, {"name": "Pietra", "price": 7600}, {"name": "Craquelure", "price": 7000}, {"name": "Colore", "price": 5200}, {"name": "Colore Light", "price": 5200}, {"name": "Satin", "price": 3600}, {"name": "Savanna", "price": 4700}],
        description: 'Декоративная фреска из раздела «Сады» с изображением плакучей ивы. Размер полотна задаётся при заказе.'
    },
    'Alltowall:s742': {
        photos: ["https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_interior.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_preview.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_detail_01.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_detail_02.jpg", "https://alltowall.ru/upload/shop_5/9/9/8/item_9987/s742_detail_03.jpg"],
        minimumArea: '3 м²',
        description: 'Пастельный цветочный сюжет с альстромериями для спокойного интерьера спальни или гостиной.'
    },
    'Room Reform:C8901': {
        description: 'Фотопанно Amaranth от JV LAB. Печатается по индивидуальным размерам.',
        photos: [
            'https://roomreform.ru/upload/iblock/731/abcnpypwrynj9ypavjylspp722urar5e.jpg',
            'https://roomreform.ru/upload/iblock/986/i0uxjo77ruf685tsqh05vwsyiizv78ok.jpg'
        ]
    }
};

function frescoInfo(item) {
    let profile = item.kind === 'Панно Lines' ? affrescoLinesProfile : frescoProfiles[item.brand] || {};
    if (item.brand === 'Room Reform' && item.kind === 'Фотопанно') profile = roomReformPannoProfile;
    if (item.brand === 'Creativille' && item.kind === photoPannoTitle) profile = creativillePannoProfile;
    const detail = frescoDetails[item.brand + ':' + item.sku] || {};
    const combined = {...profile, ...item, ...detail};
    if (item.brand === 'Ортограф' && item.kind === 'Фреска' && !combined.textures) {
        combined.textures = catalogTextures['Ортограф'];
    }
    if (item.kind === 'Фактура фрески') combined.img ||= productTextures(item)[0]?.image || '';
    const rates = (combined.textures || []).map(texture => texture.price).filter(price => Number.isFinite(price) && price > 0);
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
