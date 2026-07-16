/* ============================================================
   scene1.js
   The opening moment: ambient particles, floating flowers,
   the hero text, and the "Continuar" call to action.
============================================================ */
import { createParticleField, createFloatingFlowers, scatterSparkles } from './effects.js';

export function initScene1({ onContinue }) {
  const canvas = document.getElementById('scene1Particles');
  const flowerLayer = document.getElementById('scene1Flowers');
  const continueBtn = document.getElementById('continueBtn');
  const title = document.querySelector('.scene1__title');
  const subtitle = document.querySelector('.scene1__subtitle');
  const eyebrow = document.querySelector('.scene1__eyebrow');

  if (canvas) createParticleField(canvas, { count: 90 });
  if (flowerLayer) createFloatingFlowers(flowerLayer, 8);
  if (flowerLayer) scatterSparkles(flowerLayer, 24);

  // Gentle sequential reveal of the hero text.
  if (window.gsap) {
    const tl = window.gsap.timeline({ defaults: { ease: 'power2.out' } });
    tl.from(eyebrow, { opacity: 0, y: 14, duration: 1 }, 0.2)
      .from(title, { opacity: 0, y: 26, duration: 1.4 }, 0.5)
      .from(subtitle, { opacity: 0, y: 18, duration: 1.2 }, 1.0)
      .from(continueBtn, { opacity: 0, y: 16, duration: 1, clearProps: 'transform' }, 1.5);
  }

  let hasStarted = false;
  continueBtn?.addEventListener('click', () => {
    if (hasStarted) return;
    hasStarted = true;
    continueBtn.disabled = true;
    continueBtn.style.pointerEvents = 'none';
    onContinue && onContinue();
  });
}
