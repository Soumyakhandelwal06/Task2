/* =============================================================
   about.js — About page specific JS
   - Animated counter for stats (runs when section enters view)
   ============================================================= */

(function () {
  'use strict';

  /**
   * Animate a numeric counter from 0 to target over `duration` ms.
   * @param {HTMLElement} el  - The element to update
   * @param {number}      target
   * @param {number}      duration ms
   */
  function animateCounter(el, target, duration) {
    const start     = performance.now();
    const suffix    = target >= 100 ? '+' : (target >= 10 ? '+' : '');

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  /* ---- Observe the stats section ---- */
  const statsSection = document.getElementById('about-stats');

  if (statsSection) {
    const counterEls = statsSection.querySelectorAll('[data-target]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            counterEls.forEach(el => {
              const target = parseInt(el.dataset.target, 10);
              animateCounter(el, target, 1800);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(statsSection);
  }

})();
