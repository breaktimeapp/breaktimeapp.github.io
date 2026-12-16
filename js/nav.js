// Keeps the top nav on one line. When the links don't fit, hide them in order of
// data-nav-hide (lowest number goes first) until they do. Links without
// data-nav-hide, such as Download, always stay visible.
(function () {
  var nav = document.querySelector(".navbar .navbar-nav");
  if (!nav) return;
  var container = nav.parentElement;
  var brand = container.querySelector(".navbar-brand");
  var optional = Array.prototype.slice
    .call(nav.querySelectorAll("[data-nav-hide]"))
    .sort(function (a, b) {
      return a.dataset.navHide - b.dataset.navHide;
    });

  function overflowing() {
    var style = getComputedStyle(container);
    var available =
      container.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight) -
      (brand ? brand.getBoundingClientRect().width : 0) -
      8;
    return nav.scrollWidth > available;
  }

  function fit() {
    optional.forEach(function (link) {
      link.classList.remove("nav-hidden");
    });
    for (var i = 0; i < optional.length && overflowing(); i++) {
      optional[i].classList.add("nav-hidden");
    }
  }

  fit();
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
