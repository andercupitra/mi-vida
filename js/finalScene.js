/* ============================================================
   finalScene.js
   The closing moment: an elegant, softly lit 3D heart that
   beats a few times, then a slow cinematic fade to black and
   a final farewell line.
============================================================ */
import * as THREE from 'three';

export function initFinalScene() {
  const container = document.getElementById('finalScene');
  const blackout = document.getElementById('finalBlackout');
  const messageEl = document.getElementById('finalMessage');

  let renderer, scene, camera, heart, clock, rafId;

  function build() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.insertBefore(renderer.domElement, container.firstChild);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 50);
    camera.position.set(0, 0, 6);

    clock = new THREE.Clock();

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const warm = new THREE.PointLight(0xffb6c1, 3.2, 12, 2);
    warm.position.set(2, 2, 4);
    scene.add(warm);
    const gold = new THREE.PointLight(0xd9b26a, 2, 12, 2);
    gold.position.set(-3, -1, 3);
    scene.add(gold);
    const rim = new THREE.DirectionalLight(0xcbb9e8, 0.8);
    rim.position.set(-2, 3, -3);
    scene.add(rim);

    heart = buildHeartMesh();
    scene.add(heart);

    window.addEventListener('resize', onResize);
  }

  function onResize() {
    if (!renderer) return;
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function buildHeartMesh() {
    // Parametric heart silhouette via a 2D THREE.Shape, then extruded for depth.
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x, y + 0.6);
    shape.bezierCurveTo(x, y + 0.9, x - 0.55, y + 1.15, x - 1.05, y + 0.75);
    shape.bezierCurveTo(x - 1.7, y + 0.25, x - 1.15, y - 0.55, x, y - 1.25);
    shape.bezierCurveTo(x + 1.15, y - 0.55, x + 1.7, y + 0.25, x + 1.05, y + 0.75);
    shape.bezierCurveTo(x + 0.55, y + 1.15, x, y + 0.9, x, y + 0.6);

    const extrudeSettings = { depth: 0.55, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 6, curveSegments: 32 };
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    geo.rotateZ(Math.PI);
    geo.computeVertexNormals();

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xc4485a,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      sheen: 1,
      sheenColor: new THREE.Color(0xffb6c1),
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.setScalar(1.05);
    return mesh;
  }

  function animate() {
    const t = clock.getElapsedTime();
    if (heart) heart.rotation.y = Math.sin(t * 0.3) * 0.35;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  function play() {
    if (!renderer) build();
    container.classList.add('is-active');
    if (!rafId) animate();

    const gsap = window.gsap;
    const tl = gsap.timeline();

    // A few slow, real heartbeats.
    tl.to(heart.scale, { x: 1.14, y: 1.14, z: 1.14, duration: 0.35, ease: 'power2.out' })
      .to(heart.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'power2.inOut' })
      .to(heart.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.3, ease: 'power2.out' }, '+=0.5')
      .to(heart.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'power2.inOut' })
      .to(heart.scale, { x: 1.14, y: 1.14, z: 1.14, duration: 0.35, ease: 'power2.out' }, '+=0.6')
      .to(heart.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'power2.inOut' })
      // Camera pulls back, lights dim — the scene settles.
      .to(camera.position, { z: 9, duration: 2.4, ease: 'power2.inOut' }, '-=0.3')
      .to(scene.children.filter((c) => c.isLight).map((l) => l), { intensity: 0, duration: 2.2 }, '<')
      // Cinematic blackout.
      .to(blackout, { opacity: 1, duration: 1.6, ease: 'power2.in' }, '-=0.6')
      // Final farewell line, softly lit.
      .to(messageEl, { opacity: 1, duration: 1.8, ease: 'power2.out' }, '+=0.3')
      .to(messageEl, { opacity: 1, duration: 1.6 }, '+=1.6')
      .to([messageEl, blackout], { opacity: (i) => (i === 0 ? 0 : 1), duration: 1.6 });
  }

  return { play };
}
