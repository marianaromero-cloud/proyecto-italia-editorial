(function () {
  'use strict';
  var motion = window.ItaliaMotion;
  document.querySelectorAll('[data-ambiente]').forEach(function (section) {
    var layer = section.querySelector('.ambient-layer');
    var instance = null, inside = false, loading = false;
    function stop() {
      if (instance) { instance.destroy(); instance = null; }
      section.dataset.ambientReady = 'false';
    }
    async function update() {
      if (!inside || document.hidden || motion.reduced.matches) { stop(); return; }
      if (instance || loading) return;
      loading = true;
      try {
        await motion.load('vendor/three-0.134.min.js');
        await motion.load('vendor/vanta-waves-0.5.24.min.js');
        if (!inside || document.hidden || motion.reduced.matches) return;
        instance = VANTA.WAVES({el:layer, mouseControls:true, touchControls:false, gyroControls:false,
          color:0x315d45, shininess:18, waveHeight:9, waveSpeed:0, zoom:.8,
          scale:1.5, scaleMobile:2, minWidth:180, minHeight:180});
        layer.querySelectorAll('canvas').forEach(function (canvas) { canvas.setAttribute('aria-hidden','true'); });
        section.dataset.ambientReady = 'true';
      } catch (_) { stop(); }
      finally { loading = false; }
    }
    motion.reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pagehide', stop);
    new IntersectionObserver(function (entries) { inside = entries[0].isIntersecting; update(); }, {threshold:.05}).observe(section);
  });
})();
