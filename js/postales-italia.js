(function () {
  'use strict';
  var motion = window.ItaliaMotion;
  document.querySelectorAll('[data-postales]').forEach(function (section) {
    var instances = [], entered = false, loading = false;
    async function update() {
      instances.forEach(function (instance) { instance.destroy(); }); instances = [];
      if (!entered || motion.reduced.matches || loading) return;
      loading = true;
      try {
        await motion.load('vendor/atropos-2.0.2.min.js');
        if (motion.reduced.matches) return;
        section.querySelectorAll('.postal-depth').forEach(function (postal) {
          instances.push(Atropos({el:postal, activeOffset:18, rotateXMax:6, rotateYMax:7,
            rotateTouch:'scroll-y', shadow:false, highlight:false, duration:380}));
        });
        section.dataset.depthReady = 'true';
      } catch (_) { section.dataset.depthReady = 'false'; }
      finally { loading = false; }
    }
    motion.visible(section, function () { entered = true; update(); });
    motion.reduced.addEventListener('change', update);
    section.querySelectorAll('[data-postal-time]').forEach(function (button) {
      button.hidden = false;
      button.addEventListener('click', function () {
        section.classList.toggle('postal-night', button.dataset.postalTime === 'night');
        section.querySelectorAll('[data-postal-time]').forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === button));
        });
      });
    });
    window.addEventListener('pagehide', function () { instances.forEach(function (instance) { instance.destroy(); }); });
  });
})();
