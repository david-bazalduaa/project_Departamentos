/* =============================================================
   ONALMA — Main JavaScript
   Handles: SPA navigation, scroll effects, animations, form
   ============================================================= */

'use strict';

/* ---- State ---- */
const state = {
  currentPage: 'home',
  isMenuOpen: false,
};

/* ---- DOM References ---- */
const nav         = document.getElementById('site-nav');
const hamburger   = document.getElementById('nav-hamburger');
const mobileMenu  = document.getElementById('mobile-menu');
const mobileClose = document.getElementById('mobile-close');
const heroBg      = document.getElementById('hero-bg');

/* ============================================================
   PAGE NAVIGATION (Single Page Application)
   ============================================================ */

/**
 * Navigate to a given page by toggling the active class.
 * @param {string} pageId - The target page key (e.g. 'home', 'residencias')
 */
function navigateTo(pageId) {
  if (!pageId) return;

  // Hide all pages
  document.querySelectorAll('.page').forEach((p) => {
    p.classList.remove('active');
  });

  // Show the target page
  const targetPage = document.getElementById(`page-${pageId}`);
  if (!targetPage) return;

  targetPage.classList.add('active');

  // Update state
  state.currentPage = pageId;

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'instant' });

  // Update nav link active states
  updateNavActiveState(pageId);

  // Update nav transparency (hero pages get transparent nav)
  updateNavStyle();

  // Trigger scroll-reveal on new page
  setTimeout(() => {
    observeRevealElements();
    triggerVisibleReveal();
  }, 50);

  // Close mobile menu if open
  if (state.isMenuOpen) closeMobileMenu();

  // Update browser URL for bookmarking
  const pageSlug = pageId === 'home' ? '/' : `/${pageId}`;
  history.pushState({ page: pageId }, '', pageSlug);

  // Animate hero background if returning home
  if (pageId === 'home' && heroBg) {
    heroBg.classList.remove('loaded');
    setTimeout(() => heroBg.classList.add('loaded'), 100);
  }
}

/** Update active state on nav links */
function updateNavActiveState(pageId) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.remove('active');
    if (link.dataset.page === pageId) link.classList.add('active');
  });

  // Logo active state
  const logo = document.getElementById('nav-logo');
  if (logo) {
    logo.style.opacity = pageId === 'home' ? '1' : '0.7';
  }
}

/* ============================================================
   NAV SCROLL BEHAVIOR
   ============================================================ */

/**
 * Check if the current page starts with a full-bleed hero
 * (meaning nav should start transparent).
 */
function pageHasHero() {
  return ['home', 'ubicacion', 'arquitectura', 'paisaje', 'residencias', 'amenidades', 'contacto'].includes(state.currentPage);
}

/** Apply/remove nav-scrolled class based on scroll position */
function updateNavStyle() {
  const scrollY = window.scrollY;
  if (scrollY > 60) {
    nav.classList.add('nav-scrolled');
  } else {
    nav.classList.remove('nav-scrolled');
  }
}

window.addEventListener('scroll', updateNavStyle, { passive: true });
updateNavStyle();

/* ============================================================
   MOBILE MENU
   ============================================================ */

function openMobileMenu() {
  state.isMenuOpen = true;
  mobileMenu.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  state.isMenuOpen = false;
  mobileMenu.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  if (state.isMenuOpen) closeMobileMenu();
  else openMobileMenu();
});

mobileClose.addEventListener('click', closeMobileMenu);

/* Trap focus in mobile menu & close on Escape */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.isMenuOpen) closeMobileMenu();
});

/* ============================================================
   UNIVERSAL CLICK DELEGATION
   Handles all data-page="..." links anywhere in the document
   ============================================================ */

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-page]');
  if (target) {
    e.preventDefault();
    const page = target.dataset.page;
    navigateTo(page);
  }
});

