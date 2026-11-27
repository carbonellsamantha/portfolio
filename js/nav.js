/* Nav — shrink on scroll. Pairs with css/components.css (.site-nav / .is-shrunk).
   Figma: Nav, Shrink=False at the top of the page, Shrink=True once scrolled. */
(function () {
  var nav = document.querySelector('.site-nav');
  if (!nav) return;
  var THRESHOLD = 16; // px scrolled before the nav shrinks
  var ticking = false;

  function update() {
    nav.classList.toggle('is-shrunk', window.scrollY > THRESHOLD);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update(); // correct state on load / reload mid-page
})();
