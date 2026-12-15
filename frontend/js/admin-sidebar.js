(() => {
  const layout = document.querySelector('.admin-layout');
  const toggle = document.querySelector('[data-sidebar-toggle]');
  if (!layout || !toggle) return;

  toggle.addEventListener('click', () => {
    const collapsed = layout.classList.toggle('is-sidebar-collapsed');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
  });
})();
