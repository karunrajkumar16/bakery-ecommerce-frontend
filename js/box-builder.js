/* ==========================================================================
   Chocoladelight — Interactive Create Your Own Box Builder
   Uses real @chocoladelight product photos & flavors from brand-data.json
   - Box size selection (6 / 9 / 12)
   - Category filtering
   - Per-product flavour selection + live +/- controls
   - Live open-box slot preview, fill progress bar & running ₹ total
   - Optional personalised message card (free note with live preview)
   - Review & Add-to-Bag modal wired directly to the navbar Cart Drawer
   ========================================================================== */

(() => {
  const PRODUCTS = [
    {
      id: 'nutty-bar',
      name: 'Dry-Fruit Crunch Bar',
      category: 'bars',
      price: 160,
      desc: 'Roasted nuts, cranberries & coconut over rich chocolate.',
      image: 'assets/images/products/nutty-bars-flatlay.png',
      flavors: ['Milk & Nuts', 'Dark Almond', 'Pistachio Crunch']
    },
    {
      id: 'pistachio-bark',
      name: 'Dark Pistachio Bark',
      category: 'bars',
      price: 140,
      desc: 'Crisp dark chocolate slab loaded with green pistachios.',
      image: 'assets/images/products/pistachio-bark.png',
      flavors: ['70% Dark', 'Classic Dark']
    },
    {
      id: 'marbled-bark',
      name: 'Marbled Berry Bark',
      category: 'bars',
      price: 150,
      desc: 'Swirled white & dark chocolate with cranberries.',
      image: 'assets/images/products/marbled-bark.png',
      flavors: ['White & Dark Swirl', 'Cranberry Almond']
    },
    {
      id: 'berry-truffle',
      name: 'Berry Cream Truffle',
      category: 'truffles',
      price: 95,
      desc: 'Dark chocolate shell with whipped strawberry mousse.',
      image: 'assets/images/products/berry-cream-truffle.png',
      flavors: ['Strawberry', 'Raspberry']
    },
    {
      id: 'mendiant',
      name: 'Royal Nut Mendiant',
      category: 'truffles',
      price: 85,
      desc: 'Almond, cashew & pistachio over silky dark disc.',
      image: 'assets/images/products/mendiants-ribbon.png',
      flavors: ['Dark', 'Milk']
    },
    {
      id: 'drizzle-truffle',
      name: 'Pastel Drizzle Truffle',
      category: 'truffles',
      price: 90,
      desc: 'Melt-in-mouth ganache topped with white drizzle.',
      image: 'assets/images/products/drizzle-truffles.png',
      flavors: ['Pista', 'Rasmalai', 'Butterscotch']
    },
    {
      id: 'choco-oreo',
      name: 'Dipped Oreo Bite',
      category: 'truffles',
      price: 80,
      desc: 'Crunchy cookie dipped in smooth chocolate & drizzle.',
      image: 'assets/images/products/chocolate-oreos.png',
      flavors: ['Milk & White', 'Dark & White']
    },
    {
      id: 'pink-heart',
      name: 'Layered Pink Heart',
      category: 'hearts',
      price: 95,
      desc: 'Pastel strawberry & dark chocolate with heart sprinkles.',
      image: 'assets/images/products/pink-dark-hearts.png',
      flavors: ['Strawberry Dark', 'White Rose']
    },
    {
      id: 'geo-heart',
      name: 'Pearl Geo Heart',
      category: 'hearts',
      price: 110,
      desc: 'Faceted pastel-pink shell dusted with sugar pearls.',
      image: 'assets/images/products/pink-geo-hearts.png',
      flavors: ['Strawberry', 'White Chocolate']
    },
    {
      id: 'modak',
      name: 'Chocolate Modak',
      category: 'festive',
      price: 85,
      desc: 'Sculpted dark chocolate modak — festive favorite.',
      image: 'assets/images/products/chocolate-modaks.png',
      flavors: ['Dark Classic', 'Orange', 'Mango']
    },
    {
      id: 'rose-square',
      name: 'Rose & Pista Square',
      category: 'festive',
      price: 100,
      desc: 'Velvety white chocolate topped with real rose petals.',
      image: 'assets/images/products/rose-pistachio-squares.png',
      flavors: ['Rose Pista', 'Rasmalai']
    }
  ];

  // DOM refs
  const gridEl = document.getElementById('cd-prod-grid');
  const slotsEl = document.getElementById('cd-gift-box-grid');
  const progressBar = document.getElementById('cd-progress-bar');
  const countText = document.getElementById('cd-box-count-text');
  const statusText = document.getElementById('cd-box-status-text');
  const totalEl = document.getElementById('cd-box-total');
  const hintEl = document.getElementById('cd-box-hint');
  const clearBtn = document.getElementById('cd-box-clear');
  const reviewBtn = document.getElementById('cd-review-btn');
  const sizeButtons = document.querySelectorAll('.cd-size-pill');
  const filterButtons = document.querySelectorAll('.cd-filter-btn');

  // Note refs
  const noteToggle = document.getElementById('cd-note-toggle');
  const noteBody = document.getElementById('cd-note-body');
  const noteInput = document.getElementById('cd-note-input');
  const noteCount = document.getElementById('cd-note-count');

  // Modal refs
  const modalWrap = document.getElementById('cd-review-modal');
  const modalClose = document.getElementById('cd-review-close');
  const reviewList = document.getElementById('cd-review-list');
  const reviewNoteWrap = document.getElementById('cd-review-note-wrap');
  const reviewNoteText = document.getElementById('cd-review-note-text');
  const reviewTotal = document.getElementById('cd-review-total');
  const reviewSizeLabel = document.getElementById('cd-review-size-label');
  const confirmAddBtn = document.getElementById('cd-confirm-add');

  // Cart drawer refs (existing navbar drawer)
  const bagCountBadge = document.getElementById('bag-count');
  const cartToggle = document.getElementById('cart-toggle');
  const cartEmpty = document.querySelector('.cd-cart-empty');
  const cartItemsEl = document.getElementById('cd-cart-items');
  const cartSubtotalWrap = document.getElementById('cd-cart-subtotal-wrap');
  const cartSubtotalEl = document.getElementById('cd-cart-subtotal');

  // Mobile floating summary bar
  const mobileBar = document.getElementById('cd-mobile-box-bar');
  const mobileCount = document.getElementById('cd-mobile-bar-count');
  const mobileTotal = document.getElementById('cd-mobile-bar-total');
  const mobileBtn = document.getElementById('cd-mobile-bar-btn');

  // Toast
  const toastEl = document.getElementById('cd-toast');

  if (!gridEl || !slotsEl) return;

  // State
  let boxSize = 9;
  let activeCategory = 'all';
  let selections = []; // Array of { uid, productId, flavor }
  let selectedFlavors = {}; // Remember chosen flavor per product
  let cartBoxes = [];
  let toastTimer = null;

  PRODUCTS.forEach((p) => {
    selectedFlavors[p.id] = p.flavors[0];
  });

  const formatINR = (n) => `₹${n.toLocaleString('en-IN')}`;
  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);

  const getProductQty = (id) => selections.filter((s) => s.productId === id).length;
  const getTotalPrice = () =>
    selections.reduce((sum, s) => sum + (getProduct(s.productId)?.price || 0), 0);

  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  };

  /* ------------------------------------------------------------------------
     Render Chocolate Product Grid
     ------------------------------------------------------------------------ */
  const renderProducts = () => {
    const isFull = selections.length >= boxSize;
    const filtered =
      activeCategory === 'all'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeCategory);

    gridEl.innerHTML = filtered
      .map((p) => {
        const qty = getProductQty(p.id);
        const flavorOpts = p.flavors
          .map(
            (fl) =>
              `<option value="${fl}" ${selectedFlavors[p.id] === fl ? 'selected' : ''}>${fl}</option>`
          )
          .join('');

        return `
          <article class="cd-prod-card ${qty > 0 ? 'has-qty' : ''}" data-id="${p.id}">
            <div class="cd-prod-card__media">
              <img
                src="${p.image}"
                alt="${p.name}"
                class="cd-prod-card__img"
                width="372"
                height="350"
                loading="lazy"
              />
              ${qty > 0 ? `<span class="cd-prod-card__qty-badge" aria-label="${qty} in box">${qty}</span>` : ''}
            </div>
            <div class="cd-prod-card__body">
              <div class="cd-prod-card__top">
                <h3 class="cd-prod-card__name">${p.name}</h3>
                <span class="cd-prod-card__price">${formatINR(p.price)}</span>
              </div>
              <p class="cd-prod-card__desc">${p.desc}</p>
              <label class="sr-only" for="flavor-${p.id}">Choose flavour for ${p.name}</label>
              <select class="cd-flavor-select" id="flavor-${p.id}" data-flavor-for="${p.id}">
                ${flavorOpts}
              </select>
              <div class="cd-prod-card__actions">
                ${
                  qty === 0
                    ? `<button type="button" class="cd-add-btn" data-add="${p.id}" ${isFull ? 'disabled' : ''}>
                         ${isFull ? 'Box Full' : '+ Add to Box'}
                       </button>`
                    : `<div class="cd-stepper">
                         <button type="button" class="cd-stepper__btn" data-dec="${p.id}" aria-label="Remove one ${p.name}">&minus;</button>
                         <span class="cd-stepper__val">${qty}</span>
                         <button type="button" class="cd-stepper__btn" data-add="${p.id}" ${isFull ? 'disabled' : ''} aria-label="Add one more ${p.name}">+</button>
                       </div>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  };

  /* ------------------------------------------------------------------------
     Render Live Confectionery Box Slot Grid & Summary
     ------------------------------------------------------------------------ */
  const renderBox = () => {
    const count = selections.length;
    const pct = Math.min(100, (count / boxSize) * 100);
    const total = getTotalPrice();
    const remaining = Math.max(0, boxSize - count);

    slotsEl.innerHTML = Array.from({ length: boxSize })
      .map((_, i) => {
        const item = selections[i];
        if (!item) {
          return `<div class="cd-slot" aria-label="Empty slot ${i + 1}"><span class="cd-slot__num">${i + 1}</span></div>`;
        }
        const p = getProduct(item.productId);
        return `
          <div class="cd-slot is-filled" title="${p.name} (${item.flavor})">
            <img src="${p.image}" alt="${p.name}" class="cd-slot__img" />
            <button type="button" class="cd-slot__remove" data-remove-uid="${item.uid}" aria-label="Remove ${p.name}">&times;</button>
          </div>
        `;
      })
      .join('');

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (countText) countText.textContent = `${count} / ${boxSize} picked`;
    if (statusText) {
      statusText.textContent =
        remaining === 0
          ? 'Box full & ready!'
          : `${remaining} spot${remaining === 1 ? '' : 's'} left`;
    }
    if (totalEl) totalEl.textContent = formatINR(total);
    if (clearBtn) clearBtn.disabled = count === 0;
    if (reviewBtn) reviewBtn.disabled = count === 0;
    if (hintEl) {
      hintEl.textContent =
        count === 0
          ? 'Pick at least 1 treat to build your box.'
          : remaining === 0
            ? 'Free pastel ribbon wrap included!'
            : `You can review now or add ${remaining} more.`;
    }

    // Mobile sticky summary bar
    if (mobileBar) {
      mobileBar.classList.toggle('is-visible', count > 0);
    }
    if (mobileCount) mobileCount.textContent = `${count}/${boxSize} in your box`;
    if (mobileTotal) mobileTotal.textContent = formatINR(total);
  };

  const renderAll = () => {
    renderProducts();
    renderBox();
  };

  /* ------------------------------------------------------------------------
     Mutate Box Selections
     ------------------------------------------------------------------------ */
  const addItem = (productId) => {
    if (selections.length >= boxSize) {
      showToast(`Your box of ${boxSize} is full! Pick a larger size or remove one.`);
      return;
    }
    selections.push({
      uid: `${productId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId,
      flavor: selectedFlavors[productId] || getProduct(productId).flavors[0]
    });
    renderAll();
  };

  const decProduct = (productId) => {
    for (let i = selections.length - 1; i >= 0; i -= 1) {
      if (selections[i].productId === productId) {
        selections.splice(i, 1);
        renderAll();
        return;
      }
    }
  };

  const removeUid = (uid) => {
    selections = selections.filter((s) => s.uid !== uid);
    renderAll();
  };

  /* ------------------------------------------------------------------------
     Event Delegation
     ------------------------------------------------------------------------ */
  gridEl.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    const decBtn = e.target.closest('[data-dec]');
    if (addBtn) addItem(addBtn.dataset.add);
    if (decBtn) decProduct(decBtn.dataset.dec);
  });

  gridEl.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-flavor-for]');
    if (sel) {
      selectedFlavors[sel.dataset.flavorFor] = sel.value;
    }
  });

  slotsEl.addEventListener('click', (e) => {
    const rmBtn = e.target.closest('[data-remove-uid]');
    if (rmBtn) removeUid(rmBtn.dataset.removeUid);
  });

  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextSize = parseInt(btn.dataset.size, 10);
      if (nextSize === boxSize) return;
      boxSize = nextSize;
      sizeButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (selections.length > boxSize) {
        selections = selections.slice(0, boxSize);
        showToast(`Trimmed box to ${boxSize} chocolates.`);
      }
      renderAll();
    });
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderProducts();
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      selections = [];
      renderAll();
    });
  }

  /* Optional Personalised Message Card */
  if (noteToggle && noteBody) {
    noteToggle.addEventListener('click', () => {
      const expanded = noteToggle.getAttribute('aria-expanded') === 'true';
      noteToggle.setAttribute('aria-expanded', String(!expanded));
      noteBody.hidden = expanded;
      if (!expanded && noteInput) setTimeout(() => noteInput.focus(), 60);
    });
  }

  if (noteInput && noteCount) {
    noteInput.addEventListener('input', () => {
      noteCount.textContent = `${noteInput.value.length}/120`;
    });
  }

  /* Review & Add-to-Bag Modal */
  const groupSelections = () => {
    const map = new Map();
    selections.forEach((s) => {
      const key = `${s.productId}::${s.flavor}`;
      if (!map.has(key)) {
        map.set(key, { productId: s.productId, flavor: s.flavor, qty: 0 });
      }
      map.get(key).qty += 1;
    });
    return Array.from(map.values());
  };

  const openReview = () => {
    if (!modalWrap || selections.length === 0) return;
    const grouped = groupSelections();
    const total = getTotalPrice();
    const note = noteInput ? noteInput.value.trim() : '';

    if (reviewSizeLabel) {
      reviewSizeLabel.textContent = `Custom Box of ${boxSize} (${selections.length} selected)`;
    }
    if (reviewList) {
      reviewList.innerHTML = grouped
        .map((g) => {
          const p = getProduct(g.productId);
          return `
            <li class="cd-review-item">
              <img src="${p.image}" alt="${p.name}" />
              <div>
                <p class="cd-review-item__name">${p.name} &times; ${g.qty}</p>
                <p class="cd-review-item__meta">${g.flavor}</p>
              </div>
              <span class="cd-review-item__price">${formatINR(p.price * g.qty)}</span>
            </li>
          `;
        })
        .join('');
    }
    if (reviewNoteWrap && reviewNoteText) {
      reviewNoteWrap.hidden = !note;
      reviewNoteText.textContent = note;
    }
    if (reviewTotal) reviewTotal.textContent = formatINR(total);

    modalWrap.classList.add('is-open');
    modalWrap.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeReview = () => {
    if (!modalWrap) return;
    modalWrap.classList.remove('is-open');
    modalWrap.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (reviewBtn) reviewBtn.addEventListener('click', openReview);
  if (modalClose) modalClose.addEventListener('click', closeReview);
  if (modalWrap) {
    modalWrap.addEventListener('click', (e) => {
      if (e.target === modalWrap) closeReview();
    });
  }

  /* Render Existing Navbar Cart Drawer */
  const renderCart = () => {
    const boxCount = cartBoxes.length;
    if (bagCountBadge) bagCountBadge.textContent = String(boxCount);
    if (cartToggle) {
      cartToggle.setAttribute(
        'aria-label',
        `Open chocolate bag, ${boxCount} item${boxCount === 1 ? '' : 's'}`
      );
    }

    if (cartEmpty) cartEmpty.hidden = boxCount > 0;
    if (cartItemsEl) cartItemsEl.hidden = boxCount === 0;
    if (cartSubtotalWrap) cartSubtotalWrap.hidden = boxCount === 0;

    if (cartItemsEl && boxCount > 0) {
      cartItemsEl.innerHTML = cartBoxes
        .map((box, idx) => {
          const summary = box.items
            .map((i) => `${i.qty}× ${getProduct(i.productId).name} (${i.flavor})`)
            .join(', ');
          return `
            <div class="cd-cart-box-card">
              <div class="cd-cart-box-card__head">
                <p class="cd-cart-box-card__title">Custom Box of ${box.size}</p>
                <span class="cd-cart-box-card__price">${formatINR(box.total)}</span>
              </div>
              <p class="cd-cart-box-card__items">${summary}</p>
              ${box.note ? `<p class="cd-cart-box-card__note">“${box.note}”</p>` : ''}
              <button type="button" class="cd-cart-box-card__remove" data-rm-box="${idx}">Remove box</button>
            </div>
          `;
        })
        .join('');
    }

    if (cartSubtotalEl) {
      const sub = cartBoxes.reduce((s, b) => s + b.total, 0);
      cartSubtotalEl.textContent = formatINR(sub);
    }
  };

  if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rm-box]');
      if (!btn) return;
      cartBoxes.splice(parseInt(btn.dataset.rmBox, 10), 1);
      renderCart();
    });
  }

  if (confirmAddBtn) {
    confirmAddBtn.addEventListener('click', () => {
      if (selections.length === 0) return;
      cartBoxes.push({
        size: boxSize,
        items: groupSelections(),
        total: getTotalPrice(),
        note: noteInput ? noteInput.value.trim() : ''
      });
      renderCart();
      closeReview();
      showToast(`Added Custom Box of ${boxSize} to your bag!`);

      // Reset builder for next box
      selections = [];
      if (noteInput) {
        noteInput.value = '';
        if (noteCount) noteCount.textContent = '0/120';
      }
      renderAll();

      // Briefly open the real navbar bag drawer so user sees their box inside
      if (cartToggle) setTimeout(() => cartToggle.click(), 220);
    });
  }

  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      const panel = document.getElementById('cd-box-panel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalWrap && modalWrap.classList.contains('is-open')) {
      closeReview();
    }
  });

  renderAll();
  renderCart();
})();
