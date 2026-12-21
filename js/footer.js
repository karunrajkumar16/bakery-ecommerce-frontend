/* ==========================================================================
   Chocoladelight — Compact Scroll-Driven Wavy Footer Reveal Controller
   Scrubs the organic multi-peak SVG <clipPath> + matching contour stroke
   as the compact footer enters the viewport — zero empty pink runway!
   ========================================================================== */

(() => {
  const track = document.getElementById('contact');
  const stage = track ? track.querySelector('.cd-footer-stage') : null;
  const clipPathEl = document.getElementById('cd-footer-clip-path');
  const ridgePathEl = document.getElementById('cd-footer-ridge-path');
  const cols = Array.from(document.querySelectorAll('.cd-footer__col'));
  const newsletter = document.querySelector('.cd-footer__newsletter');
  const form = document.getElementById('cd-footer-form');
  const nameInput = document.getElementById('cd-ft-name');
  const emailInput = document.getElementById('cd-ft-email');
  const msgEl = document.getElementById('cd-ft-msg');

  // Interactive newsletter handler
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      if (!email || !email.includes('@')) {
        if (msgEl) msgEl.textContent = 'Please enter a valid email address.';
        if (emailInput) emailInput.focus();
        return;
      }
      if (msgEl) {
        msgEl.textContent = name
          ? `Sweet! Thanks ${name} — you're on the ChocoDelight list.`
          : "Sweet! You're on the ChocoDelight list.";
      }
      form.reset();
    });
  }

  if (!track || !stage || !clipPathEl) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 600;
  if (prefersReduced) return;

  let ticking = false;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const buildWave = (p) => {
    const e = easeOutCubic(p);
    // Rises from bottom of the compact content box (0.95) smoothly past top (-0.22)
    const base = 0.95 - e * 1.17;
    const drift = Math.sin(p * Math.PI) * 0.04;
    const amp = 0.08 + Math.sin(p * Math.PI) * 0.11;

    const p0 = base - 0.015 * amp;
    const p1 = base - amp * 0.95;
    const p2 = base + amp * 0.42;
    const p3 = base - amp * 1.38;
    const p4 = base + amp * 0.56;
    const p5 = base - amp * 0.78;
    const p6 = base + amp * 0.34;
    const p7 = base - amp * 0.48;

    const f = (n) => n.toFixed(4);
    const dx = (x) => f(x + drift);

    const clipD = [
      `M 0 ${f(p0)}`,
      `C ${dx(0.05)} ${f(p1)}, ${dx(0.11)} ${f(p1)}, ${dx(0.16)} ${f(p2)}`,
      `C ${dx(0.22)} ${f(p2 + 0.03)}, ${dx(0.28)} ${f(p3)}, ${dx(0.36)} ${f(p3)}`,
      `C ${dx(0.45)} ${f(p3)}, ${dx(0.49)} ${f(p4)}, ${dx(0.57)} ${f(p4)}`,
      `C ${dx(0.65)} ${f(p4)}, ${dx(0.71)} ${f(p5)}, ${dx(0.79)} ${f(p5)}`,
      `C ${dx(0.86)} ${f(p5)}, ${dx(0.90)} ${f(p6)}, ${dx(0.95)} ${f(p6)}`,
      `C ${dx(0.98)} ${f(p6)}, 1 ${f(p7)}, 1 ${f(p7)}`,
      `L 1 1.25 L 0 1.25 Z`
    ].join(' ');

    const rx = (x) => ((x + drift) * 1440).toFixed(1);
    const ry = (y) => (y * 900).toFixed(1);
    const ridgeD = [
      `M -20 ${ry(p0)}`,
      `C ${rx(0.05)} ${ry(p1)}, ${rx(0.11)} ${ry(p1)}, ${rx(0.16)} ${ry(p2)}`,
      `C ${rx(0.22)} ${ry(p2 + 0.03)}, ${rx(0.28)} ${ry(p3)}, ${rx(0.36)} ${ry(p3)}`,
      `C ${rx(0.45)} ${ry(p3)}, ${rx(0.49)} ${ry(p4)}, ${rx(0.57)} ${ry(p4)}`,
      `C ${rx(0.65)} ${ry(p4)}, ${rx(0.71)} ${ry(p5)}, ${rx(0.79)} ${ry(p5)}`,
      `C ${rx(0.86)} ${ry(p5)}, ${rx(0.90)} ${ry(p6)}, ${rx(0.95)} ${ry(p6)}`,
      `C ${rx(0.98)} ${ry(p6)}, 1460 ${ry(p7)}, 1460 ${ry(p7)}`
    ].join(' ');

    return { clipD, ridgeD, e };
  };

  const update = () => {
    if (isMobile()) {
      ticking = false;
      return;
    }

    const vh = window.innerHeight || 800;
    const rect = stage.getBoundingClientRect();
    // Smoothly scrubs 0 -> 1 as the compact footer enters from bottom to resting position
    const travel = Math.max(120, rect.height * 0.92);
    const progress = clamp01((vh - rect.top) / travel);

    const { clipD, ridgeD, e } = buildWave(progress);
    clipPathEl.setAttribute('d', clipD);
    if (ridgePathEl) {
      ridgePathEl.setAttribute('d', ridgeD);
    }

    // Gentle staggered upward micro-lift matching reveal progression
    cols.forEach((col, i) => {
      const colP = clamp01((e - i * 0.08) / 0.72);
      col.style.setProperty('--col-y', `${((1 - colP) * 20).toFixed(1)}px`);
    });
    if (newsletter) {
      const nlP = clamp01((e - 0.12) / 0.78);
      newsletter.style.setProperty('--nl-y', `${((1 - nlP) * 24).toFixed(1)}px`);
    }

    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();
