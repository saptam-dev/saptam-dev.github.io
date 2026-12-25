// Theme switch: light, dark or follow the system
(function () {
  var root = document.documentElement;
  var box = document.querySelector(".theme");
  var current = root.dataset.theme || "system";

  box.hidden = false;
  box.querySelector('[value="' + current + '"]').checked = true;
  box.addEventListener("change", function (e) {
    var value = e.target.value;
    if (value === "system") delete root.dataset.theme;
    else root.dataset.theme = value;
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
