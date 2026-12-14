const panels260518Collection = {
    title: 'Китайская коллекция',
    line: '260518',
    cover: 'img/collection-covers/panel-china.webp'
};

const panels260518Profiles = [
    ['GDHSNJ-0804', 'Соединительный прямой', 'Розовое золото', 'soedinitelnyj-profil-pryamoj-czvet-r'],
    ['GDHSNJ-0811', 'Угловой внешний', 'Серый', 'uglovoj-vneshnij-profil-czvet-seryj'],
    ['GDHSNJ-0803', 'Угловой внешний', 'Чёрный', 'uglovoj-vneshnij-profil-czvet-chernyj'],
    ['KJHS-1010', 'Угловой 10 × 10 мм', 'Чёрный', 'uglovoj-profil-czvet-chernyj'],
    ['KJHS-2020', 'Угловой 20 × 20 мм', 'Чёрный', 'uglovoj-profil-czvet-chernyj-2'],
    ['GDHSNJ-0805', 'Завершающий', 'Розовое золото', 'zavershayushhij-profil-czvet-rozovoe-zol'],
    ['GDHSSK-0801', 'Завершающий', 'Чёрный', 'zavershayushhij-profil-czvet-chernyj'],
    ['GDHSNJ-0809', 'Завершающий прямой', 'Серый', '3-zavershayushhij-profil-czvet-seryj']
].map(([code, title, color, slug]) => ({
    code, title, color, unitAmount: 1400, size: '3000 мм',
    image: 'img/panels-260518/profiles/' + code.toLowerCase() + '.webp',
    priceSource: 'https://bamburum.ru/product/' + slug + '/'
}));

// Bamburum lists these prices per unit for each matched panel and slat.
const panels260518SupplierRates = {'Стеновая панель': 8900, 'Рейка': 2380};

// Dimensions and individual source pages verified against the Bamburum catalogue.
const panels260518Specs = {
    '002': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-002'],
    '0027': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-0027'],
    '003': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-003'],
    '004': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-004'],
    '0067': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-12'],
    '0177': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-0177'],
    '018': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-018'],
    '026': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-026'],
    '1020': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-10'],
    '208': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-208'],
    '210': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-210'],
    '3011': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-3011'],
    '577': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-577'],
    '209': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-209'],
    '1021': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-9'],
    '005': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-005'],
    '1015': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-5'],
    '5308': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-8'],
    '6611': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-7'],
    '6672': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-6'],
    '1017': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-4'],
    '1019': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-3'],
    '1022': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya'],
    '1023': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-2'],
    '7103': [1220, 2800, 7, 'mramornaya-kroshka-pvh-metallicheskaya-s'],
    '7101': [1220, 2800, 7, 'mramornaya-kroshka-pvh-metallicheskaya-s-5'],
    '7102': [1220, 2800, 7, 'mramornaya-kroshka-pvh-metallicheskaya-s-4'],
    '7104': [1220, 2800, 7, 'mramornaya-kroshka-pvh-metallicheskaya-s-3'],
    '7105': [1220, 2800, 7, 'mramornaya-kroshka-pvh-metallicheskaya-s-2'],
    '7106': [1200, 2800, 7, 'bambukovoe-volokno-pvh-odnotonnaya-se-2'],
    '7107': [1200, 2800, 7, 'bambukovoe-volokno-pvh-odnotonnaya-se'],
    '676': [1200, 2800, 3, 'mramornaya-kroshka-pvh-derevyannaya-seri-2'],
    '688': [1200, 2800, 3, 'mramornaya-kroshka-pvh-derevyannaya-seri-3'],
    '988': [1200, 2800, 3, 'mramornaya-kroshka-pvh-derevyannaya-seri-4'],
    '00699': [1200, 2800, 3, 'mramornaya-kroshka-pvh-derevyannaya-seri'],
    'К021': [1220, 2800, 7, 'bambukovoe-volokno-pvh-derevyannaya-se'],
    'К031': [1220, 2800, 7, 'bambukovoe-volokno-pvh-derevyannaya-se-2'],
    'С040': [1220, 2800, 7, 'bambukovoe-volokno-pvh-derevyannaya-se-3'],
    '7113': [1220, 2800, 7, 'bambukovoe-volokno-pvh-mramornaya-ser'],
    '7114': [1220, 2800, 7, 'bambukovoe-volokno-pvh-mramornaya-ser-2'],
    'К024': [1220, 2800, 7, 'bambukovoe-volokno-pvh-mramornaya-ser-3'],
    'К144': [1220, 2800, 7, 'bambukovoe-volokno-pvh-mramornaya-ser-4'],
    'С064': [1220, 2800, 7, 'bambukovoe-volokno-pvh-mramornaya-ser-5'],
    'С100': [1220, 2800, 7, 'bambukovoe-volokno-pvh-mramornaya-ser-6'],
    '1779': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya-1779'],
    'С032': [1200, 2800, 3, 'mramornaya-kroshka-pvh-kamennaya-seriya'],
    '1778': [1200, 2800, 3, 'mramornaya-kroshka-pvh-mramornaya-seriya-11'],
    'К011': [195, 2950, 12, 'rejka-bambukovoe-volokno-pvh-k011'],
    'К119': [195, 2950, 12, 'rejka-bambukovoe-volokno-pvh-k119'],
    'К121': [195, 2950, 12, 'rejka-bambukovoe-volokno-pvh-k121'],
    'С058': [195, 2950, 12, 'rejka-bambukovoe-volokno-pvh-s058'],
};

