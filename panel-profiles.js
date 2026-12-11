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
