/* ============================================================
   transition.js
   The signature cinematic moment between Scene 1 and Scene 2:
   a realistic glass bubble filled with a floating name, orbited
   by the camera, which then pierces the glass, discovers a
   single flower, and dissolves into Scene 2.
============================================================ */
import * as THREE from 'three';

const NAME_TEXT = 'Dallana';

export function initTransition({ container, skipButton }) {
  let renderer, scene, camera, clock;
  let bubble, nameGroup, flowerGroup, coreLight;
  let rafId = null;
  let playing = false;
  let onCompleteCb = null;

  function build() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 9);

    clock = new THREE.Clock();

    // --- Lighting: soft, warm, cinematic ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffe6c9, 1.4);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xd9b2ff, 0.8);
    rim.position.set(-5, -2, -4);
    scene.add(rim);
    coreLight = new THREE.PointLight(0xffdca8, 0, 8, 2);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // --- Glass bubble ---
    const bubbleGeo = new THREE.SphereGeometry(2.4, 96, 96);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 1,
      thickness: 1.8,
      roughness: 0.06,
      ior: 1.45,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.2,
      transparent: true,
    });
    bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
    scene.add(bubble);

    // A faint inner rim-light shell to fake refraction sparkle without a full env map.
    const rimGeo = new THREE.SphereGeometry(2.42, 64, 64);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0xfff2d9,
      transparent: true,
      opacity: 0.06,
      side: THREE.BackSide,
    });
    bubble.add(new THREE.Mesh(rimGeo, rimMat));

    // --- Floating name sprites inside the bubble ---
    nameGroup = new THREE.Group();
    const texture = makeNameTexture(NAME_TEXT);
    const count = 140;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: THREE.MathUtils.randFloat(0.25, 0.85),
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scale = THREE.MathUtils.randFloat(0.22, 0.62);
      sprite.scale.set(scale * 2.2, scale, 1);

      // Distribute inside the sphere volume (rejection-sample a bit for nicer density).
      const r = 2.0 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      sprite.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      sprite.userData.floatSpeed = THREE.MathUtils.randFloat(0.15, 0.4);
      sprite.userData.floatOffset = Math.random() * Math.PI * 2;
      sprite.userData.baseY = sprite.position.y;
      sprite.userData.baseX = sprite.position.x;

      nameGroup.add(sprite);
    }
    scene.add(nameGroup);

    // --- Flower revealed inside the bubble (hidden until pierced) ---
    flowerGroup = buildFlower();
    flowerGroup.scale.setScalar(0.001);
    flowerGroup.position.set(0, 0, 0);
    scene.add(flowerGroup);

    window.addEventListener('resize', onResize);
  }

  function onResize() {
    if (!renderer) return;
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function makeNameTexture(text) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = "italic 600 96px 'Cormorant Garamond', Georgia, serif";
    ctx.shadowColor = 'rgba(255, 225, 180, 0.9)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#fff6e8';
    ctx.fillText(text, c.width / 2, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function petalTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(128, 190, 4, 128, 140, 140);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.4, 'rgba(244,217,221,0.85)');
    grad.addColorStop(1, 'rgba(244,217,221,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(128, 140, 90, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildFlower() {
    const group = new THREE.Group();
    const tex = petalTexture();
    const petalMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const petalGeo = new THREE.PlaneGeometry(1.1, 1.5);
    const petalCount = 10;
    for (let i = 0; i < petalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMat.clone());
      const angle = (i / petalCount) * Math.PI * 2;
      petal.position.set(Math.cos(angle) * 0.35, Math.sin(angle) * 0.35, 0);
      petal.rotation.z = angle + Math.PI / 2;
      petal.rotation.y = THREE.MathUtils.degToRad(20);
      group.add(petal);
    }
    // Warm glowing core.
    const coreGeo = new THREE.CircleGeometry(0.32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xd9b26a });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.z = 0.02;
    group.add(core);
    return group;
  }

  function animate() {
    const t = clock.getElapsedTime();
    if (nameGroup) {
      nameGroup.children.forEach((s) => {
        s.position.y = s.userData.baseY + Math.sin(t * s.userData.floatSpeed + s.userData.floatOffset) * 0.18;
        s.position.x = s.userData.baseX + Math.cos(t * s.userData.floatSpeed * 0.8 + s.userData.floatOffset) * 0.12;
      });
      nameGroup.rotation.y += 0.0009;
    }
    if (flowerGroup) flowerGroup.rotation.z += 0.0006;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  /**
   * Plays the full cinematic sequence. Resolves via onComplete callback
   * once the flower has filled the frame and it's time to reveal Scene 2.
   */
  function play(onComplete) {
    if (playing) return;
    playing = true;
    onCompleteCb = onComplete;

    if (!renderer) build();
    container.classList.add('is-active');
    if (!rafId) animate();

    const gsap = window.gsap;
    const camState = { angle: 0, radius: 9, height: 0.4 };

    function applyCamera() {
      camera.position.x = Math.sin(camState.angle) * camState.radius;
      camera.position.z = Math.cos(camState.angle) * camState.radius;
      camera.position.y = camState.height;
      camera.lookAt(0, 0, 0);
    }
    applyCamera();

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => {
        // Hand off to Scene 2, then quietly reset the bubble for potential replay.
        onCompleteCb && onCompleteCb();
      },
    });

    // 1) Orbit gracefully around the bubble while slowly moving closer.
    tl.to(camState, {
      angle: Math.PI * 1.4,
      radius: 3.6,
      height: -0.1,
      duration: 5,
      ease: 'sine.inOut',
      onUpdate: applyCamera,
    });

    // 2) Push in and pierce the glass — the bubble dissolves as we enter.
    tl.to(camState, {
      radius: 0.9,
      duration: 2.4,
      ease: 'power1.in',
      onUpdate: applyCamera,
    }, '>-0.3');
    tl.to(bubble.material, { opacity: 0, duration: 1.6 }, '<');
    tl.to(bubble.scale, { x: 1.4, y: 1.4, z: 1.4, duration: 1.6 }, '<');
    tl.to(nameGroup.children.map((s) => s.material), { opacity: 0, duration: 1.2, stagger: 0.002 }, '<');

    // 3) Discover the single flower and drift toward its center.
    tl.to(flowerGroup.scale, { x: 1, y: 1, z: 1, duration: 1.4, ease: 'back.out(1.2)' }, '-=0.6');
    tl.to(coreLight, { intensity: 2.2, duration: 1.4 }, '<');
    tl.to(camState, { radius: 0.05, duration: 2.6, ease: 'power2.in', onUpdate: applyCamera }, '-=0.4');
    tl.to(flowerGroup.scale, { x: 14, y: 14, z: 14, duration: 1.6, ease: 'power2.in' }, '-=1.2');

    // 4) Petals fill the screen — cross-dissolve into Scene 2.
    tl.to(container, { opacity: 0, duration: 1.1, ease: 'power1.out' }, '-=0.2');

    skipButton?.addEventListener('click', () => {
      tl.progress(1);
    }, { once: true });
  }

  function reset() {
    stopLoop();
    playing = false;
    container.classList.remove('is-active');
    container.style.opacity = '';
  }

  return { play, reset };
}
