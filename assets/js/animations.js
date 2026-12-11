/* ============================================================
   Scroll-reveal animations (IntersectionObserver)
   ============================================================ */
(function () {
  "use strict";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  function setupReveal() {
    var content = document.querySelector(".page__content");
    if (!content) return;

    // Animate section headings, paper boxes, and top-level non-news list items
    // Skip #news-list items so nested scrolling never hides items at opacity: 0
    var targets = content.querySelectorAll("h2, .paper-box, .page__content > ul:not(#news-list) > li");
    if (!targets.length) return;

    var MAX_STAGGER_GROUP = 10;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var idx = parseInt(el.dataset.animIndex || "0", 10);
        var delay = Math.min(idx % MAX_STAGGER_GROUP, 5) * 45;
        setTimeout(function () {
          el.classList.add("anim-visible");
        }, delay);
        observer.unobserve(el);
      });
    }, {
      threshold: 0.05,
      rootMargin: "0px 0px -20px 0px"
    });

    targets.forEach(function (el, i) {
      el.classList.add("anim-reveal");
      el.dataset.animIndex = i;
      observer.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupReveal);
  } else {
    setupReveal();
  }
})();
