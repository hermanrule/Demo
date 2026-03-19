'use strict';

/* ============================================================
   LUMIÈRE STUDIO OSLO — main.js
   GSAP + Lenis premium animations
   ============================================================ */

/* ------------------------------------------------------------
   0. GSAP setup (no smooth scroll — native browser scroll)
   ------------------------------------------------------------ */
gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------
   1. Header: transparent → dark glass on scroll
   ------------------------------------------------------------ */
const header           = document.getElementById('site-header');
const SCROLL_THRESHOLD = 60;

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD);
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/* ------------------------------------------------------------
   2. Mobile menu — open / close with keyboard & focus support
   ------------------------------------------------------------ */
const hamburger    = document.querySelector('.hamburger');
const overlay      = document.getElementById('mobile-overlay');
const overlayClose = document.querySelector('.mobile-overlay__close');
const mobileLinks  = document.querySelectorAll('.mobile-nav-link, .mobile-book');

function openMenu() {
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  hamburger.classList.add('is-open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
  overlayClose.focus();
}

function closeMenu() {
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  hamburger.classList.remove('is-open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

hamburger.addEventListener('click', () => {
  overlay.classList.contains('is-open') ? closeMenu() : openMenu();
});

overlayClose.addEventListener('click', closeMenu);
mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
    closeMenu();
    hamburger.focus();
  }
});

/* ------------------------------------------------------------
   3. Scrollspy — highlight active nav link
   ------------------------------------------------------------ */
const navLinks    = document.querySelectorAll('.nav-link[data-section]');
const allSections = Array.from(document.querySelectorAll('section[id]'));

const scrollspyObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('is-active', link.dataset.section === id);
      });
    }
  });
}, { rootMargin: '-35% 0px -60% 0px', threshold: 0 });

allSections.forEach(section => scrollspyObserver.observe(section));

/* ------------------------------------------------------------
   4. Hero entry animations — staggered on load
   ------------------------------------------------------------ */
const heroEls = [
  document.querySelector('#hero .label'),
  document.querySelector('.hero-headline'),
  document.querySelector('.hero-sub'),
  document.querySelector('.hero-ctas'),
  document.querySelector('.hero-social-proof'),
].filter(Boolean);

if (heroEls.length) {
  gsap.from(heroEls, {
    opacity:  0,
    y:        50,
    duration: 1.3,
    ease:     'power4.out',
    stagger:  0.18,
    delay:    0.2,
    onComplete() {
      heroEls.forEach(el => {
        el.classList.add('is-visible');
        gsap.set(el, { clearProps: 'all' });
      });
    },
  });
}

/* ------------------------------------------------------------
   5. Hero image parallax — photo drifts slower than scroll
   ------------------------------------------------------------ */
const heroImage = document.querySelector('.hero-image');
if (heroImage) {
  gsap.to(heroImage, {
    yPercent: 22,
    ease:     'none',
    scrollTrigger: {
      trigger: '#hero',
      start:   'top top',
      end:     'bottom top',
      scrub:   true,
    },
  });
}

/* ------------------------------------------------------------
   6. Stagger delays for grid children (CSS transition helpers)
   ------------------------------------------------------------ */
function applyStaggerDelays(parentSelector, childSelector) {
  document.querySelectorAll(parentSelector).forEach(parent => {
    parent.querySelectorAll(childSelector).forEach((child, i) => {
      if (!child.dataset.delay) {
        child.style.transitionDelay = `${i * 0.1}s`;
      }
    });
  });
}

applyStaggerDelays('.services-grid',    '.fade-up');
applyStaggerDelays('.why-us__grid',     '.fade-up');
applyStaggerDelays('.gallery-grid',     '.gallery-tile');
applyStaggerDelays('.testimonials-row', '.fade-up');
applyStaggerDelays('.pricing-grid',     '.fade-up');
applyStaggerDelays('.footer-grid',      '.footer-brand, .footer-nav, .footer-contact');

/* ------------------------------------------------------------
   7. Fade-up on scroll — ScrollTrigger replaces IntersectionObserver
   ------------------------------------------------------------ */
document.querySelectorAll('.gallery-tile').forEach(el => {
  el.classList.add('fade-up');
});

document.querySelectorAll('.fade-up').forEach(el => {
  if (el.closest('#hero')) return;

  ScrollTrigger.create({
    trigger: el,
    start:   'top 90%',
    once:    true,
    onEnter: () => el.classList.add('is-visible'),
  });
});

/* ------------------------------------------------------------
   8. Section heading wipe-in — triggered via ScrollTrigger
      CSS clip-path handles the actual animation (see style.css)
   ------------------------------------------------------------ */
document.querySelectorAll('.section-header').forEach(sh => {
  // The section-header itself is .fade-up and gets is-visible above.
  // h2 inside responds to .section-header.is-visible via CSS clip-path.
  // No extra JS needed — clip-path transition fires on is-visible.
});

/* ------------------------------------------------------------
   9. Count-up animation — GSAP ScrollTrigger
   ------------------------------------------------------------ */
function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

function animateCountUp(el) {
  const target   = parseInt(el.dataset.target, 10);
  const suffix   = el.dataset.suffix || '';
  const duration = 1800;
  const start    = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.round(easeOutQuart(progress) * target);
    el.textContent = value + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

document.querySelectorAll('.why-us__number[data-target]').forEach(el => {
  ScrollTrigger.create({
    trigger: el,
    start:   'top 85%',
    once:    true,
    onEnter: () => animateCountUp(el),
  });
});

/* ------------------------------------------------------------
   10. Gallery tiles — background-image tiles, CSS handles hover
   ------------------------------------------------------------ */
// Gallery tiles use background-image (no img element), so hover
// scale is handled purely via CSS transition on the tile.

/* ------------------------------------------------------------
   11. Testimonials scroll-dot sync (mobile horizontal scroll)
   ------------------------------------------------------------ */
const testimonialsRow  = document.querySelector('.testimonials-row');
const testimonialsDots = document.querySelectorAll('.testimonials-dot');

if (testimonialsRow && testimonialsDots.length) {

  testimonialsRow.addEventListener('scroll', () => {
    const cards      = testimonialsRow.querySelectorAll('.testimonial-card');
    const scrollLeft = testimonialsRow.scrollLeft;
    let closestIndex = 0;
    let closestDist  = Infinity;

    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft - scrollLeft);
      if (dist < closestDist) { closestDist = dist; closestIndex = i; }
    });

    testimonialsDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === closestIndex);
    });
  }, { passive: true });

  testimonialsDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const cards = testimonialsRow.querySelectorAll('.testimonial-card');
      if (cards[i]) {
        testimonialsRow.scrollTo({ left: cards[i].offsetLeft, behavior: 'smooth' });
      }
    });
  });
}
