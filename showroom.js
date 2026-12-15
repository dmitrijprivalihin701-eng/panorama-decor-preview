document.querySelectorAll('[data-showroom-player]').forEach(player => {
    const video = player.querySelector('video');
    const play = player.querySelector('.showroom-play');
    const cover = player.querySelector('.showroom-cover');
    video.controls = false;
    play.hidden = false;
    cover.hidden = false;
    play.addEventListener('click', () => {
        play.hidden = true;
        cover.hidden = true;
        video.controls = true;
        video.focus({preventScroll: true});
        video.play().catch(() => {
            // Keep the native controls available if playback cannot start.
        });
    });
});

const showroomLightbox = document.querySelector('.showroom-lightbox');
if (showroomLightbox?.showModal) {
    const photos = Array.from(document.querySelectorAll('.showroom-gallery-grid a'));
    const image = showroomLightbox.querySelector('img');
    const caption = showroomLightbox.querySelector('figcaption');
    let current = 0;

    function displayPhoto(index) {
        current = (index + photos.length) % photos.length;
        const photo = photos[current];
        image.src = photo.href;
        image.alt = photo.querySelector('img').alt;
        caption.textContent = image.alt + ' · ' + (current + 1) + ' / ' + photos.length;
    }

    photos.forEach((photo, index) => {
        photo.setAttribute('aria-haspopup', 'dialog');
        photo.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            displayPhoto(index);
            showroomLightbox.showModal();
        });
    });
    showroomLightbox.querySelector('.showroom-lightbox-close').addEventListener('click', () => showroomLightbox.close());
    showroomLightbox.querySelector('.showroom-lightbox-prev').addEventListener('click', () => displayPhoto(current - 1));
    showroomLightbox.querySelector('.showroom-lightbox-next').addEventListener('click', () => displayPhoto(current + 1));
    showroomLightbox.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            displayPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
        }
    });
}
