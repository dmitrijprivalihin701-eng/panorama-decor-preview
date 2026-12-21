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
    "RFresco": [
        {"name": "PRIME", "image": "img/textures/rfresco/01-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/01-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/01-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 3490},
        {"name": "LIGHT", "image": "img/textures/rfresco/02-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/02-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/02-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 4290},
        {"name": "ART-HOLST", "image": "img/textures/rfresco/03-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/03-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/03-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 4290},
        {"name": "ART-CRACK", "image": "img/textures/rfresco/04-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/04-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/04-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 4290},
        {"name": "ART-ARTE", "image": "img/textures/rfresco/05-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/05-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/05-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 4290},
        {"name": "PENA", "image": "img/textures/rfresco/06-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/06-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/06-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 5290},
        {"name": "POLARIS", "image": "img/textures/rfresco/07-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/07-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/07-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 5290},
        {"name": "AURORA", "image": "img/textures/rfresco/08-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/08-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/08-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 5290},
        {"name": "SHELL", "image": "img/textures/rfresco/09-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/09-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/09-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 5290},
        {"name": "VERNIS", "image": "img/textures/rfresco/10-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/10-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/10-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 5290},
        {"name": "ARIA", "image": "img/textures/rfresco/11-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/11-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/11-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 6290},
        {"name": "ARTE", "image": "img/textures/rfresco/12-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/12-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/12-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 6290},
        {"name": "Crack (S/G)", "image": "img/textures/rfresco/13-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/13-1.webp"}, {"label": "серебро", "image": "img/textures/rfresco/13-2.webp"}, {"label": "золото", "image": "img/textures/rfresco/13-3.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/13-4.webp"}], "source": "https://rfresco.ru/factures/", "price": 6290},
        {"name": "DUNA", "image": "img/textures/rfresco/14-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/14-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/14-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 6290},
        {"name": "SAND", "image": "img/textures/rfresco/15-2.webp", "samples": [{"label": "белый образец", "image": "https://rfresco.ru/upload/medialibrary/3a0/3a0d9234d0e1d1fc533743f5c8fd9e30.jpg"}, {"label": "цветной образец", "image": "img/textures/rfresco/15-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 6290},
        {"name": "Silk", "image": "img/textures/rfresco/16-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/16-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/16-2.webp"}], "source": "https://rfresco.ru/factures/"},
        {"name": "ALBA", "image": "img/textures/rfresco/17-1.webp", "samples": [{"label": "белый образец", "image": "img/textures/rfresco/17-1.webp"}, {"label": "цветной образец", "image": "img/textures/rfresco/17-2.webp"}], "source": "https://rfresco.ru/factures/", "price": 6290},
        {"name": "Farfor", "price": 6290, "source": "https://rfresco.ru/catalog/les/les058/", "image": "https://rfresco.ru/upload/iblock/02f/9dxeg0xmorv372pnfjs6mtf0jbc8fypl.png"},
        {"name": "Farfor gold", "price": 6290, "source": "https://rfresco.ru/catalog/les/les058/", "image": "https://rfresco.ru/upload/iblock/d99/jv2oqakirofj42rmyzpghgroradxp3ok.png"},
        {"name": "Farfor silver", "price": 6290, "source": "https://rfresco.ru/catalog/les/les058/", "image": "https://rfresco.ru/upload/iblock/188/hn6tpkqb2owvrqq1q0vhfujdtd8of7j0.png"},
        {"name": "Facade", "price": 7300, "source": "https://rfresco.ru/catalog/les/les058/"},
    ],
    "Ортограф": [
        {"name": "ECO Фреска «Бархат»", "code": "FX", "image": "https://static.ortograf.ru/i/texture/barhat.jpg?h=1000&m=0&w=1000", "source":"https://www.ortograf.ru/texture/freski-eco", "description":"Флизелин, мягкая шероховатая поверхность", "price": 3190},
        {"name": "ECO Фреска «Бархат+»", "code": "FX+", "image": "https://static.ortograf.ru/i/texture/barhat-%281%29.jpg?h=1000&m=0&w=1000", "source":"https://www.ortograf.ru/texture/freski-eco", "description":"Флизелин, декоративная штукатурка с влагостойким лаком", "price": 4180},
        {"name": "ECO Фреска «Бархат Золото»", "code": "FX-G", "image": "https://static.ortograf.ru/i/texture/barhat-zoloto.jpg?h=1000&m=0&w=1000", "source":"https://www.ortograf.ru/texture/freski-eco", "description":"Флизелин, золотистый блеск", "price": 3520},
        {"name": "ECO Фреска «Бархат Серебро»", "code": "FX-S", "image": "https://static.ortograf.ru/i/texture/barhat-serebro.jpg?h=1000&m=0&w=1000", "source":"https://www.ortograf.ru/texture/freski-eco", "description":"Флизелин, серебристый блеск", "price": 3520},
        {"name": "ECO фреска «Бриз»", "code": "FW", "image": "https://static.ortograf.ru/i/texture/FW_Eko-freska_Briz.jpg?h=1000&m=0&w=1000", "source":"https://www.ortograf.ru/texture/freski-eco", "description":"Флизелин, мелкий шероховатый рельеф", "price": 5090},
        {"name": "ECO фреска «Перламутр»", "code": "FZ", "image": "https://static.ortograf.ru/i/texture/ECO-freska-Perlamutr-FZ_2.jpg?h=1000&m=0&w=1000", "source":"https://www.ortograf.ru/texture/freski-eco", "description":"Флизелин, перламутровое защитное покрытие", "price": 6690},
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
        {name: 'Премиум текстиль', price: 9390, description: 'Полиэстер · единое полотно · до 308 см · 250 г/м²', source: 'https://ffactura.ru/catalog/', image: 'img/factura/materials/premium-textile.webp'},
        {name: 'Премиум флиз грейн', price: 4690, description: 'Флизелин с виниловым покрытием · полосы до 100 см · 240 г/м²', source: 'https://ffactura.ru/catalog/', image: 'img/factura/materials/premium-fliz-grain.webp'},
        {name: 'Скин', price: 4390, description: 'Полиэстер · гладкая матовая поверхность · до 317,7 см · сухая уборка', source: 'https://ffactura.ru/catalog/', image: 'img/factura/materials/skin.webp'},
        {name: 'Смарт текстиль', price: 8390, description: 'Полиэстер · единое полотно · до 317,7 см · 220 г/м²', source: 'https://ffactura.ru/catalog/', image: 'img/factura/materials/smart-textile.webp'},
        {name: 'Эко текстиль', price: 7390, description: 'Полиэстер · единое полотно · до 308 см · 190 г/м²', source: 'https://ffactura.ru/catalog/', image: 'img/factura/materials/eco-textile.webp'},
        {name: 'Эко флизелин', price: 3690, description: 'Флизелин с акриловым покрытием · полосы до 100 см · сухая уборка', source: 'https://ffactura.ru/catalog/', image: 'img/factura/materials/eco-flizelin.webp'}
    ],
    "Room Reform": [
        {"name":"Флиз RM"},
        {"name":"Винил RZ"}
    ],
    "Creativille": [
        {name: 'Рогожка', image:'https://creativille.ru/upload/resize_cache/iblock/f4c/400_400_240cd750bba9870f18aada2478b24840a/j73a2vo1z9qy7f3nxpffksntzbtb7p30.jpg', source:'https://creativille.ru/price/', price: 3800, description: 'Шовное полотно с лёгким рельефом.'},
        {name: 'Песок', price: 4700, image: 'img/textures/creativille/sand.webp', description: 'Шовное полотно с мелкозернистым рельефом.'},
        {name: 'Кора', image:'https://creativille.ru/upload/resize_cache/iblock/611/400_400_240cd750bba9870f18aada2478b24840a/mm1smqeifv3ku12q3zbho60svasyo0qo.jpg', source:'https://creativille.ru/price/', price: 5200, description: 'Шовное полотно со слабо выраженным рельефом.'},
        {name: 'Шелкон', image:'https://creativille.ru/upload/resize_cache/iblock/133/400_400_240cd750bba9870f18aada2478b24840a/moqtkuxlydax2kurdwrf3rx2w30czve8.jpg', source:'https://creativille.ru/price/', price: 5200, description: 'Шовное полотно с выраженным рельефом.'},
        {name: 'Лён', image:'https://creativille.ru/upload/resize_cache/iblock/754/400_400_240cd750bba9870f18aada2478b24840a/e8mryge3jx8mchvac054u72ltx2n1tg7.jpg', source:'https://creativille.ru/price/', price: 5500, description: 'Шовное полотно с лёгкой фактурой ткани.'},
        {name: 'Бриз', image:'https://creativille.ru/upload/resize_cache/iblock/765/400_400_240cd750bba9870f18aada2478b24840a/5j1e7jd0limp74f32jfcq7fsuzuj9orw.jpg', source:'https://creativille.ru/price/', price: 5500, description: 'Шовное полотно со слабо выраженным рельефом.'},
        {name: 'Бетон', image:'https://creativille.ru/upload/resize_cache/iblock/05e/400_400_240cd750bba9870f18aada2478b24840a/yn5g1uwxaz8qu0rtqrhlkegvptzid88u.jpg', source:'https://creativille.ru/price/', price: 5500, description: 'Бесшовное полотно с фактурой бетона.'},
        {name: 'Хлопок', image:'https://creativille.ru/upload/resize_cache/iblock/a3c/400_400_240cd750bba9870f18aada2478b24840a/8qw7kq4mliym3ryg3q1gbbcgaftkusdz.jpg', source:'https://creativille.ru/price/', price: 5500, description: 'Бесшовное полотно с фактурой ткани.'},
        {name: 'Мрамор', price: 6800, image: 'img/textures/creativille/marble.webp', description: 'Шовное полотно с выраженным рельефом.'}
    ]
};

function productTextures(item) {
    if (item.brand === 'CoDe') return []; // The selected material is fixed by the article code, not priced by m².
    if (item.brand === 'Creativille' && item.kind === 'Фотообои-панно' && !item.textures?.length) {
        return catalogTextures.Creativille;
    }
    if (item.kind === 'Панно Lines' ||
        (['Фотообои-панно', 'Авторские обои на заказ'].includes(item.kind) && !item.textures?.length)) return [];
    const swatches = catalogTextures[item.brand] || [];
    if (item.brand === 'RFresco' && item.collection === 'SALE') {
        return swatches.map(({price, ...option}) => option);
    }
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
