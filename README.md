# Para el amor de mi vida ❤️

Experiencia web cinematográfica de tres escenas continuas, construida con
HTML5, CSS3, JavaScript ES2025, Three.js y GSAP.

## 1. Estructura del proyecto

```
romantic-website/
├── index.html
├── css/
│   ├── variables.css     → paleta de colores, tipografía, espaciados
│   ├── reset.css         → reset moderno
│   ├── animations.css    → librería de keyframes reutilizables
│   ├── components.css    → botones, tarjetas de vidrio, galería, lightbox
│   └── styles.css        → layout de cada escena
├── js/
│   ├── app.js             → orquestador principal
│   ├── loader.js          → precarga de assets + barra de progreso
│   ├── scene1.js           → escena de apertura
│   ├── transition.js       → burbuja de cristal + cámara cinematográfica
│   ├── scene2.js            → revelado por scroll de la escena romántica
│   ├── gallery.js           → galería de 3 fotos + 3 videos con lightbox
│   ├── email.js              → envío de mensajes vía EmailJS
│   ├── finalScene.js          → corazón 3D + cierre cinematográfico
│   └── effects.js             → partículas y flores flotantes compartidas
└── assets/
    ├── images/   → coloca aquí photo-1.jpg, photo-2.jpg, photo-3.jpg
    ├── videos/   → coloca aquí video-1.mp4, video-2.mp4, video-3.mp4
    ├── music/    → coloca aquí music.mp3
    ├── fonts/    → (opcional) tipografías locales si no usas Google Fonts
    ├── lottie/   → (opcional) animaciones Lottie adicionales
    └── textures/ → (opcional) texturas adicionales para Three.js
```

## 2. Antes de abrir la página

1. **Música:** coloca tu canción en `assets/music/music.mp3`.
2. **Fotos:** coloca 3 imágenes en `assets/images/` llamadas `photo-1.jpg`,
   `photo-2.jpg`, `photo-3.jpg` (o edita las rutas en `js/gallery.js`).
3. **Videos:** coloca 3 videos en `assets/videos/` llamados `video-1.mp4`,
   `video-2.mp4`, `video-3.mp4` (o edita las rutas en `js/gallery.js`).
4. **Nombre en la burbuja:** el nombre que flota dentro de la burbuja de
   cristal se controla en `js/transition.js` con la constante `NAME_TEXT`.

## 3. Configurar el envío de mensajes (EmailJS)

El formulario "Déjame un mensaje ❤️" funciona sin backend gracias a EmailJS:

1. Crea una cuenta gratuita en https://www.emailjs.com
2. Agrega un **Email Service** (por ejemplo Gmail) y copia su **Service ID**.
3. Crea una **Email Template** con las variables `{{from_name}}` y
   `{{message}}`, y copia su **Template ID**.
4. Copia tu **Public Key** desde *Account → General*.
5. Abre `js/email.js` y reemplaza:

   ```js
   const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';
   const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
   const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
   ```

   con tus valores reales. Mientras no lo configures, el formulario simula
   el envío para que la experiencia se sienta completa durante las pruebas.

## 4. Cómo verlo

Como el proyecto usa módulos de ES (`type="module"`) y un *import map* para
Three.js, los navegadores exigen que se sirva por HTTP (no funciona con
doble clic sobre `index.html` por restricciones de CORS en `file://`).

La forma más simple, con Node.js instalado:

```bash
npx serve romantic-website
```

o con Python:

```bash
cd romantic-website
python3 -m http.server 8080
```

Luego abre `http://localhost:8080` en el navegador.

## 5. Personalización rápida

| Qué cambiar                     | Dónde                              |
|----------------------------------|-------------------------------------|
| Colores (rosa, dorado, lila)      | `css/variables.css`                |
| Textos de la escena 1             | `index.html` (`#scene1`)           |
| Carta de amor                     | `index.html` (`.love-letter`)      |
| Nombre en la burbuja               | `js/transition.js` (`NAME_TEXT`)   |
| Mensaje final                       | `index.html` (`#finalMessage`)     |
| Velocidad/estilo de las animaciones | `js/transition.js`, `js/finalScene.js` |

## 6. Rendimiento

- Todas las animaciones usan `requestAnimationFrame` o GSAP (que internamente
  también usa RAF), evitando `setInterval`.
- Los videos de la galería solo reproducen su vista previa cuando están en
  pantalla (Intersection Observer) y se pausan al salir de vista.
- Se respeta `prefers-reduced-motion` en toda la experiencia.
- Three.js reutiliza texturas y geometría entre sprites para mantener el
  conteo de *draw calls* bajo incluso con ~140 elementos flotantes.

Hecho con mucho cariño. ❤️
