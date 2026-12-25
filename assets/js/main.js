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
  if (!button) return;
  function update() { button.classList.toggle("show", window.scrollY > 500); }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

// Screenshot viewer. Without JavaScript the links open the image itself.
(function () {
  var viewer = document.querySelector(".viewer");
  if (!viewer || !viewer.showModal) return;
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

// Review slider: swipe, scroll or arrow keys work on their own; this adds the buttons
(function () {
  var slider = document.querySelector(".slider");
  if (!slider) return;
  var box = document.querySelector(".slide-buttons");
  var buttons = box.querySelectorAll("button");
  box.hidden = false;

  function update() {
    var end = slider.scrollWidth - slider.clientWidth;
    buttons[0].disabled = slider.scrollLeft < 4;
    buttons[1].disabled = slider.scrollLeft > end - 4;
  }
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      // Move by as many whole cards as fit on screen
      var step = slider.children[1].offsetLeft - slider.children[0].offsetLeft;
      var cards = Math.max(1, Math.floor((slider.clientWidth + 30) / step));
      slider.scrollBy({ left: button.dataset.slide * cards * step, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
  });
  slider.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// Skeleton loading: placeholder shapes stand in for a block until its fonts and
// images are ready. A block gets its skeleton just before it enters the screen,
// so anything not reached yet stays normal for printing, search and screen readers.
(function () {
  var MIN_TIME = 600;  // shortest time a skeleton shows, so it never just flickers
  var MAX_TIME = 4000; // show the content by then, even on a slow connection
  var TEXT = "h1, h3, h4, dt, dd, blockquote, figcaption, .row > p, .role, .when, .lead, .open, li:not([class]), .plugin > p:not(.meta), .feature-text p:not(.links), .links a, .meta > *";

  var root = document.documentElement;
  var blocks = document.querySelectorAll("[data-sk]");

  function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }

  function imageReady(img) {
    if (img.complete) return Promise.resolve();
    return new Promise(function (done) {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
  }

  function load(block) {
    var bars = [];
    block.querySelectorAll(TEXT).forEach(function (el) {
      // Inline bars follow each line of the real text
      if (el.matches(".links a, .meta > *")) {
        el.classList.add("sk-bar");
        bars.push(function () { el.classList.remove("sk-bar"); if (!el.classList.length) el.removeAttribute("class"); });
        return;
      }
      var bar = document.createElement("span");
      bar.className = "sk-bar";
      bar.append.apply(bar, el.childNodes);
      el.append(bar);
      bars.push(function () { bar.replaceWith.apply(bar, bar.childNodes); });
    });
    block.classList.add("sk");

    var ready = Promise.all([document.fonts ? document.fonts.ready : null].concat(
      Array.prototype.map.call(block.querySelectorAll("img"), imageReady)
    ));
    Promise.all([wait(MIN_TIME), Promise.race([ready, wait(MAX_TIME)])]).then(function () {
      block.classList.remove("sk");
      bars.forEach(function (clear) { clear(); });
      if (block.animate) block.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    });
  }

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        load(entry.target);
      });
      root.classList.remove("preload");
    }, { rootMargin: "0px 0px 80px 0px" });
    blocks.forEach(function (block) { observer.observe(block); });
  } else {
    root.classList.remove("preload");
  }
})();
