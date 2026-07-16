/* ============================================================
   effects.js
   Shared, lightweight visual helpers used across scenes.
   Pure canvas/DOM — no heavy dependencies — so Scene 1 can
   render instantly before Three.js / GSAP finish loading.
============================================================ */

export const rand = (min, max) => Math.random() * (max - min) + min;

export const prefersReducedMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Soft ambient particle field — used as the atmosphere behind Scene 1.
 * Draws slow-drifting points of light with gentle glow, on a 2D canvas.
 */
export function createParticleField(canvas, { count = 90, color = '240,220,178' } = {}) {
  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let particles = [];
  let rafId = null;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticle() {
    return {
      x: rand(0, width),
      y: rand(0, height),
      r: rand(0.6, 2.2),
      speedY: rand(0.06, 0.22),
      drift: rand(-0.05, 0.05),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.25, 0.85),
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: count }, makeParticle);
  }

  function tick(t) {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.y -= p.speedY;
      p.x += Math.sin(t * 0.0006 + p.phase) * p.drift;
      if (p.y < -10) { p.y = height + 10; p.x = rand(0, width); }

      const twinkle = 0.5 + 0.5 * Math.sin(t * 0.002 + p.phase);
      const a = p.alpha * (0.5 + twinkle * 0.5);

      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      glow.addColorStop(0, `rgba(${color}, ${a})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  }

  init();
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rafId);
    init();
    if (!prefersReducedMotion) rafId = requestAnimationFrame(tick);
  });

  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(tick);
  } else {
    // Draw a single static frame for reduced-motion users.
    tick(0);
    cancelAnimationFrame(rafId);
  }

  return {
    destroy: () => cancelAnimationFrame(rafId),
  };
}

/**
 * A handful of soft floating flower silhouettes (pure SVG + CSS),
 * drifting slowly in the background of Scene 1 for depth and warmth.
 */
export function createFloatingFlowers(container, count = 7) {
  const petals = ['#f4d9dd', '#cbb9e8', '#f0dcb2'];
  const nodes = [];

  for (let i = 0; i < count; i++) {
    const size = rand(28, 64);
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', '0 0 100 100');
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.style.position = 'absolute';
    el.style.left = `${rand(4, 92)}%`;
    el.style.top = `${rand(6, 90)}%`;
    el.style.opacity = rand(0.25, 0.6).toFixed(2);
    el.style.filter = 'blur(0.3px)';

    const color = petals[i % petals.length];
    el.innerHTML = `
      <g fill="${color}">
        <ellipse cx="50" cy="28" rx="14" ry="20"/>
        <ellipse cx="50" cy="72" rx="14" ry="20"/>
        <ellipse cx="28" cy="50" rx="20" ry="14"/>
        <ellipse cx="72" cy="50" rx="20" ry="14"/>
        <circle cx="50" cy="50" r="10" fill="#d9b26a"/>
      </g>`;

    container.appendChild(el);
    nodes.push(el);

    if (!prefersReducedMotion && window.gsap) {
      window.gsap.to(el, {
        y: rand(-30, 30),
        x: rand(-20, 20),
        rotate: rand(-20, 20),
        duration: rand(8, 16),
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: rand(0, 4),
      });
    }
  }

  return {
    destroy: () => nodes.forEach((n) => n.remove()),
  };
}

/**
 * Scatter a few tiny CSS sparkle dots inside a container for extra glimmer.
 */
export function scatterSparkles(container, count = 18) {
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'sparkle';
    dot.style.left = `${rand(0, 100)}%`;
    dot.style.top = `${rand(0, 100)}%`;
    dot.style.animationDelay = `${rand(0, 3.5)}s`;
    container.appendChild(dot);
  }
}
