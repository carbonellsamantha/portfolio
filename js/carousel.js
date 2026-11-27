/* Carousel — shared component. Pairs with css/carousel.css.
 *
 * Usage:
 *   <div class="carousel" data-carousel>
 *     <script type="application/json" data-carousel-slides>
 *       [{ "title": "…", "text": "…", "img": "images/…png", "alt": "…" }]
 *     </script>
 *   </div>
 *   <script src="js/carousel.js" defer></script>
 *
 * Builds: prev/next arrows, "n of N" counter, one slide at a time, pagination dots.
 */
(function () {
  var SLIDE_MS = 500;
  var EASE = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';

  function h(tag, className, attrs) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function init(root) {
    var dataEl = root.querySelector('script[data-carousel-slides]');
    if (!dataEl) return;
    var slides = JSON.parse(dataEl.textContent);
    if (!slides.length) return;
    var current = 0;
    var busy = false;

    var prev = h('button', 'carousel-arrow carousel-arrow-prev', { type: 'button', 'aria-label': 'Previous' });
    prev.textContent = '←';
    var next = h('button', 'carousel-arrow carousel-arrow-next', { type: 'button', 'aria-label': 'Next' });
    next.textContent = '→';
    var counter = h('div', 'carousel-counter', { 'aria-live': 'polite' });
    var content = h('div', 'carousel-content');
    var track = h('div', 'carousel-track');
    var dots = h('div', 'carousel-dots');
    content.appendChild(track);
    content.appendChild(dots);
    root.appendChild(prev);
    root.appendChild(counter);
    root.appendChild(content);
    root.appendChild(next);

    slides.forEach(function (_, i) {
      var dot = h('button', 'carousel-dot', { type: 'button', 'aria-label': 'Go to slide ' + (i + 1) });
      dot.addEventListener('click', function () {
        if (busy || i === current) return;
        current = i;
        render();
      });
      dots.appendChild(dot);
    });

    function card(slide) {
      var c = h('div', 'carousel-card');
      var imgWrap = h('div', 'carousel-image');
      var img = h('img', null, { src: slide.img, alt: slide.alt || slide.title });
      imgWrap.appendChild(img);
      var title = h('div', 'carousel-card-title');
      title.textContent = slide.title;
      var text = h('div', 'carousel-card-text');
      text.innerHTML = slide.text;
      c.appendChild(imgWrap);
      c.appendChild(title);
      c.appendChild(text);
      return c;
    }

    function render() {
      track.innerHTML = '';
      track.appendChild(card(slides[current]));
      counter.textContent = (current + 1) + ' of ' + slides.length;
      prev.classList.toggle('disabled', current === 0);
      next.classList.toggle('disabled', current === slides.length - 1);
      Array.prototype.forEach.call(dots.children, function (d, i) {
        d.classList.toggle('active', i === current);
      });
    }

    function go(dir) {
      var target = current + dir;
      if (busy || target < 0 || target >= slides.length) return;
      busy = true;
      track.style.transition = EASE;
      track.style.transform = 'translateX(' + (-dir * 100) + '%)';
      setTimeout(function () {
        current = target;
        render();
        track.style.transition = 'none';
        track.style.transform = 'translateX(' + (dir * 100) + '%)';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            track.style.transition = EASE;
            track.style.transform = 'translateX(0)';
            setTimeout(function () {
              track.style.transition = '';
              busy = false;
            }, SLIDE_MS);
          });
        });
      }, SLIDE_MS);
    }

    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    render();
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-carousel]'), init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
