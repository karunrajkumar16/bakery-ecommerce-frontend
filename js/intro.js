/* ==========================================================================
   Chocoladelight — Brand-Intro Timeline Controller
   Smoothly sequences doodles -> oversized wordmark -> real logo -> tagline
   -> scalloped curtain slide-up transition into the homepage.
   Exposes window.replayChocoIntro() so it can be re-watched anytime.
   ========================================================================== */

(() => {
  const intro = document.getElementById('cd-intro');
  const skipBtn = document.getElementById('cd-intro-skip');
  if (!intro) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INTRO_DURATION_MS = 3250;
  const LEAVE_TRANSITION_MS = 960;

  let exitTimer = null;
  let cleanupTimer = null;
  let isLeaving = false;

  const clearTimers = () => {
    if (exitTimer) clearTimeout(exitTimer);
    if (cleanupTimer) clearTimeout(cleanupTimer);
    exitTimer = null;
    cleanupTimer = null;
  };

  const finishIntro = () => {
    if (isLeaving) return;
    isLeaving = true;
    clearTimers();

    document.body.classList.remove('is-intro-active');
    document.body.classList.add('intro-revealed');
    intro.classList.add('is-leaving');
    intro.setAttribute('aria-hidden', 'true');

    cleanupTimer = setTimeout(() => {
      intro.classList.add('is-done');
    }, LEAVE_TRANSITION_MS);
  };

  const startIntro = () => {
    clearTimers();
    isLeaving = false;

    if (prefersReduced) {
      intro.classList.add('is-done');
      document.body.classList.remove('is-intro-active');
      document.body.classList.add('intro-revealed');
      return;
    }

    document.body.classList.add('is-intro-active');
    document.body.classList.remove('intro-revealed');
    intro.classList.remove('is-done', 'is-leaving', 'is-playing');
    intro.setAttribute('aria-hidden', 'false');

    // Force reflow so replay cleanly restarts CSS keyframes
    void intro.offsetWidth;
    intro.classList.add('is-playing');

    exitTimer = setTimeout(finishIntro, INTRO_DURATION_MS);
  };

  if (skipBtn) {
    skipBtn.addEventListener('click', finishIntro);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !isLeaving && !intro.classList.contains('is-done')) {
      finishIntro();
    }
  });

  // Expose helper for quick manual replay during review or from future buttons
  window.replayChocoIntro = startIntro;

  startIntro();
})();
