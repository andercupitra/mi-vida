/* ============================================================
   gallery.js
   Renders 3 photos + 3 videos into the glass gallery grid and
   powers a minimal, elegant lightbox with custom controls.

   Replace the placeholder paths below with your own files in
   assets/images/ and assets/videos/.
============================================================ */

const MEDIA = [
  { type: 'image', src: 'assets/images/photo-1.jpg', caption: 'Nuestro primer recuerdo' },
  { type: 'video', src: 'assets/videos/video-1.mp4', caption: 'Ese día tan especial' },
  { type: 'image', src: 'assets/images/photo-2.jpg', caption: 'Tu sonrisa favorita' },
  { type: 'video', src: 'assets/videos/video-2.mp4', caption: 'Riendo sin parar' },
  { type: 'image', src: 'assets/images/photo-3.jpg', caption: 'Un momento nuestro' },
  { type: 'video', src: 'assets/videos/video-3.mp4', caption: 'Para nunca olvidar' },
];

export function initGallery() {
  const grid = document.getElementById('galleryGrid');
  const lightbox = document.getElementById('lightbox');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxClose = document.getElementById('lightboxClose');
  if (!grid) return;

  MEDIA.forEach((item) => {
    const cell = document.createElement('button');
    cell.className = `gallery__item${item.type === 'video' ? ' gallery__item--video' : ''}`;
    cell.setAttribute('aria-label', item.caption);

    if (item.type === 'image') {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.caption;
      img.loading = 'lazy';
      cell.appendChild(img);
    } else {
      const video = document.createElement('video');
      video.src = item.src;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      cell.appendChild(video);

      const play = document.createElement('div');
      play.className = 'gallery__play';
      play.textContent = '▶';
      cell.appendChild(play);

      // Gentle silent preview loop when in view.
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) video.play().catch(() => {});
          else video.pause();
        });
      }, { threshold: 0.4 });
      io.observe(cell);
    }

    const caption = document.createElement('span');
    caption.className = 'gallery__caption';
    caption.textContent = item.caption;
    cell.appendChild(caption);

    cell.addEventListener('click', () => openLightbox(item));
    grid.appendChild(cell);
  });

  function openLightbox(item) {
    lightboxMedia.innerHTML = '';
    let el;
    if (item.type === 'image') {
      el = document.createElement('img');
      el.src = item.src;
      el.alt = item.caption;
    } else {
      el = document.createElement('video');
      el.src = item.src;
      el.controls = true;
      el.autoplay = true;
      el.playsInline = true;
    }
    el.className = 'lightbox__media';
    lightboxMedia.appendChild(el);
    lightbox.classList.add('is-open');
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightboxMedia.querySelectorAll('video').forEach((v) => v.pause());
    setTimeout(() => { lightboxMedia.innerHTML = ''; }, 400);
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
}
