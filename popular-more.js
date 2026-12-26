(() => {
  const grid = document.getElementById('popular-grid');
  const button = document.querySelector('.popular-more');
  if (!grid || !button) return;
  button.addEventListener('click', () => {
    const next = Array.from(grid.querySelectorAll(':scope > a[hidden]')).slice(0,4);
    next.forEach(card => {card.hidden = false;});
    button.setAttribute('aria-expanded','true');
    if (!grid.querySelector(':scope > a[hidden]')) button.hidden = true;
    next[0]?.focus({preventScroll:true});
  });
})();
