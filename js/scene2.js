/* ============================================================
   scene2.js
   Scroll-driven reveals for the romantic scene: gallery, the
   love letter, the message card, and the hand-off to the
   cinematic ending.
============================================================ */

export function initScene2({ onFinalize }) {
  const scene2 = document.getElementById('scene2');
  const revealTargets = scene2.querySelectorAll('[data-reveal]');
  const finalizeBtn = document.getElementById('finalizeBtn');

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('u-fade-up');
          entry.target.style.opacity = 1;
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealTargets.forEach((el) => {
    el.style.opacity = 0;
    io.observe(el);
  });

  finalizeBtn?.addEventListener('click', () => {
    onFinalize && onFinalize();
  });
}

/** Reveal Scene 2 after the transition finishes (fade in + enable scroll). */
export function revealScene2() {
  const scene2 = document.getElementById('scene2');
  scene2.style.display = 'flex';
  if (window.gsap) {
    window.gsap.fromTo(
      scene2,
      { opacity: 0 },
      { opacity: 1, duration: 1.4, ease: 'power2.out' }
    );
  } else {
    scene2.style.opacity = 1;
  }
  scene2.scrollIntoView({ behavior: 'auto' });
}
