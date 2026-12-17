function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('ys_theme', theme);
  window.dispatchEvent(new CustomEvent('ys-theme-change', { detail: { theme } }));
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const sistem = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const current = document.documentElement.getAttribute('data-theme') || sistem;
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
});
