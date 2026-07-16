/* ============================================================
   email.js
   Sends messages straight to your inbox via EmailJS — no
   backend required.

   SETUP (required before this works):
   1. Create a free account at https://www.emailjs.com
   2. Add an Email Service (e.g. Gmail) and note its Service ID.
   3. Create an Email Template with variables: {{from_name}} and
      {{message}}. Note its Template ID.
   4. Copy your Public Key from Account > General.
   5. Fill in the three constants below.
============================================================ */

const EMAILJS_PUBLIC_KEY = 'Z6IN96zsVL21trxOz';
const EMAILJS_SERVICE_ID = 'service_xr3b7or';
const EMAILJS_TEMPLATE_ID = 'template_9cxui19';

export function initEmailForm() {
  const form = document.getElementById('messageForm');
  const status = document.getElementById('formStatus');
  const submitBtn = document.getElementById('formSubmit');
  if (!form) return;

  if (window.emailjs && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#fieldName').value.trim();
    const message = form.querySelector('#fieldMessage').value.trim();
    if (!name || !message) return;

    setStatus('Enviando con cariño…', submitBtn, true);

    const notConfigured = EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY';
    const send = notConfigured
  ? simulateSend()
  : window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      name: name,
      message,
    });
    send
      .then(() => {
        setStatus('Tu mensaje fue enviado correctamente ❤️', submitBtn, false);
        form.reset();
      })
      .catch(() => {
        setStatus('No se pudo enviar. Intenta de nuevo en un momento.', submitBtn, false);
      });
  });

  function setStatus(text, btn, loading) {
    status.textContent = text;
    if (btn) {
      btn.disabled = loading;
      btn.style.opacity = loading ? 0.7 : 1;
    }
  }

  function simulateSend() {
    // Fallback so the experience still feels complete before EmailJS is configured.
    return new Promise((resolve) => setTimeout(resolve, 1200));
  }
}
