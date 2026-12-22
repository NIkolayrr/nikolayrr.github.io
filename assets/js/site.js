const root = document.documentElement;
const theme = document.querySelector('.theme-toggle');

theme.hidden = false;
theme.setAttribute('aria-pressed', root.dataset.theme === 'light');
theme.addEventListener('click', () => {
  const light = root.dataset.theme !== 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  theme.setAttribute('aria-pressed', light);
  try {
    localStorage.setItem('theme', root.dataset.theme);
  } catch {
    // The theme still works for the current page if storage is disabled.
  }
});
