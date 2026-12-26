(() => {
  const grid = document.getElementById('popular-grid');
  const button = document.querySelector('.popular-more');
  if (!grid || !button) return;
  const extra = [...grid.children].slice(4);
  const label = button.firstElementChild, icon = button.lastElementChild;
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    extra.forEach(card => {card.hidden = !expanded;});
    button.setAttribute('aria-expanded', String(expanded));
    label.textContent = expanded ? 'Скрыть товары' : 'Показать ещё';
    icon.textContent = expanded ? '−' : '＋';
    if (!expanded) button.scrollIntoView({block:'nearest'});
  });
})();
