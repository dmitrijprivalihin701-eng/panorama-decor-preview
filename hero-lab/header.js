const roomHero = document.querySelector('.room-hero');
const heroHeader = roomHero.querySelector('.hdr-over');
const updateHeaderHeight = () => {
    roomHero.style.setProperty('--room-header-height', heroHeader.getBoundingClientRect().height + 'px');
};
new ResizeObserver(updateHeaderHeight).observe(heroHeader);
updateHeaderHeight();


const catalogPanel = {button: document.getElementById('site-catalog-toggle'), content: document.getElementById('site-catalog-menu')};
const headerPanels = [
    {button: document.getElementById('site-menu-toggle'), content: document.getElementById('site-menu')},
    catalogPanel,
    {button: document.getElementById('site-search-toggle'), content: document.getElementById('site-search')}
];
const categoryToggles = [...catalogPanel.content.querySelectorAll('.hero-category-toggle')];
const sideMenu = matchMedia('(min-width:621px) and (hover:hover)');
const catalogControl = catalogPanel.button.parentElement;
let catalogCloseTimer;

function setActiveCategory(active) {
    for (const button of categoryToggles) {
        const open = button === active;
        button.setAttribute('aria-expanded', String(open));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    }
}

for (const button of categoryToggles) {
    button.closest('.hero-category').addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' && sideMenu.matches) setActiveCategory(button);
    });
    button.addEventListener('click', () => {
        setActiveCategory(button.getAttribute('aria-expanded') === 'true' ? null : button);
    });
}

function setPanelOpen(panel, open) {
    panel.content.hidden = !open;
    if (!open && panel === catalogPanel) setActiveCategory(null);
    panel.button.setAttribute('aria-expanded', String(open));
}
function openHeaderPanel(panel) {
    headerPanels.forEach(other => setPanelOpen(other, other === panel));
}
catalogControl.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(catalogCloseTimer);
    if (catalogPanel.content.hidden) openHeaderPanel(catalogPanel);
});
catalogControl.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(catalogCloseTimer);
    catalogCloseTimer = setTimeout(() => {
        if (!catalogPanel.content.contains(document.activeElement)) setPanelOpen(catalogPanel, false);
    }, 220);
});
for (const panel of headerPanels) {
    panel.button.addEventListener('click', event => {
        clearTimeout(catalogCloseTimer);
        const open = panel.content.hidden || (panel === catalogPanel && event.pointerType === 'mouse');
        if (open) openHeaderPanel(panel);
        else setPanelOpen(panel, false);
        if (open) panel.content.querySelector('input')?.focus();
    });
    panel.content.addEventListener('click', event => {
        if (event.target.closest('a')) setPanelOpen(panel, false);
    });
}
document.addEventListener('click', event => {
    for (const panel of headerPanels) {
        if (!panel.content.hidden && !panel.content.contains(event.target) && !panel.button.contains(event.target)) setPanelOpen(panel, false);
    }
});
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const panel = headerPanels.find(entry => !entry.content.hidden);
    if (panel) {
        setPanelOpen(panel, false);
        panel.button.focus();
    }
});
