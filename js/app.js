/* Progressive enhancement:
   1. Records tab-slide direction on pill-nav clicks for browsers without
      NavigationActivation (and for the non-View-Transition CSS fallback).
   2. Gentle entrance reveal for [data-reveal] elements on initial page loads
      (skipped during directional tab slides so motion stays single-axis). */

(function () {
  'use strict';

  var TABS = ['/', '/experience/', '/experiments/', '/work/', '/playbooks/'];

  function norm(u) {
    try {
      var p = new URL(u, location.origin).pathname;
      return p.endsWith('/') ? p : p + '/';
    } catch (e) {
      return '';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    /* Record direction on pill-nav click as a reliable fallback across browsers */
    var nav = document.querySelector('.pill-nav');
    if (nav) {
      var currentIdx = TABS.indexOf(norm(location.href));
      nav.addEventListener('click', function (e) {
        var link = e.target.closest('a[href]');
        if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var nextIdx = TABS.indexOf(norm(link.href));
        if (currentIdx === -1 || nextIdx === -1 || currentIdx === nextIdx) return;
        var dir = nextIdx > currentIdx ? 'forward' : 'back';
        try {
          sessionStorage.setItem('pf-nav-dir', JSON.stringify({ dir: dir, ts: Date.now() }));
        } catch (err) {}
      });
    }

    /* Clean up fallback attribute after animation completes */
    if (document.documentElement.dataset.fallbackDir) {
      setTimeout(function () {
        delete document.documentElement.dataset.fallbackDir;
      }, 450);
    }

    /* Skip vertical reveal if arriving via a horizontal tab slide */
    var isTabSlide =
      Boolean(window.__pfTabSlide) ||
      Boolean(document.documentElement.dataset.navDir) ||
      Boolean(document.documentElement.dataset.fallbackDir);

    var prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTabSlide || prefersReduced || !('IntersectionObserver' in window)) return;

    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    document.documentElement.classList.add('rv');

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.01 }
    );

    els.forEach(function (el) {
      io.observe(el);
    });
  });
})();
