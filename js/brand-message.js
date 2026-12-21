/* ==========================================================================
   Chocoladelight — Scroll-Driven Curtain Wipe Controller
   - Hero sits on top (higher z-index, 100dvh) and smoothly translates upward
     from translateY(0%) -> translateY(-100%) as you scroll through the stage
   - Brand Message stays completely stationary underneath (lower z-index)
   - Once progress hits 1, sticky pin releases naturally and remaining
     sections scroll normally with zero gaps or jumps
   - Progressively reveals quote lines & drifts blobs/illustrations gently
   ========================================================================== */

(() => {
  const stage = document.getElementById('cd-curtain-stage');
  const hero = document.querySelector('.cd-curtain-pin > .cd-hero');
  const message = document.getElementById('brand-message');
  if (!stage || !hero || !message) return;

  const lines = Array.from(message.querySelectorAll('.cd-message__line'));
  const sub = message.querySelector('.cd-message__sub');
  const blobLeft = message.querySelector('.cd-msg-blob--left');
  const blobRight = message.querySelector('.cd-msg-blob--right');
  const floaters = Array.from(message.querySelectorAll('[data-depth]'));
  const messageLinks = document.querySelectorAll('a[href="#brand-message"]');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    lines.forEach((el) => el.classList.add('is-visible'));
    if (sub) sub.classList.add('is-visible');
    return;
  }

  let ticking = false;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  const update = () => {
    const rect = stage.getBoundingClientRect();
    const wipeDistance = Math.max(1, stage.offsetHeight - window.innerHeight);

    // Progress: 0 at top of page -> 1 when Hero has completely wiped upward out of view
    const progress = clamp01(-rect.top / wipeDistance);

    // True layered curtain wipe: ONLY Hero translates upward; Message stays stationary!
    hero.style.transform = `translate3d(0, ${(-progress * 100).toFixed(3)}%, 0)`;
    hero.classList.toggle('is-cleared', progress >= 0.99);

    // Gentle parallax ONLY on decorative blobs/doodles inside Message (section itself stays stationary!)
    const delta = progress - 0.5;
    if (blobLeft) {
      blobLeft.style.transform = `translate3d(0, ${(delta * -26).toFixed(1)}px, 0)`;
    }
    if (blobRight) {
      blobRight.style.transform = `translate3d(0, ${(delta * 26).toFixed(1)}px, 0)`;
    }

    floaters.forEach((el) => {
      const depth = parseFloat(el.dataset.depth || '0');
      const offsetY = delta * depth * -28;
      if (el.classList.contains('cd-msg-ill')) {
        el.style.setProperty('--scroll-y', `${offsetY.toFixed(1)}px`);
      } else {
        el.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
      }
    });

    // Progressive line-by-line quote reveal as the Hero curtain lifts past Message
    lines.forEach((line, index) => {
      const threshold = 0.22 + index * 0.11;
      line.classList.toggle('is-visible', progress >= threshold);
    });

    if (sub) {
      sub.classList.toggle('is-visible', progress >= 0.7);
    }

    ticking = false;
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  // Smoothly wipe Hero curtain open when clicking scroll cue or footer "Our Promise" link
  messageLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetY = stage.offsetTop + Math.max(0, stage.offsetHeight - window.innerHeight);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();
})();
