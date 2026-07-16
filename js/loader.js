/* ============================================================
   loader.js
   Preloads critical assets (fonts + the music file's metadata)
   and drives the preloader progress bar before revealing Scene 1.
============================================================ */

export function runLoader({ onDone } = {}) {
  const preloader = document.getElementById('preloader');
  const fill = document.getElementById('preloaderFill');

  const tasks = [
    () => document.fonts ? document.fonts.ready : Promise.resolve(),
    () => preloadAudio('assets/music/music.mp3'),
  ];

  let completed = 0;
  const total = tasks.length;

  function bump() {
    completed += 1;
    const pct = Math.min(100, Math.round((completed / total) * 100));
    if (fill) fill.style.width = `${pct}%`;
  }

  Promise.all(
    tasks.map((task) =>
      task()
        .catch(() => null) // never block the experience on a missing asset
        .finally(bump)
    )
  ).then(() => {
    // Small pause so the bar visibly reaches 100% before fading out.
    setTimeout(() => {
      preloader?.classList.add('is-hidden');
      onDone && onDone();
    }, 350);
  });
}

function preloadAudio(src) {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = src;
    audio.addEventListener('canplaythrough', resolve, { once: true });
    audio.addEventListener('error', reject, { once: true });
    // Safety timeout — don't let a slow/missing file stall the experience.
    setTimeout(resolve, 2500);
  });
}
