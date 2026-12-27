// Sin JavaScript la portada es estática y se pueden leer todas las guías.
for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const slides = [...carousel.querySelectorAll('[data-slide]')];
  const captions = carousel.querySelectorAll('[data-caption]');
  const controls = carousel.querySelector('.gs-controls');
  const counter = carousel.querySelector('[data-count]');
  const phones = carousel.querySelector('.gs-devices');
  let current = 0;

  function select(index) {
    current = (index + slides.length) % slides.length;
    captions.forEach((caption, i) => { caption.hidden = i !== current; });
    if (counter) counter.textContent = `0${current + 1} / 0${slides.length}`;
    slides.forEach((slide, i) => {
      if (phones) {
        const offset = (i - current + slides.length) % slides.length;
        // Solo la captura activa y sus dos vecinas ocupan el escenario.
        slide.hidden = offset > 1 && offset < slides.length - 1;
        if (slide.hidden) delete slide.dataset.position;
        else slide.dataset.position = offset === 0 ? 'center' : offset === 1 ? 'right' : 'left';
      } else {
        slide.hidden = i !== current;
      }
    });
  }

  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => select(current + Number(button.dataset.step)));
  }
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  const surface = phones || carousel;
  let start;
  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button, a')) return;
    start = event;
    surface.setPointerCapture(event.pointerId);
  });
  surface.addEventListener('pointercancel', () => { start = null; });
  surface.addEventListener('pointerup', event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    const target = start.target;
    start = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
      select(current + (dx < 0 ? 1 : -1));
    } else if (phones && slides.includes(target) && Math.hypot(dx, dy) < 10) {
      select(slides.indexOf(target));
    }
  });
  select(0);
  controls.hidden = false;
}
