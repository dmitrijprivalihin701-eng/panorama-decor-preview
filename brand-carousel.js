for (const carousel of document.querySelectorAll('.m-brand-carousel')) {
    const viewport = carousel.querySelector('.m-brand-viewport');
    const list = viewport.querySelector('.m-brand-list');
    const controls = carousel.querySelector('.m-brand-controls');
    const toggle = controls.querySelector('[data-brand-pause]');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    const sourceLinks = list.querySelectorAll('a');
    copy.querySelectorAll('a').forEach((link, index) => {
        link.tabIndex = -1;
        if (link.dataset.service) {
            link.addEventListener('click', (event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                sourceLinks[index].click();
            });
        }
    });
    viewport.append(copy);
    carousel.classList.add('is-ready');
    controls.hidden = false;

    let active = !motion.matches;
    let visible = false;
    let hovering = false;
    let touching = false;
    let focused = false;
    let resumeAfter = 0;
    let animation = 0;
    let last = 0;
    let remainder = 0;

    function renderToggle() {
        const label = active ? 'Приостановить прокрутку брендов' : 'Запустить прокрутку брендов';
        toggle.textContent = active ? 'Ⅱ' : '▷';
        toggle.setAttribute('aria-label', label);
        toggle.title = label;
    }

    function canScroll() {
        return active && visible && !document.hidden && !hovering && !focused && !touching;
    }

    function syncAnimation() {
        if (canScroll()) {
            if (!animation) animation = requestAnimationFrame(advance);
        } else {
            cancelAnimationFrame(animation);
            animation = 0;
            last = 0;
        }
    }

    function advance(now) {
        const elapsed = last ? Math.min(now - last, 50) : 0;
        last = now;
        const cycle = list.getBoundingClientRect().width;
        if (cycle && now >= resumeAfter) {
            remainder += elapsed * 0.022;
            const step = Math.floor(remainder);
            remainder -= step;
            if (step) viewport.scrollLeft = (viewport.scrollLeft + step) % cycle;
        }
        animation = requestAnimationFrame(advance);
    }

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncAnimation();
    }).observe(carousel);
    document.addEventListener('visibilitychange', syncAnimation);
    viewport.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') {
            hovering = true;
            syncAnimation();
        }
    });
    viewport.addEventListener('pointerleave', () => {
        hovering = false;
        syncAnimation();
    });
    viewport.addEventListener('touchstart', () => {
        touching = true;
        syncAnimation();
    }, {passive:true});
    for (const event of ['touchend', 'touchcancel']) {
        viewport.addEventListener(event, () => {
            touching = false;
            resumeAfter = performance.now() + 1800;
            syncAnimation();
        }, {passive:true});
    }
    viewport.addEventListener('focusin', () => {
        focused = true;
        syncAnimation();
    });
    viewport.addEventListener('focusout', (event) => {
        if (!viewport.contains(event.relatedTarget)) {
            focused = false;
            syncAnimation();
        }
    });

    for (const button of controls.querySelectorAll('[data-brand-step]')) {
        button.addEventListener('click', () => {
            const direction = Number(button.dataset.brandStep);
            const cycle = list.getBoundingClientRect().width;
            const step = list.firstElementChild.getBoundingClientRect().width;
            const offset = viewport.scrollLeft;
            let target = offset + step * direction;
            if (target < 0 || target > viewport.scrollWidth - viewport.clientWidth) {
                viewport.scrollLeft = direction > 0 ? offset - cycle : offset + cycle;
                target = viewport.scrollLeft + step * direction;
            }
            resumeAfter = performance.now() + 1400;
            viewport.scrollTo({left:target,behavior:motion.matches ? 'instant' : 'smooth'});
        });
    }
    toggle.addEventListener('click', () => {
        active = !active;
        renderToggle();
        syncAnimation();
    });
    motion.addEventListener('change', () => {
        active = !motion.matches;
        renderToggle();
        syncAnimation();
    });
    renderToggle();
}
