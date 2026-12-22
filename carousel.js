(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const slides = [...root.querySelectorAll('.showcase-slide')];
  const dots = [...root.querySelectorAll('[data-slide]')];
  const count = root.querySelector('[data-count]');
  const announcement = root.querySelector('[data-announce]');
  const toggle = root.querySelector('[data-toggle]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let timer;
  let cycling = !motion.matches;
  let hovering = false;

  function show(next, announce = false) {
    active = (next + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === active);
      slide.inert = index !== active;
      if (index === active) {
        slide.removeAttribute('aria-hidden');
        slide.removeAttribute('tabindex');
        dots[index].setAttribute('aria-current', 'true');
      } else {
        slide.setAttribute('aria-hidden', 'true');
        slide.tabIndex = -1;
        dots[index].removeAttribute('aria-current');
      }
    });
    count.textContent = String(active + 1).padStart(2, '0');
    if (announce) announcement.textContent = slides[active].getAttribute('aria-label');
  }

  function schedule() {
    clearTimeout(timer);
    const label = cycling ? 'Pause slideshow' : 'Play slideshow';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.firstElementChild.textContent = cycling ? 'Ⅱ' : '▶';
    if (!cycling || hovering || document.hidden) return;
    timer = setTimeout(() => {
      show(active + 1);
      schedule();
    }, 5300);
  }

  function go(to) {
    cycling = false;
    show(to, true);
    schedule();
  }

  root.querySelector('[data-prev]').addEventListener('click', () => go(active - 1));
  root.querySelector('[data-next]').addEventListener('click', () => go(active + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  toggle.addEventListener('click', () => {
    cycling = !cycling;
    schedule();
  });
  root.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    hovering = true;
    clearTimeout(timer);
  });
  root.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return;
    hovering = false;
    schedule();
  });
  root.addEventListener('focusin', e => {
    if (e.target === toggle) { clearTimeout(timer); return; }
    cycling = false;
    schedule();
  });
  toggle.addEventListener('blur', schedule);
  root.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.target.closest('.showcase-slide')) return;
    e.preventDefault();
    go(active + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  motion.addEventListener('change', () => {
    if (motion.matches) cycling = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  show(0);
  root.querySelector('.showcase-controls').hidden = false;
  schedule();
})();
