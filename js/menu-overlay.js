/* ==========================================================================
   Chocoladelight — Floating MENU Button & Full-Screen Menu Overlay Controller
   - Opens smoothly on floating MENU click (or navbar drawer "Menu Card" link)
   - Closes via X button, backdrop click, or Escape key
   - Syncs body class so floating button never overlaps mobile box bar
   ========================================================================== */

(() => {
  const fab = document.getElementById('cd-fab-menu');
  const overlay = document.getElementById('cd-menu-overlay');
  const closeBtn = document.getElementById('cd-menu-close');
  const buildBoxLink = document.getElementById('cd-menu-build-box');
  const cards = Array.from(document.querySelectorAll('.cd-menu-card'));
  const menuCardLinks = document.querySelectorAll('a[href="#menu-card"]');
  const mobileBar = document.getElementById('cd-mobile-box-bar');

  if (!overlay) return;

  let lastFocus = null;

  // Stagger card reveal delays cleanly
  cards.forEach((card, i) => {
    card.style.setProperty('--m-delay', `${70 + i * 50}ms`);
  });

  const openMenu = (e) => {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    overlay.scrollTop = 0;
    document.body.classList.add('is-menu-open');
    if (fab) fab.setAttribute('aria-expanded', 'true');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 180);
  };

  const closeMenu = () => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-menu-open');
    if (fab) fab.setAttribute('aria-expanded', 'false');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
    lastFocus = null;
  };

  if (fab) fab.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeMenu();
  });

  if (buildBoxLink) {
    buildBoxLink.addEventListener('click', () => closeMenu());
  }

  menuCardLinks.forEach((link) => {
    link.addEventListener('click', (e) => openMenu(e));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeMenu();
    }
  });

  // Watch mobile box summary bar so floating MENU button lifts cleanly above it
  if (mobileBar && 'MutationObserver' in window) {
    const syncOffset = () => {
      document.body.classList.toggle(
        'has-mobile-box-bar',
        mobileBar.classList.contains('is-visible')
      );
    };
    const mo = new MutationObserver(syncOffset);
    mo.observe(mobileBar, { attributes: true, attributeFilter: ['class'] });
    syncOffset();
  }
})();
