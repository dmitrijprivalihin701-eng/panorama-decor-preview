const panelProfileExamples = [
    ['Соединительный закрытый', 'CC'],
    ['Соединительный открытый', 'CO'],
    ['Стартовый с подсветкой', 'SL'],
    ['Соединительный с подсветкой', 'CL'],
    ['Наружный угловой', 'CEC'],
    ['Наружный угловой', 'OEC'],
    ['Внутренний угловой', 'IC'],
    ['Завершающий', 'ET'],
    ['Плинтус с подсветкой', 'LS'],
    ['Плинтус без подсветки', 'S']
];

// Стоимость за штуку по опубликованным карточкам Bamburum с теми же артикулами.
const bmbProfilePriceSlugs = {
    'AA-5502': 'vnutrennij-uglovoj-profil-5-mm',
    'AA-8402': 'vnutrennij-uglovoj-profil-8-mm',
    'AA-5521': 'soedinitelnyj-naruzhnyj-uglovoj-pro',
    'AA-A101': 'soedinitelnyj-naruzhnyj-uglovoj-pro-2',
    'AA-8208': 'skrytyj-soedinitelnyj-profil-8-mm',
    'AA-11*6': 'svetodiodnyj-profil-5-mm',
    'AA-5506': 'plintus-svetodiodnyj-5-mm',
    'AA-750': 'plintus-svetodiodnyj-8-mm',
    'AA-5507': 'plintus-5-mm',
    'AA-TJ60-5': 'plintus-8-mm',
    'AA-5503': 'soedinitelnyj-profil-5-mm',
    'AA-H136': 'soedinitelnyj-profil-8-mm',
    'AA-5504': 'torczevoj-profil-5-mm',
    'AA-104N': 'torczevoj-profil-8-mm'
};

function bmbProfileOffer(item) {
    const slug = item.kind === 'Профиль' && bmbProfilePriceSlugs[item.sku];
    if (!slug) return null;
    return {
        unitAmount: 1400, priceLabel: shopMoney(1400) + ' / шт.',
        priceSource: 'https://bamburum.ru/product/' + slug + '/',
        accessoryId: 'bamburum:' + item.sku
    };
}

function renderPanelProfileGallery(gallery, showCodes = false) {
    for (const [title, code] of panelProfileExamples) {
        const card = document.createElement('figure');
        card.dataset.profileCode = code;
        const caption = document.createElement('figcaption');
        caption.textContent = showCodes ? title + ' · ' + code : title;
        const photos = document.createElement('div');
        const imageBase = 'img/room-reform/profiles/' + code.toLowerCase();
        for (const [suffix, description] of [['profile', title], ['installation', 'Монтаж: ' + title.toLowerCase()]]) {
            const image = document.createElement('img');
            image.src = imageBase + '-' + suffix + '.webp';
            image.alt = description;
            image.loading = 'lazy';
            image.decoding = 'async';
            photos.append(image);
        }
        card.append(caption, photos);
        gallery.append(card);
    }
}
