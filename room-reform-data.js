const roomReformSeries = [
    {id: 'author', title: 'Авторские стеновые панели', cover: 5, samples: []},
    {id: 'silk', title: 'Имитация шёлка', cover: 7, samples: [8, 9, 10, 11, 12]},
    {id: 'wood', title: 'Деревянная серия', cover: 13, samples: [14, 15, 16, 17]},
    {id: 'metal', title: 'Металлическая серия', cover: 18, samples: [19, 20]},
    {id: 'stone', title: 'Каменная серия', cover: 21, samples: [22, 23]},
    {id: 'leather', title: 'Кожаная серия', cover: 24, samples: [25, 26]},
    {id: 'textile', title: 'Текстильная серия', cover: 27, samples: [28, 29]},
    {id: 'solid', title: 'Однотонная серия', cover: 30, samples: [31, 32]},
    {id: 'italian', title: 'Итальянская серия', cover: 33, samples: [34, 35]},
    {id: 'natural', title: 'Натуральные покрытия', cover: 'natural-cover', samples: []}
];

function roomReformImage(page) {
    const name = typeof page === 'number' ? 'page-' + String(page).padStart(2, '0') : page;
    return 'img/room-reform/' + name + '.jpg';
}

function roomReformLink(series) {
    return 'room-reform.html?' + new URLSearchParams({series: series.id});
}
