(() => {
  const header = document.querySelector('header.top');
  const hero = document.querySelector('.hero, .residence-hero, .terrace-hero, .value-hero');
  if (!header || !hero) return;

  function measureHeader() {
    const height = header.getBoundingClientRect().height + 'px';
    hero.style.setProperty('--hero-header-height', height);
    if (hero.classList.contains('residence-hero')) {
      hero.parentElement.style.setProperty('--residence-header-height', height);
    }
  }

  measureHeader();
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(measureHeader);
    observer.observe(header);
  } else {
    window.addEventListener('resize', measureHeader);
    document.fonts?.ready.then(measureHeader);
  }
  const toggle = header.querySelector('.mobile-menu-toggle');
  const nav = header.querySelector('#home-navigation');
  if (!toggle || !nav) return;

  function setMenu(open, restoreFocus = false) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.toggleAttribute('data-open', open);
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', event => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open && event.detail === 0) nav.querySelector('a')?.focus();
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (!nav.hasAttribute('data-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === 'Tab' && !event.shiftKey && event.target === toggle) {
      event.preventDefault();
      nav.querySelector('a')?.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target) && nav.hasAttribute('data-open')) setMenu(false);
  });
  window.matchMedia('(max-width:600px)').addEventListener('change', () => setMenu(false));

})();
