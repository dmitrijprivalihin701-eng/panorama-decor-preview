// Reference swatches from supplier material pages. Applicability is resolved per item.
const catalogTextures = {
    "Affresco": [
        {"name": "Velure", "image": "img/textures/affresco-01.jpg", "source": "https://affresco.ru/upload/iblock/055/5gr5k34wc1qvn5dgzbccon76dueb658d/Velure.jpg"},
        {"name": "Beze", "image": "img/textures/affresco-02.jpg", "source": "https://affresco.ru/upload/iblock/da6/kqos0pectiylubflkb75wt09xr1ww3hg/Beze.jpg"},
        {"name": "Velatura", "image": "img/textures/affresco-03.jpg", "source": "https://affresco.ru/upload/iblock/767/0vgwp9sflihostuwrday0cmd2r2lq332/Velatura.jpg"},
        {"name": "Sabbia", "image": "img/textures/affresco-04.jpg", "source": "https://affresco.ru/upload/iblock/e19/1fj9yza2c3fcc8m89vw5x40iaa3rwp7v/Sabbia.jpg"},
        {"name": "Pietra", "image": "img/textures/affresco-05.jpg", "source": "https://affresco.ru/upload/iblock/76a/ddx3vxvb16em0esj39li2kq7wlmfcpvy/Pietra.jpg"},
        {"name": "Craquelure", "image": "img/textures/affresco-06.jpg", "source": "https://affresco.ru/upload/iblock/710/z1xbg1uzgzlersrny6hsaspqir68j4q3/Craquelure.jpg"},
        {"name": "Colore", "image": "img/textures/affresco-07.jpg", "source": "https://affresco.ru/upload/iblock/93a/dafyzwk90jk5ls3dssf80701n5p8mu5y/Colore_new.jpg"},
        {"name": "Colore Light", "image": "img/textures/affresco-08.jpg", "source": "https://affresco.ru/upload/iblock/487/mtulr51uoa133ke5botkthixayn2fv0v/Colore-Light.jpg"},
        {"name": "Satin", "image": "img/textures/affresco-09.jpg", "source": "https://affresco.ru/upload/iblock/392/nqkfpij1s9i1evl6n2v851d1klhbv2v4/Satin.jpg"},
        {"name": "Savanna", "image": "img/textures/affresco-10.jpg", "source": "https://affresco.ru/upload/iblock/7af/zlrpj7eux2306ojgwkl6ki2xoh8s8y9q/Savanna.jpg"}
    ],
    "Alltowall": [
        {name: 'SCANDI', format: 'Обои по рулонам', description: 'Флизелин, мелкий песок', price: 2850,
            image: 'https://alltowall.ru/upload/information_system_39/4/2/6/item_426/information_items_property_2040.jpg', source: 'https://alltowall.ru/theory/scandi/'},
        {name: 'KANTRI', format: 'Обои по рулонам', description: 'Флизелин, холст', price: 2850,
            image: 'https://alltowall.ru/upload/information_system_39/1/7/1/item_1716/information_items_property_3135.jpg', source: 'https://alltowall.ru/theory/kantri/'},
        {name: 'PRO', format: 'Обои по рулонам', description: 'Гладкий флизелин с защитным матовым покрытием', price: 3450,
            image: 'https://alltowall.ru/upload/information_system_39/5/6/4/item_564/information_items_property_2043.jpg', source: 'https://alltowall.ru/theory/pro/'},
        {name: 'NEO', format: 'Бесшовные обои', description: 'Полиэстер, акварельная бумага', price: 3600,
            image: 'https://alltowall.ru/upload/information_system_39/1/7/1/item_1715/information_items_property_3136.jpg', source: 'https://alltowall.ru/theory/neo/'},
        {name: 'SHINE', format: 'Бесшовные обои', description: 'Полиэстер, микроблёстки', price: 3950,
            image: 'https://alltowall.ru/upload/information_system_39/3/4/4/item_3447/information_items_property_5044.jpg', source: 'https://alltowall.ru/theory/shine/', unavailable: true},
        {name: 'OPTIMA', format: 'Бесшовные обои', description: 'Полиэстер, ткань повышенной прочности', price: 4800,
            image: 'https://alltowall.ru/upload/information_system_39/2/9/4/item_2940/information_items_property_4216.jpg', source: 'https://alltowall.ru/theory/optima/'},
        {name: 'TERRA', format: 'Бесшовные фрески', description: 'Нетканая основа, фактура кварца', price: 5900,
            image: 'https://alltowall.ru/upload/information_system_39/5/2/7/item_5277/information_items_property_8083.jpg', source: 'https://alltowall.ru/theory/terra/'},
        {name: 'TEMPERA', format: 'Бесшовные фрески', description: 'Нетканая основа, штрихи кисти', price: 6300,
            image: 'https://alltowall.ru/upload/information_system_39/5/2/7/item_5278/information_items_property_8085.jpg', source: 'https://alltowall.ru/theory/tempera/'},
        {name: 'AURA', format: 'Бесшовные фрески', description: 'Нетканая основа, мягкий рельеф и перламутровый эффект', price: 6500,
            image: 'https://alltowall.ru/upload/information_system_39/5/2/7/item_5279/information_items_property_8087.jpg', source: 'https://alltowall.ru/theory/aura/'},
    ],
    "Ортограф": [
        {"name": "ECO Фреска «Бархат»", "code": "FX", "price": 3190},
        {"name": "ECO Фреска «Бархат+»", "code": "FX+", "price": 4180},
        {"name": "ECO Фреска «Бархат Золото»", "code": "FX-G", "price": 3520},
        {"name": "ECO Фреска «Бархат Серебро»", "code": "FX-S", "price": 3520},
        {"name": "ECO фреска «Бриз»", "code": "FW", "price": 5090},
        {"name": "ECO фреска «Перламутр»", "code": "FZ", "price": 6690},
        {"name": "Флок", "code": "FLK", "image": "https://static.ortograf.ru/i/texture/Fotooboi-besshovnye-Flok.jpg?h=1000&m=0&w=1000", "price": 5890},
        {"name": "Филиграна", "code": "FM-F", "image": "https://static.ortograf.ru/i/texture/FM-F_Filigrana.jpg?h=1000&m=0&w=1000", "price": 5390},
        {"name": "Флора", "code": "FLN", "image": "img/textures/ortograf-03.jpg", "source": "https://static.ortograf.ru/i/texture/FL-Flora.jpg?h=1000&m=0&w=1000", "price": 5990},
        {"name": "Сахара", "code": "FS", "image": "https://static.ortograf.ru/i/texture/FS-sahara.jpg?h=1000&m=0&w=1000", "price": 6610},
        {"name": "Флорентина", "code": "FF", "image": "https://static.ortograf.ru/i/texture/FF-Florentina.jpg?h=1000&m=0&w=1000", "price": 7990},
        {"name": "Флок Суперфасад", "code": "FQ", "image": "https://static.ortograf.ru/i/texture/flok.jpg?h=1000&m=0&w=1000", "price": 7990},
        {"name": "Кракелюр", "code": "FK", "image": "img/textures/ortograf-07.jpg", "source": "https://static.ortograf.ru/i/texture/FK-krakelyur.jpg?h=1000&m=0&w=1000", "price": 8890},
        {"name": "Кракелюр Серебро", "code": "FK-S", "image": "img/textures/ortograf-08.jpg", "source": "https://static.ortograf.ru/i/texture/FK-S-krakelyur-serebro.jpg?h=1000&m=0&w=1000", "price": 9390},
        {"name": "Кракелюр Золото", "code": "FK-G", "image": "https://static.ortograf.ru/i/texture/FK-G-krakelyur-zoloto.jpg?h=1000&m=0&w=1000", "price": 9390},
        {"name": "Флорентина Суперфасад", "code": "FFSO", "image": "https://static.ortograf.ru/i/texture/FFSO-%281%29.jpg?h=1000&m=0&w=1000", "price": 9990}
    ],
    "FACTURA": [
        {name: 'Премиум текстиль', image: 'img/factura/materials/premium-textile.webp'},
        {name: 'Премиум флиз грейн', image: 'img/factura/materials/premium-fliz-grain.webp'},
        {name: 'Скин', image: 'img/factura/materials/skin.webp'},
        {name: 'Смарт текстиль', image: 'img/factura/materials/smart-textile.webp'},
        {name: 'Эко текстиль', image: 'img/factura/materials/eco-textile.webp'},
        {name: 'Эко флизелин', image: 'img/factura/materials/eco-flizelin.webp'}
    ],
    "Room Reform": [
        {"name":"Флиз RM"},
        {"name":"Винил RZ"}
    ],
    "Creativille": [
        {"name":"Винил на флизелине"}
    ]
};

function productTextures(item) {
    if (item.kind === 'Панно Lines' ||
        (['Фотообои-панно', 'Авторские обои на заказ'].includes(item.kind) && !item.textures?.length)) return [];
    const swatches = catalogTextures[item.brand] || [];
    if (item.kind === 'Фактура фрески') return swatches.filter(entry => entry.code === item.sku);
    if (item.brand === 'Room Reform' && item.kind !== 'Фотопанно') {
        return item.samples?.length ? [{name: item.title, image: roomReformImage(item.samples[0]), sheet: true}] : [];
    }
    if (item.textures?.length) {
        return item.textures.map(option => {
            const texture = typeof option === 'string' ? {name: option} : option;
            return {...swatches.find(entry => entry.name === texture.name), ...texture};
        });
    }
    if (swatches.length) return swatches;
    if (!item.texture) return [];
    const image = item.kind === 'Стеновая панель' ? item.img : undefined;
    return [{name: item.texture, image}];
}