const panels260518Products = [
    {"id": "panels-260518-01", "sku": "KKC (SSS) - 002", "title": "Панель KKC (SSS) - 002", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/01-detail.webp", "photos": ["img/panels-260518/01-detail.webp", "img/panels-260518/01-panel.webp"]},
    {"id": "panels-260518-02", "sku": "KKC (SSS) - 0027", "title": "Панель KKC (SSS) - 0027", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/02-detail.webp", "photos": ["img/panels-260518/02-detail.webp", "img/panels-260518/02-panel.webp"]},
    {"id": "panels-260518-03", "sku": "KKC (SSS) - 003", "title": "Панель KKC (SSS) - 003", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/03-detail.webp", "photos": ["img/panels-260518/03-detail.webp", "img/panels-260518/03-panel.webp"]},
    {"id": "panels-260518-04", "sku": "KKC (SSS) - 004", "title": "Панель KKC (SSS) - 004", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/04-detail.webp", "photos": ["img/panels-260518/04-detail.webp", "img/panels-260518/04-panel.webp"]},
    {"id": "panels-260518-05", "sku": "KKC (SSS) - 0067", "title": "Панель KKC (SSS) - 0067", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/05-detail.webp", "photos": ["img/panels-260518/05-detail.webp", "img/panels-260518/05-panel.webp"]},
    {"id": "panels-260518-06", "sku": "KKC (SSS) - 0177", "title": "Панель KKC (SSS) - 0177", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/06-detail.webp", "photos": ["img/panels-260518/06-detail.webp", "img/panels-260518/06-panel.webp"]},
    {"id": "panels-260518-07", "sku": "KKC (SSS) - 018", "title": "Панель KKC (SSS) - 018", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/07-detail.webp", "photos": ["img/panels-260518/07-detail.webp", "img/panels-260518/07-panel.webp"]},
    {"id": "panels-260518-08", "sku": "KKC (SSS) - 026", "title": "Панель KKC (SSS) - 026", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/08-detail.webp", "photos": ["img/panels-260518/08-detail.webp", "img/panels-260518/08-panel.webp"]},
    {"id": "panels-260518-09", "sku": "KKC (SSS) - 1020", "title": "Панель KKC (SSS) - 1020", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/09-detail.webp", "photos": ["img/panels-260518/09-detail.webp", "img/panels-260518/09-panel.webp"]},
    {"id": "panels-260518-10", "sku": "KKC (SSS) - 208", "title": "Панель KKC (SSS) - 208", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/10-detail.webp", "photos": ["img/panels-260518/10-detail.webp", "img/panels-260518/10-panel.webp"]},
    {"id": "panels-260518-11", "sku": "KKC (SSS) - 210", "title": "Панель KKC (SSS) - 210", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/11-detail.webp", "photos": ["img/panels-260518/11-detail.webp", "img/panels-260518/11-panel.webp"]},
    {"id": "panels-260518-12", "sku": "KKC (SSS) - 3011", "title": "Панель KKC (SSS) - 3011", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/12-detail.webp", "photos": ["img/panels-260518/12-detail.webp", "img/panels-260518/12-panel.webp"]},
    {"id": "panels-260518-13", "sku": "KKC (SSS) - 577", "title": "Панель KKC (SSS) - 577", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/13-detail.webp", "photos": ["img/panels-260518/13-detail.webp", "img/panels-260518/13-panel.webp"]},
    {"id": "panels-260518-14", "sku": "KKS (SSS) - 209", "title": "Панель KKS (SSS) - 209", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/14-detail.webp", "photos": ["img/panels-260518/14-detail.webp", "img/panels-260518/14-panel.webp"]},
    {"id": "panels-260518-15", "sku": "KMC (KMS ) - 1021", "title": "Панель KMC (KMS ) - 1021", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/15-detail.webp", "photos": ["img/panels-260518/15-detail.webp", "img/panels-260518/15-panel.webp"]},
    {"id": "panels-260518-16", "sku": "KMC (SMS) - 005", "title": "Панель KMC (SMS) - 005", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/16-detail.webp", "photos": ["img/panels-260518/16-detail.webp", "img/panels-260518/16-panel.webp"]},
    {"id": "panels-260518-17", "sku": "KMC (SMS) - 1015", "title": "Панель KMC (SMS) - 1015", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/17-detail.webp", "photos": ["img/panels-260518/17-detail.webp", "img/panels-260518/17-panel.webp"]},
    {"id": "panels-260518-18", "sku": "KMC (SMS) - 5308", "title": "Панель KMC (SMS) - 5308", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/18-detail.webp", "photos": ["img/panels-260518/18-detail.webp", "img/panels-260518/18-panel.webp"]},
    {"id": "panels-260518-19", "sku": "KMC (SMS) - 6611", "title": "Панель KMC (SMS) - 6611", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/19-detail.webp", "photos": ["img/panels-260518/19-detail.webp", "img/panels-260518/19-panel.webp"]},
    {"id": "panels-260518-20", "sku": "KMC (SMS) - 6672", "title": "Панель KMC (SMS) - 6672", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/20-detail.webp", "photos": ["img/panels-260518/20-detail.webp", "img/panels-260518/20-panel.webp"]},
    {"id": "panels-260518-21", "sku": "KMS (SMS) - 1017", "title": "Панель KMS (SMS) - 1017", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/21-detail.webp", "photos": ["img/panels-260518/21-detail.webp", "img/panels-260518/21-panel.webp"]},
    {"id": "panels-260518-22", "sku": "KMS (SMS) - 1019", "title": "Панель KMS (SMS) - 1019", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/22-detail.webp", "photos": ["img/panels-260518/22-detail.webp", "img/panels-260518/22-panel.webp"]},
    {"id": "panels-260518-23", "sku": "KMS (SMS) - 1022", "title": "Панель KMS (SMS) - 1022", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/23-detail.webp", "photos": ["img/panels-260518/23-detail.webp", "img/panels-260518/23-panel.webp"]},
    {"id": "panels-260518-24", "sku": "KMS (SMS) - 1023", "title": "Панель KMS (SMS) - 1023", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/24-detail.webp", "photos": ["img/panels-260518/24-detail.webp", "img/panels-260518/24-panel.webp"]},
    {"id": "panels-260518-25", "sku": "БсМетС - 7103", "title": "Панель БсМетС - 7103", "kind": "Стеновая панель", "texture": "Металлическая", "img": "img/panels-260518/25-detail.webp", "photos": ["img/panels-260518/25-detail.webp", "img/panels-260518/25-panel.webp"]},
    {"id": "panels-260518-26", "sku": "БсМС - 7101", "title": "Панель БсМС - 7101", "kind": "Стеновая панель", "texture": "Металлическая", "img": "img/panels-260518/26-detail.webp", "photos": ["img/panels-260518/26-detail.webp", "img/panels-260518/26-panel.webp"]},
    {"id": "panels-260518-27", "sku": "БсМС - 7102", "title": "Панель БсМС - 7102", "kind": "Стеновая панель", "texture": "Металлическая", "img": "img/panels-260518/27-detail.webp", "photos": ["img/panels-260518/27-detail.webp", "img/panels-260518/27-panel.webp"]},
    {"id": "panels-260518-28", "sku": "БсМС - 7104", "title": "Панель БсМС - 7104", "kind": "Стеновая панель", "texture": "Однотонная", "img": "img/panels-260518/28-detail.webp", "photos": ["img/panels-260518/28-detail.webp", "img/panels-260518/28-panel.webp"]},
    {"id": "panels-260518-29", "sku": "БсМС - 7105", "title": "Панель БсМС - 7105", "kind": "Стеновая панель", "texture": "Однотонная", "img": "img/panels-260518/29-detail.webp", "photos": ["img/panels-260518/29-detail.webp", "img/panels-260518/29-panel.webp"]},
    {"id": "panels-260518-30", "sku": "БсОС - 7106", "title": "Панель БсОС - 7106", "kind": "Стеновая панель", "texture": "Однотонная", "img": "img/panels-260518/30-detail.webp", "photos": ["img/panels-260518/30-detail.webp", "img/panels-260518/30-panel.webp"]},
    {"id": "panels-260518-31", "sku": "БсОС - 7107", "title": "Панель БсОС - 7107", "kind": "Стеновая панель", "texture": "Однотонная", "img": "img/panels-260518/31-detail.webp", "photos": ["img/panels-260518/31-detail.webp", "img/panels-260518/31-panel.webp"]},
    {"id": "panels-260518-32", "sku": "КДС (STS) - 676", "title": "Панель КДС (STS) - 676", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/32-detail.webp", "photos": ["img/panels-260518/32-detail.webp", "img/panels-260518/32-panel.webp"]},
    {"id": "panels-260518-33", "sku": "КДС (STS) - 688", "title": "Панель КДС (STS) - 688", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/33-detail.webp", "photos": ["img/panels-260518/33-detail.webp", "img/panels-260518/33-panel.webp"]},
    {"id": "panels-260518-34", "sku": "КДС (STS) - 988", "title": "Панель КДС (STS) - 988", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/34-detail.webp", "photos": ["img/panels-260518/34-detail.webp", "img/panels-260518/34-panel.webp"]},
    {"id": "panels-260518-35", "sku": "КДС - 00699", "title": "Панель КДС - 00699", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/35-detail.webp", "photos": ["img/panels-260518/35-detail.webp", "img/panels-260518/35-panel.webp"]},
    {"id": "panels-260518-36", "sku": "БсДС-К021", "title": "Панель БсДС-К021", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/36-detail.webp", "photos": ["img/panels-260518/36-detail.webp", "img/panels-260518/36-panel.webp"]},
    {"id": "panels-260518-37", "sku": "БсДС-К031", "title": "Панель БсДС-К031", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/37-detail.webp", "photos": ["img/panels-260518/37-detail.webp", "img/panels-260518/37-panel.webp"]},
    {"id": "panels-260518-38", "sku": "БсДС-С040", "title": "Панель БсДС-С040", "kind": "Стеновая панель", "texture": "Древесная", "img": "img/panels-260518/38-detail.webp", "photos": ["img/panels-260518/38-detail.webp", "img/panels-260518/38-panel.webp"]},
    {"id": "panels-260518-39", "sku": "БсМС-7113", "title": "Панель БсМС-7113", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/39-detail.webp", "photos": ["img/panels-260518/39-detail.webp", "img/panels-260518/39-panel.webp"]},
    {"id": "panels-260518-40", "sku": "БсМС-7114", "title": "Панель БсМС-7114", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/40-detail.webp", "photos": ["img/panels-260518/40-detail.webp", "img/panels-260518/40-panel.webp"]},
    {"id": "panels-260518-41", "sku": "БсМС-К024", "title": "Панель БсМС-К024", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/41-detail.webp", "photos": ["img/panels-260518/41-detail.webp", "img/panels-260518/41-panel.webp"]},
    {"id": "panels-260518-42", "sku": "БсМС-К144", "title": "Панель БсМС-К144", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/42-detail.webp", "photos": ["img/panels-260518/42-detail.webp", "img/panels-260518/42-panel.webp"]},
    {"id": "panels-260518-43", "sku": "БсМс-С064", "title": "Панель БсМс-С064", "kind": "Стеновая панель", "texture": "Однотонная", "img": "img/panels-260518/43-detail.webp", "photos": ["img/panels-260518/43-detail.webp", "img/panels-260518/43-panel.webp"]},
    {"id": "panels-260518-44", "sku": "БсМС-С100", "title": "Панель БсМС-С100", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/44-detail.webp", "photos": ["img/panels-260518/44-detail.webp", "img/panels-260518/44-panel.webp"]},
    {"id": "panels-260518-45", "sku": "К011", "title": "Рейка К011", "kind": "Рейка", "texture": "Рельефная", "img": "img/panels-260518/45-detail.webp", "photos": ["img/panels-260518/45-detail.webp", "img/panels-260518/45-panel.webp"]},
    {"id": "panels-260518-46", "sku": "К119", "title": "Рейка К119", "kind": "Рейка", "texture": "Рельефная", "img": "img/panels-260518/46-detail.webp", "photos": ["img/panels-260518/46-detail.webp", "img/panels-260518/46-panel.webp"]},
    {"id": "panels-260518-47", "sku": "К121", "title": "Рейка К121", "kind": "Рейка", "texture": "Рельефная", "img": "img/panels-260518/47-detail.webp", "photos": ["img/panels-260518/47-detail.webp", "img/panels-260518/47-panel.webp"]},
    {"id": "panels-260518-48", "sku": "ККС-1779", "title": "Панель ККС-1779", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/48-detail.webp", "photos": ["img/panels-260518/48-detail.webp", "img/panels-260518/48-panel.webp"]},
    {"id": "panels-260518-49", "sku": "ККС-С032", "title": "Панель ККС-С032", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/49-detail.webp", "photos": ["img/panels-260518/49-detail.webp", "img/panels-260518/49-panel.webp"]},
    {"id": "panels-260518-50", "sku": "КМС-1778", "title": "Панель КМС-1778", "kind": "Стеновая панель", "texture": "Каменная", "img": "img/panels-260518/50-detail.webp", "photos": ["img/panels-260518/50-detail.webp", "img/panels-260518/50-panel.webp"]},
    {"id": "panels-260518-51", "sku": "С058", "title": "Рейка С058", "kind": "Рейка", "texture": "Рельефная", "img": "img/panels-260518/51-detail.webp", "photos": ["img/panels-260518/51-detail.webp", "img/panels-260518/51-panel.webp"]}
].map(item => {
    const code = item.sku.split(/\s*-\s*/).at(-1);
    const reference = panels260518Specs[code];
    const base = {...item, collection: panels260518Collection.title};
    if (!reference) return base;
    const [width, length, thickness, slug] = reference;
    const supplierUnitPrice = panels260518SupplierRates[item.kind];
    const isSpc = thickness === 3;
    const conflictingMaterial = ['7101', '7102', '7103', '7104', '7105'].includes(code);
    const material = conflictingMaterial ? 'Уточняется у поставщика'
        : isSpc ? 'Мраморная крошка и ПВХ' : 'Бамбуковое волокно и ПВХ';
    return {
        ...base,
        material,
        size: width + ' × ' + length + ' мм',
        width: width / 10,
        height: length / 10,
        supplierUnitPrice,
        supplierPrice: supplierUnitPrice ? supplierUnitPrice.toLocaleString('ru-RU') + ' ₽ / шт.' : '',
        showReferencePrices: Boolean(supplierUnitPrice),
        specs: {
            'Фактура': item.texture,
            'Состав': material,
            'Толщина': thickness + ' мм',
            'Структура слоёв': conflictingMaterial || item.kind === 'Рейка' ? '' : isSpc
                ? 'Основа SPC, декоративная плёнка, защитный УФ-слой'
                : 'Декоративная плёнка, волоконно-полимерная основа, защитное УФ-покрытие',
            'Артикул поставщика': code
        },
        specsSource: 'https://bamburum.ru/product/' + slug + '/'
    };
});
