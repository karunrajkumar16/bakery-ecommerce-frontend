/* ==========================================================================
   Chocoladelight — Category Cards Scroll Reveal (subtle staggered fade-up)
   ========================================================================== */

(() => {
  const cards = Array.from(document.querySelectorAll('.cd-cat-card'));
  if (!cards.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  cards.forEach((card, i) => {
    card.style.setProperty('--cat-delay', `${i * 75}ms`);
    card.classList.add('is-reveal');
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
  );

  cards.forEach((card) => observer.observe(card));
})();
