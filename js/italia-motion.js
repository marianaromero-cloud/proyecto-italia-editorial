(function () {
  'use strict';
  var base = new URL('../', document.currentScript.src);
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var promises = new Map();
  function load(file) {
    if (!promises.has(file)) promises.set(file, new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = new URL(file, base).href;
      script.onload = resolve;
      script.onerror = function () { reject(new Error('Recurso no disponible')); };
      document.head.append(script);
    }));
    return promises.get(file);
  }
  function visible(element, callback, margin) {
    if (!('IntersectionObserver' in window)) { callback(); return; }
    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect(); callback();
      }
    }, {rootMargin:margin || '120px'});
    observer.observe(element);
  }
  window.ItaliaMotion = {base:base, reduced:reduced, load:load, visible:visible};
  // Words keep their natural reading order; the heading remains visible if JS fails.
  document.querySelectorAll('.hero h1').forEach(function (heading) {
    if (reduced.matches) return;
    var label = heading.textContent.trim().replace(/\s+/g, ' ');
    heading.setAttribute('aria-label', label);
    heading.replaceChildren();
    var animations = [];
    label.split(' ').forEach(function (word, index) {
      var mask = document.createElement('span'); mask.className = 'title-mask';
      var part = document.createElement('span'); part.textContent = word;
      part.setAttribute('aria-hidden', 'true'); mask.append(part);
      heading.append(mask, document.createTextNode(' '));
      animations.push(part.animate([{transform:'translateY(105%)',opacity:0},{transform:'none',opacity:1}], {
        duration:850, delay:index * 85, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'
      }));
    });
    reduced.addEventListener('change', function () {
      if (reduced.matches) animations.forEach(function (animation) { animation.cancel(); });
    });
  });
})();
