const favoriteList = document.getElementById('favorites-list');
const favoriteEmpty = document.getElementById('favorites-empty');

function renderFavorites(focusIndex) {
    const saved = readShopFavorites();
    favoriteEmpty.hidden = Boolean(saved.length);
    favoriteList.replaceChildren(...saved.map((item, index) => {
        const card = document.createElement('article');
        card.className = 'cart-row favorite-row';
        const thumbnail = document.createElement('a');
        thumbnail.className = 'cart-row-photo';
        thumbnail.href = item.href;
        thumbnail.setAttribute('aria-label', item.title);
        if (item.image) {
            const image = document.createElement('img');
            image.src = item.image;
            image.alt = '';
            image.loading = 'lazy';
            image.referrerPolicy = 'no-referrer';
            image.addEventListener('error', () => image.remove(), {once: true});
            thumbnail.append(image);
        }
        const content = document.createElement('div');
        content.className = 'cart-row-copy';
        const heading = document.createElement('h2');
        const link = document.createElement('a');
        link.href = item.href;
        link.textContent = item.title;
        heading.append(link);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'cart-remove';
        remove.setAttribute('aria-label', 'Убрать из избранного: ' + item.title);
        remove.textContent = '×';
        remove.addEventListener('click', () => {
            const current = readShopFavorites().filter(favorite => favorite.href !== item.href);
            try {
                localStorage.setItem(shopFavoritesKey, JSON.stringify(current));
                renderFavorites(index);
            } catch {}
        });
        content.append(heading, remove);
        card.append(thumbnail, content);
        return card;
    }));
    if (focusIndex !== undefined) {
        (favoriteList.children[Math.min(focusIndex, saved.length - 1)]?.querySelector('button') ||
            document.querySelector('main > a')).focus();
    }
}

renderFavorites();
window.addEventListener('storage', event => {
    if (event.key === shopFavoritesKey || event.key === null) renderFavorites();
});