/* Also handle Enter/Space for keyboard-navigable elements */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const target = e.target.closest('[data-page]');
    if (target && target.tagName !== 'A' && target.tagName !== 'BUTTON') {
      e.preventDefault();
      navigateTo(target.dataset.page);
    }
  }
});

/* ============================================================
   SCROLL REVEAL ANIMATIONS
   ============================================================ */

let revealObserver = null;

/** Initialise or reinitialise the IntersectionObserver */
function observeRevealElements() {
  if (revealObserver) revealObserver.disconnect();

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  const revealEls = document.querySelectorAll(
    '#page-' + state.currentPage + ' .reveal, ' +
    '#page-' + state.currentPage + ' .reveal-left, ' +
    '#page-' + state.currentPage + ' .reveal-right'
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

/** Immediately mark elements already in viewport as visible */
function triggerVisibleReveal() {
  const revealEls = document.querySelectorAll(
    '#page-' + state.currentPage + ' .reveal, ' +
    '#page-' + state.currentPage + ' .reveal-left, ' +
    '#page-' + state.currentPage + ' .reveal-right'
  );

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('visible');
    }
  });
}

/* ============================================================
   HERO ANIMATION ON LOAD
   ============================================================ */

window.addEventListener('load', () => {
  if (heroBg) {
    heroBg.classList.add('loaded');
  }
  // Initial reveal pass
  observeRevealElements();
  triggerVisibleReveal();
});

/* ============================================================
   CONTACT FORM
   ============================================================ */

const contactForm    = document.getElementById('contact-form');
const formSuccess    = document.getElementById('form-success');
const contactSubmit  = document.getElementById('contact-submit');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const name  = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();

    if (!name) {
      document.getElementById('contact-name').focus();
      return;
    }

    if (!email || !isValidEmail(email)) {
      document.getElementById('contact-email').focus();
      return;
    }

    // Simulate form submission (replace with real endpoint)
    contactSubmit.disabled = true;
    contactSubmit.textContent = 'Enviando…';

    setTimeout(() => {
      contactForm.style.display = 'none';
      if (formSuccess) {
        formSuccess.classList.add('show');
        formSuccess.focus();
      }
    }, 1200);
  });
}

/** Basic email validation */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ============================================================
   BROWSER BACK/FORWARD NAVIGATION
   ============================================================ */

window.addEventListener('popstate', (e) => {
  const page = e.state?.page || 'home';
  navigateTo(page);
});

/* ============================================================
   SMOOTH SCROLL FOR IN-PAGE ANCHORS
   ============================================================ */

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href').substring(1);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ============================================================
   PARALLAX ON HERO (subtle scroll effect)
   ============================================================ */

window.addEventListener('scroll', () => {
  const activePage = document.querySelector('.page.active');
  if (!activePage) return;

  const heroBgEl = activePage.querySelector('.hero-bg, .page-hero-bg');
  if (!heroBgEl) return;

  const scrollY = window.scrollY;
  // Apply subtle parallax — move bg at 40% of scroll speed
  heroBgEl.style.transform = `translateY(${scrollY * 0.35}px)`;
}, { passive: true });

/* ============================================================
   STATS COUNTER ANIMATION
   ============================================================ */

/**
 * Animate numeric stat values when they scroll into view.
 * Targets elements with the class .stat-value or .value
 * that have a data-target attribute.
 */
function initCounters() {
  const counters = document.querySelectorAll('.stat-value[data-target], .banner-stat .value[data-target]');

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1600;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/* ============================================================
   INITIALISE
   ============================================================ */

(function init() {
  // Determine initial page from URL
  const path = window.location.pathname.replace(/\//g, '');
  const validPages = ['ubicacion', 'arquitectura', 'paisaje', 'residencias', 'amenidades', 'contacto'];
  const initialPage = validPages.includes(path) ? path : 'home';

  // Navigate to initial page
  navigateTo(initialPage);

  // Init counters
  initCounters();

  // Push initial history state
  history.replaceState({ page: initialPage }, '', window.location.href);
})();
