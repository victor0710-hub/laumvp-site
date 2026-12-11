const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const headerRight = document.querySelector('.header-right');

menuButton.addEventListener('click', () => {
  const open = headerRight.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
});

document.querySelectorAll('.nav a').forEach(link => {
  link.addEventListener('click', () => {
    headerRight.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
document.getElementById('year').textContent = new Date().getFullYear();

// Static-site-safe contact form:
// it DOES NOT expose Victor's personal email and stores nothing.
// Submit opens the visitor's own email app with the form already written.
const form = document.getElementById('contactForm');
form.addEventListener('submit', event => {
  event.preventDefault();

  const data = new FormData(form);
  const name = data.get('name').trim();
  const email = data.get('email').trim();
  const subject = data.get('subject').trim();
  const message = data.get('message').trim();

  const body =
`Name: ${name}
Email: ${email}

${message}`;

  window.location.href =
    `mailto:laumvpstudio@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});


// V3: subtle attention effects.
const scrollProgress = document.getElementById('scrollProgress');
const cursorGlow = document.getElementById('cursorGlow');

function updateScrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  document.documentElement.style.setProperty('--scroll-progress', `${pct}%`);
}
updateScrollProgress();
window.addEventListener('scroll', updateScrollProgress, { passive: true });

if (window.matchMedia('(pointer:fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('mousemove', event => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
    cursorGlow.style.opacity = '1';
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => {
    cursorGlow.style.opacity = '0';
  });
}

// Featured-game carousel. It pauses while hovered or focused and stays still
// by default for visitors who prefer reduced motion.
(() => {
  const carousel = document.querySelector('.hero-carousel');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
  const dots = Array.from(carousel.querySelectorAll('[data-carousel-dot]'));
  const previousButton = carousel.querySelector('[data-carousel-prev]');
  const nextButton = carousel.querySelector('[data-carousel-next]');
  const toggleButton = carousel.querySelector('[data-carousel-toggle]');
  const toggleIcon = carousel.querySelector('[data-carousel-toggle-icon]');
  const currentCount = carousel.querySelector('[data-carousel-count]');
  const status = carousel.querySelector('[data-carousel-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (slides.length < 2 || !previousButton || !nextButton || !toggleButton) return;

  let currentIndex = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
  let autoplayEnabled = !reducedMotion.matches;
  let reducedMotionOverride = false;
  let isHovered = false;
  let hasFocus = false;
  let timerId = null;
  const autoplayDelay = 8000;

  function updateControls() {
    slides.forEach((slide, index) => {
      const active = index === currentIndex;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      if ('inert' in slide) slide.inert = !active;
    });

    dots.forEach((dot, index) => {
      const active = index === currentIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', String(active));
    });

    if (currentCount) currentCount.textContent = String(currentIndex + 1).padStart(2, '0');
    toggleButton.setAttribute('aria-pressed', String(autoplayEnabled));
    toggleButton.setAttribute('aria-label', autoplayEnabled ? 'Pause automatic slide advance' : 'Start automatic slide advance');
    if (toggleIcon) toggleIcon.textContent = autoplayEnabled ? 'Ⅱ' : '▶';
  }

  function scheduleAutoplay() {
    window.clearTimeout(timerId);
    timerId = null;
    if (!autoplayEnabled || (reducedMotion.matches && !reducedMotionOverride) || isHovered || hasFocus || document.hidden) return;

    timerId = window.setTimeout(() => {
      showSlide((currentIndex + 1) % slides.length, false);
    }, autoplayDelay);
  }

  function showSlide(index, announceChange = true) {
    currentIndex = (index + slides.length) % slides.length;
    updateControls();
    if (announceChange && status) {
      status.textContent = slides[currentIndex].getAttribute('aria-label') || `Slide ${currentIndex + 1} of ${slides.length}`;
    }
    scheduleAutoplay();
  }

  previousButton.addEventListener('click', () => showSlide(currentIndex - 1));
  nextButton.addEventListener('click', () => showSlide(currentIndex + 1));
  dots.forEach(dot => {
    dot.addEventListener('click', () => showSlide(Number(dot.dataset.carouselDot)));
  });

  toggleButton.addEventListener('click', () => {
    autoplayEnabled = !autoplayEnabled;
    reducedMotionOverride = autoplayEnabled && reducedMotion.matches;
    // Activating Play is an explicit choice to resume, even while this control has focus.
    if (autoplayEnabled) hasFocus = false;
    updateControls();
    scheduleAutoplay();
  });

  carousel.addEventListener('mouseenter', () => {
    isHovered = true;
    scheduleAutoplay();
  });
  carousel.addEventListener('mouseleave', () => {
    isHovered = false;
    scheduleAutoplay();
  });
  carousel.addEventListener('focusin', () => {
    hasFocus = true;
    scheduleAutoplay();
  });
  carousel.addEventListener('focusout', event => {
    if (!carousel.contains(event.relatedTarget)) {
      hasFocus = false;
      scheduleAutoplay();
    }
  });
  document.addEventListener('visibilitychange', scheduleAutoplay);

  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', event => {
      if (event.matches && !reducedMotionOverride) autoplayEnabled = false;
      updateControls();
      scheduleAutoplay();
    });
  }

  updateControls();
  scheduleAutoplay();
})();
