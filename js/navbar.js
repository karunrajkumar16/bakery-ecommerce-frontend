/* ==========================================================================
   Chocoladelight — Navbar Interactions
   Handles Shop dropdown, Menu drawer, Search overlay, Cart drawer & Escape
   ========================================================================== */

(() => {
  const backdrop = document.getElementById('cd-backdrop');

  // Shop dropdown
  const shopToggle = document.getElementById('shop-toggle');
  const shopDropdown = document.getElementById('shop-dropdown');

  // Drawers & Search panel
  const menuToggle = document.getElementById('menu-toggle');
  const menuDrawer = document.getElementById('cd-drawer');
  const menuClose = document.getElementById('menu-close');

  const drawerProductsToggle = document.getElementById('drawer-products-toggle');
  const drawerProductsList = document.getElementById('drawer-products-list');

  const searchToggle = document.getElementById('search-toggle');
  const searchPanel = document.getElementById('cd-search-panel');
  const searchClose = document.getElementById('search-close');
  const searchForm = document.getElementById('cd-search-form');
  const searchInput = document.getElementById('cd-search-input');
  const searchStatus = document.getElementById('cd-search-status');
  const searchTags = document.querySelectorAll('.cd-tag[data-query]');

  const cartToggle = document.getElementById('cart-toggle');
  const cartDrawer = document.getElementById('cd-cart-drawer');
  const cartClose = document.getElementById('cart-close');

  let activePanel = null;
  let lastTrigger = null;

  const closeShop = () => {
    if (!shopToggle || !shopDropdown) return;
    shopToggle.setAttribute('aria-expanded', 'false');
    shopDropdown.classList.remove('is-open');
  };

  if (shopToggle && shopDropdown) {
    shopToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = shopToggle.getAttribute('aria-expanded') !== 'true';
      shopToggle.setAttribute('aria-expanded', String(willOpen));
      shopDropdown.classList.toggle('is-open', willOpen);
    });

    shopDropdown.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeShop);
    });

    document.addEventListener('click', (e) => {
      if (!shopDropdown.contains(e.target) && !shopToggle.contains(e.target)) {
        closeShop();
      }
    });
  }

  const openPanel = (panel, trigger) => {
    closeShop();
    if (activePanel && activePanel !== panel) {
      activePanel.classList.remove('is-open');
      activePanel.setAttribute('aria-hidden', 'true');
    }
    activePanel = panel;
    lastTrigger = trigger || null;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');

    if (menuToggle) menuToggle.setAttribute('aria-expanded', String(panel === menuDrawer));
    if (searchToggle) searchToggle.setAttribute('aria-expanded', String(panel === searchPanel));
    if (cartToggle) cartToggle.setAttribute('aria-expanded', String(panel === cartDrawer));

    setTimeout(() => {
      const target = panel === searchPanel ? searchInput : panel.querySelector('button, a');
      if (target) target.focus();
    }, 150);
  };

  const closeAll = () => {
    [menuDrawer, searchPanel, cartDrawer].forEach((panel) => {
      if (!panel) return;
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
    });
    backdrop.classList.remove('is-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
    if (cartToggle) cartToggle.setAttribute('aria-expanded', 'false');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    activePanel = null;
    lastTrigger = null;
  };

  if (menuToggle && menuDrawer) menuToggle.addEventListener('click', () => openPanel(menuDrawer, menuToggle));
  if (menuClose) menuClose.addEventListener('click', closeAll);

  if (searchToggle && searchPanel) searchToggle.addEventListener('click', () => openPanel(searchPanel, searchToggle));
  if (searchClose) searchClose.addEventListener('click', closeAll);

  if (cartToggle && cartDrawer) cartToggle.addEventListener('click', () => openPanel(cartDrawer, cartToggle));
  if (cartClose) cartClose.addEventListener('click', closeAll);

  if (cartDrawer) {
    cartDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeAll);
    });
  }

  if (backdrop) backdrop.addEventListener('click', closeAll);

  if (drawerProductsToggle && drawerProductsList) {
    drawerProductsToggle.addEventListener('click', () => {
      const expanded = drawerProductsToggle.getAttribute('aria-expanded') === 'true';
      drawerProductsToggle.setAttribute('aria-expanded', String(!expanded));
      drawerProductsList.hidden = expanded;
    });
  }

  if (menuDrawer) {
    menuDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeAll);
    });
  }

  searchTags.forEach((tag) => {
    tag.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = tag.dataset.query || '';
        searchInput.focus();
      }
    });
  });

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput ? searchInput.value.trim() : '';
      if (searchStatus) {
        searchStatus.textContent = q
          ? `Ready to search "${q}" once product sections are added.`
          : 'Try searching for Kunafa Bar, Modaks, Smash Heart, or Truffles.';
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeShop();
      if (activePanel) closeAll();
    }
  });
})();
