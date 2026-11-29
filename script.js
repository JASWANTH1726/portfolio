document.body.classList.add('js-enhanced', 'is-loading');

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressText = document.querySelector('[data-progress]');
  const ringFill = document.querySelector('.loader__ring-fill');
  const hello = document.querySelector('.loader__hello');
  const revealElements = document.querySelectorAll('[data-reveal]');
  const yearElement = document.getElementById('year');
  const header = document.querySelector('.topbar');
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-navigation');
  const navLinks = primaryNav ? Array.from(primaryNav.querySelectorAll('a[href^="#"]')) : [];
  const observedSections = navLinks
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter((section) => section !== null);

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  const revealOnScroll = () => {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((element) => observer.observe(element));
  };

  const finishLoading = () => {
    document.body.classList.add('loaded');
    document.body.classList.remove('is-loading');
    revealOnScroll();
  };

  const runLoader = () => {
    if (!progressText || !ringFill || !hello || prefersReducedMotion) {
      finishLoading();
      return;
    }

    const totalLength = 296;
    let current = 0;
    const tick = () => {
      current += Math.random() * 12 + 8;
      const value = Math.min(current, 100);
      const offset = totalLength - (value / 100) * totalLength;
      ringFill.style.strokeDashoffset = String(offset);
      progressText.textContent = `${Math.round(value).toString().padStart(2, '0')}%`;

      if (value >= 100) {
        hello.classList.add('is-visible');
        window.setTimeout(finishLoading, 600);
        return;
      }

      window.setTimeout(tick, 120);
    };

    window.setTimeout(tick, 180);
  };

  const setMenuOpen = (isOpen) => {
    if (!nav || !navToggle) {
      return;
    }

    nav.classList.toggle('nav--open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  };

  if (nav && navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    primaryNav.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) {
        const wasOpen = navToggle.getAttribute('aria-expanded') === 'true';
        setMenuOpen(false);
        if (wasOpen) {
          window.setTimeout(() => navToggle.focus(), 0);
        }
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        navToggle.getAttribute('aria-expanded') === 'true' &&
        header &&
        event.target instanceof Node &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.matchMedia('(min-width: 761px)').addEventListener('change', (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    });
  }

  const updateActiveLink = () => {
    const marker = window.scrollY + (header ? header.offsetHeight : 0) + 32;
    let activeId = observedSections.length ? observedSections[0].id : '';

    observedSections.forEach((section) => {
      if (section.offsetTop <= marker) {
        activeId = section.id;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      activeId = observedSections.length ? observedSections[observedSections.length - 1].id : activeId;
    }

    navLinks.forEach((link) => {
      if (link.hash === `#${activeId}`) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if (observedSections.length) {
    window.addEventListener('scroll', updateActiveLink, { passive: true });
    window.addEventListener('resize', updateActiveLink);
    updateActiveLink();
  }

  runLoader();
});
