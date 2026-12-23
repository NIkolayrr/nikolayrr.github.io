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

document.querySelectorAll('.app-demo').forEach((demo) => {
  const image = demo.querySelector('img');
  const poster = image.src;
  const link = demo.querySelector('a');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = link.textContent;
  link.replaceWith(button);

  function setPlaying(playing) {
    image.src = playing ? link.href : poster;
    button.textContent = playing ? 'Stop demo' : 'Play demo';
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .35) return;
    observer.disconnect();
    setPlaying(true);
  }, { threshold: .35 });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) observer.observe(image);

  button.addEventListener('click', () => {
    observer.disconnect();
    setPlaying(image.src === poster);
  });
});
