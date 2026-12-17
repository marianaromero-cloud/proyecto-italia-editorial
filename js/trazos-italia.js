(function () {
  'use strict';
  var motion = window.ItaliaMotion;
  document.querySelectorAll('[data-ink]').forEach(function (section) {
    var drawing = section.querySelector('svg');
    var replay = section.querySelector('[data-ink-replay]');
    if (section.hasAttribute('data-ink-scroll')) {
      var scrollInstance = null, loading = false, inside = false;
      var life = section.dataset.inkLife === 'coliseo' && window.ItaliaInkLife ? new ItaliaInkLife(section) : null;
      function resetScrollDrawing() {
        if (life) life.stop();
        if (scrollInstance) {
          if (motion.reduced.matches) scrollInstance.stop().finish();
          else scrollInstance.stop().reset();
        }
        section.classList.toggle('ink-waiting', !motion.reduced.matches);
      }
      async function playScrollDrawing() {
        if (motion.reduced.matches || !inside || document.hidden || loading) return;
        loading = true;
        try {
          if (!scrollInstance) {
            await motion.load('vendor/vivus-0.4.6.min.js');
            var type = section.dataset.inkType || 'delayed';
            scrollInstance = new Vivus(drawing, {type:type,duration:Number(section.dataset.inkDuration) || 150,
              start:'manual',animTimingFunction:type === 'oneByOne' || type === 'sync' ? Vivus.LINEAR : Vivus.EASE_OUT},function(){
                if(life && inside && !motion.reduced.matches && !document.hidden)life.start();
              });
            section.dataset.inkReady = 'true';
          }
          if (!inside || document.hidden || motion.reduced.matches) {
            if (motion.reduced.matches) scrollInstance.stop().finish();
            else resetScrollDrawing();
            return;
          }
          scrollInstance.stop().reset();
          if (life) life.stop();
          section.classList.remove('ink-waiting');
          scrollInstance.play();
          section.dataset.inkRuns = String(Number(section.dataset.inkRuns || 0) + 1);
        } catch (_) { section.classList.remove('ink-waiting'); }
        finally { loading = false; }
      }
      resetScrollDrawing();
      new IntersectionObserver(function (entries) {
        inside = entries[0].isIntersecting && entries[0].intersectionRatio >= .12;
        if (inside) playScrollDrawing();
        else resetScrollDrawing();
      }, {threshold:.12}).observe(drawing);
      motion.reduced.addEventListener('change', function () {
        if (motion.reduced.matches) {
          if (life) life.stop();
          section.classList.remove('ink-waiting');
          if (scrollInstance) scrollInstance.stop().finish();
        } else { resetScrollDrawing(); playScrollDrawing(); }
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) resetScrollDrawing(); else playScrollDrawing();
      });
      return;
    }
    var instance = null, initialized = false, seen = false;
    async function initialize() {
      if (initialized || motion.reduced.matches) return;
      initialized = true;
      try {
        await motion.load('vendor/vivus-0.4.6.min.js');
        if (motion.reduced.matches) return;
        instance = new Vivus(drawing, {type:'delayed',duration:150,start:'manual',animTimingFunction:Vivus.EASE_OUT});
        instance.reset().play();
        section.dataset.inkReady = 'true'; replay.hidden = false;
      } catch (_) { initialized = false; }
    }
    motion.visible(section, function () { seen = true; initialize(); }, '-10%');
    replay.addEventListener('click', function () { if (instance && !motion.reduced.matches) instance.stop().reset().play(); });
    motion.reduced.addEventListener('change', function () {
      if (motion.reduced.matches) { if (instance) instance.stop().finish(); replay.hidden = true; }
      else if (instance) replay.hidden = false;
      else if (seen) initialize();
    });
    // End a finite drawing immediately when it is out of view or the tab is hidden.
    new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting && instance) instance.stop().finish();
    }).observe(section);
    document.addEventListener('visibilitychange', function () { if (document.hidden && instance) instance.stop().finish(); });
  });
  var carousel = document.getElementById('platosCarousel');
  if (!carousel) return;
  var notes = [], ready = false;
  function clear() { notes.forEach(function (note) { note.remove(); }); notes = []; }
  function annotate() {
    if (!ready) return;
    clear();
    var active = carousel.querySelector('.carousel-item.active');
    active.querySelectorAll('.recipe-mark').forEach(function (element, index) {
      var note = RoughNotation.annotate(element, {type:index ? 'underline' : 'highlight',
        color:index ? '#b43629' : '#d8cd9b', padding:2, multiline:true, iterations:1,
        animate:!motion.reduced.matches, animationDuration:550});
      notes.push(note); note.show();
    });
  }
  motion.visible(carousel, async function () {
    try { await motion.load('vendor/rough-notation-0.5.1.js'); ready = true; annotate(); }
    catch (_) { /* The recipe text itself is always available. */ }
  });
  new MutationObserver(function () {
    if (carousel.dataset.transition === 'idle') annotate();
    else clear();
  }).observe(carousel, {attributes:true, attributeFilter:['data-transition']});
  var resizeTimer;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(annotate, 160); });
  motion.reduced.addEventListener('change', annotate);
})();
