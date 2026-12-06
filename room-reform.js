const seriesId = new URLSearchParams(location.search).get('series');
const series = roomReformSeries.find(entry => entry.id === seriesId);

if (series) showSeries(series);
else document.getElementById('series-missing').hidden = false;

function showSeries(entry) {
    document.title = entry.title + ' — Panorama Decor';
    document.getElementById('series-title').textContent = entry.title;
    document.getElementById('series-breadcrumb').textContent = ' / ' + entry.title;
    renderShopDescription(document.getElementById('series-description'), entry.description);
    const cover = document.getElementById('series-cover');
    cover.src = roomReformImage(entry.cover);
    cover.alt = entry.title + ' · иллюстрация из презентации';
    document.getElementById('series-add').addEventListener('click', () => {
        putInShopCart({href: shopProductHref(), image: cover.getAttribute('src'), title: entry.title, kind: 'Серия Room Reform'},
            document.getElementById('series-cart-status'));
    });
    if (entry.samples.length) {
        const pages = document.getElementById('sample-pages');
        for (const [index, page] of entry.samples.entries()) {
            const link = document.createElement('a');
            link.href = roomReformImage(page);
            link.target = '_blank';
            link.rel = 'noopener';
            const caption = 'Лист образцов ' + (index + 1);
            const image = document.createElement('img');
            image.src = link.href;
            image.alt = caption + ' · ' + entry.title;
            image.loading = 'lazy';
            const label = document.createElement('span');
            label.textContent = caption;
            link.append(image, label);
            pages.append(link);
        }
        document.getElementById('series-samples').hidden = false;
        document.getElementById('series-samples-link').hidden = false;
    }
    const subject = 'Panorama Decor — Room Reform: ' + entry.title;
    document.getElementById('series-request').href =
        'mailto:lili.mulahanova@yandex.ru?subject=' + encodeURIComponent(subject);
    document.getElementById('series').hidden = false;
}
