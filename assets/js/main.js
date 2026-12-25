var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Theme switch: light, dark or follow the system
(function () {
  var root = document.documentElement;
  var box = document.querySelector(".theme");
  var current = root.dataset.theme || "system";

  box.hidden = false;
  box.querySelector('[value="' + current + '"]').checked = true;
  box.addEventListener("change", function (e) {
    var value = e.target.value;
    function apply() {
      if (value === "system") delete root.dataset.theme;
      else root.dataset.theme = value;
    }
    // Fade between themes where the browser supports it
    if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(apply);
    else apply();
    try {
      if (value === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", value);
    } catch (err) { /* storage blocked: the choice lasts for this visit */ }
  });
})();

// Back to top button: appears after scrolling down
(function () {
  var button = document.querySelector(".to-top");
  function update() { button.classList.toggle("show", window.scrollY > 500); }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

// Screenshot viewer. Without JavaScript the links open the image itself.
(function () {
  var viewer = document.querySelector(".viewer");
  if (!viewer.showModal) return;
  var image = viewer.querySelector("img");

  document.querySelectorAll("[data-zoom]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", function (e) {
    if (e.target === viewer) viewer.close();
  });
})();

// Scroll reveal: blocks ease in once as they enter the screen.
// Nothing is hidden beforehand, so content stays readable if this never runs.
(function () {
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;
  var firstPass = true;

  var observer = new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (firstPass || reducedMotion.matches) return; // already on screen at load
      entry.target.animate(
        [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
        { duration: 500, delay: order++ * 80, easing: "cubic-bezier(.2, .7, .2, 1)", fill: "backwards" }
      );
    });
    firstPass = false;
  });

  document.querySelectorAll(".feature, .plugin, .quotes figure, .row, .skills").forEach(function (block) {
    observer.observe(block);
  });
})();
