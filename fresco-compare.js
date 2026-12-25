(() => {
  const section = document.getElementById('fresco-before-after');
  if (!section) return;
  const slider = section.querySelector('.pd-fresco-compare-range');
  const stage = section.querySelector('.pd-fresco-compare-stage');
  if (!slider || !stage) return;
  const render = () => {
    const value = Math.min(100, Math.max(0, Number(slider.value) || 0));
    stage.style.setProperty('--split', value + '%');
    slider.setAttribute('aria-valuetext', 'До ' + value + '%, после ' + (100-value) + '%');
  };
  slider.addEventListener('input', render);
  render();
  document.querySelectorAll('[data-fresco-option]').forEach(button => {
    button.addEventListener('click', () => {
      section.dataset.compareVariant = button.dataset.frescoOption;
      document.querySelectorAll('[data-fresco-option]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      slider.value = '50';
      render();
    });
  });
})();
