(() => {
  const section = document.getElementById('fresco-before-after');
  if (!section) return;
  const params = new URLSearchParams(location.search);
  const isTracking = key => key === 'v' || key.startsWith('utm_');
  if (params.get('category') !== 'fresco' || params.get('view') || [...params.keys()].some(key => key !== 'category' && key !== 'view' && !isTracking(key))) return;
  const slider = section.querySelector('.pd-fresco-compare-range');
  const stage = section.querySelector('.pd-fresco-compare-stage');
  if (!slider || !stage) return;
  const render = () => {
    const value = Math.min(100, Math.max(0, Number(slider.value) || 0));
    stage.style.setProperty('--split', value + '%');
    slider.setAttribute('aria-valuetext', 'До ' + value + '%, после ' + (100 - value) + '%');
  };
  slider.addEventListener('input', render);
  render();
  section.hidden = false;
  if (location.hash === '#fresco-before-after') requestAnimationFrame(() => section.scrollIntoView());
})();
