/* ============================================================
   app.js
   Entry point. Wires Scene 1 → cinematic transition → Scene 2
   (gallery + love letter + message form) → final scene into a
   single continuous experience.
============================================================ */
import { runLoader } from './loader.js';
import { initScene1 } from './scene1.js';
import { initTransition } from './transition.js';
import { initScene2, revealScene2 } from './scene2.js';
import { initGallery } from './gallery.js';
import { initEmailForm } from './email.js';
import { initFinalScene } from './finalScene.js';

let lenis;

function initSmoothScroll() {
  if (!window.Lenis) return;
  lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

function playMusic() {
  const audio = document.getElementById('bgMusic');
  const toggle = document.getElementById('musicToggle');
  if (!audio) return;
  audio.volume = 0.65;
  audio.play().catch(() => {
    // Autoplay was blocked — the visible toggle lets her start it manually.
  });
  toggle?.classList.add('is-visible');

  toggle?.addEventListener('click', () => {
    if (audio.paused) { audio.play(); toggle.dataset.state = 'playing'; }
    else { audio.pause(); toggle.dataset.state = 'paused'; }
  });
}

function boot() {
  initSmoothScroll();

  const transitionContainer = document.getElementById('transition');
  const skipButton = document.getElementById('transitionSkip');
  const transition = initTransition({ container: transitionContainer, skipButton });

  initScene1({
    onContinue: () => {
      playMusic();
      transition.play(() => {
        revealScene2();
        transitionContainer.classList.remove('is-active');
      });
    },
  });

  const finalScene = initFinalScene();

  initScene2({
    onFinalize: () => finalScene.play(),
  });

  initGallery();
  initEmailForm();
}

runLoader({ onDone: boot });
