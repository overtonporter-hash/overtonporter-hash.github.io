/* site.js: plain JavaScript, no libraries. Two jobs:

   1. Fade-up reveal. Elements marked data-reveal fade up once, the first time
      they scroll into view. It is off when the visitor's device asks for
      reduced motion, and off in browsers without IntersectionObserver.

   2. Dot grid. Each <div class="dots" data-put-in="N"> gets 100 <b> dots.
      The first N are orange (money put in), the rest blue (growth).
      The dots are decorative (aria-hidden); the caption beside them carries
      the meaning.

   This file loads in <head> without defer, so the reveal class is on <html>
   before the page paints and nothing flashes before it fades in. */
(function () {
  "use strict";

  var DOT_COUNT = 100;
  var root = document.documentElement;
  var motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  var reduceMotion = Boolean(motionQuery && motionQuery.matches);
  var canReveal = !reduceMotion && "IntersectionObserver" in window;

  if (canReveal) {
    root.classList.add("reveal-on");
  }

  /* ---------- 2. Dot grid ---------- */
  function fillDots(grid) {
    var putIn = parseInt(grid.getAttribute("data-put-in"), 10);
    if (isNaN(putIn)) {
      putIn = 0;
    }
    putIn = Math.max(0, Math.min(DOT_COUNT, putIn));

    var dots = document.createDocumentFragment();
    for (var i = 0; i < DOT_COUNT; i++) {
      var dot = document.createElement("b");
      dot.className = i < putIn ? "put-in" : "growth";
      dots.appendChild(dot);
    }

    grid.setAttribute("aria-hidden", "true");
    grid.textContent = "";
    grid.appendChild(dots);
  }

  /* ---------- 1. Fade-up reveal ---------- */
  function revealAll(items) {
    for (var i = 0; i < items.length; i++) {
      items[i].classList.add("is-revealed");
    }
  }

  function startReveal() {
    if (!canReveal) {
      return;
    }

    var items = document.querySelectorAll("[data-reveal]");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target); // once per element
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });

    for (var i = 0; i < items.length; i++) {
      observer.observe(items[i]);
    }

    // A printed page shows everything, even parts never scrolled to.
    window.addEventListener("beforeprint", function () {
      revealAll(items);
    });
  }

  function init() {
    var grids = document.querySelectorAll(".dots[data-put-in]");
    for (var i = 0; i < grids.length; i++) {
      fillDots(grids[i]);
    }
    startReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
