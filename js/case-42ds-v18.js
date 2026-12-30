(() => {
  const widths = { xs: '<768', sm: '768+', md: '1002+', lg: '1280+' };
  const viewport = document.querySelector('.mol-grid-lab__viewport');
  document.querySelectorAll('[data-grid]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      document.querySelectorAll('[data-grid]').forEach(b => b.classList.toggle('is-active', b === btn));
      viewport.dataset.gridMode = btn.dataset.grid;
      const label = viewport.querySelector('.js-grid-width');
      if (label) label.textContent = widths[btn.dataset.grid];
    });
  });
})();
