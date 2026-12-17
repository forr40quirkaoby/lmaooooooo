// WispHosting: header state, scroll reveals and number count-up.
(function () {
  var header = document.querySelector(".header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var items = document.querySelectorAll("[data-reveal]");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function count(el) {
    var end = Number(el.getAttribute("data-count")), start = performance.now(), dur = 1400;
    (function tick(now) {
      var t = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(end * eased).toLocaleString("en-US");
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }
  function show(el) {
    el.classList.add("in");
    var n = el.querySelector("[data-count]");
    if (n && !still) count(n);
  }
  if (!("IntersectionObserver" in window)) { items.forEach(show); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
