(function () {
  'use strict';
  var motion = window.ItaliaMotion;
  if (!motion || !('IntersectionObserver' in window)) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var selector = '.history-panorama:not([data-colosseum]) img,.culture-focus>img,.intro .img-pagina,.explorar .img-pagina,.timeline-image,.feature-card__img';
  var pictures = Array.from(document.querySelectorAll(selector));
  var animations = new Map();
  var triggers = new Map();
  var visibleTriggers = new WeakSet();
  function reset(element) {
    if (animations.has(element)) { animations.get(element).cancel(); animations.delete(element); }
    element.style.removeProperty('transform');
    element.style.removeProperty('--photo-x');
    element.style.removeProperty('--photo-y');
  }
  function reveal(element) {
    if (motion.reduced.matches || document.hidden) return;
    if (animations.has(element)) animations.get(element).cancel();
    var timeline = element.classList.contains('timeline-image');
    var panorama = !!element.closest('.history-panorama');
    var start = timeline ? 'inset(0 100% 0 0)' : panorama ? 'inset(10% 0 10% 0)' : 'inset(9% 4% 9% 4%)';
    var animation = element.animate([
      {clipPath:start,opacity:.55,filter:'saturate(.65)'},
      {clipPath:'inset(0 0 0 0)',opacity:1,filter:'saturate(1)'}
    ], {duration:timeline?1300:1600,easing:'cubic-bezier(.16,1,.3,1)'});
    animations.set(element,animation);
    animation.finished.then(function () {
      if (animations.get(element)===animation) animations.delete(element);
    }).catch(function () {});
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var targets = triggers.get(entry.target);
      if (entry.isIntersecting && entry.intersectionRatio >= .15) {
        if (visibleTriggers.has(entry.target)) return;
        visibleTriggers.add(entry.target);
        targets.forEach(reveal);
      } else if (!entry.isIntersecting) {
        visibleTriggers.delete(entry.target);
        targets.forEach(reset);
      }
    });
  }, {threshold:[0,.15]});
  pictures.forEach(function (element) {
    element.classList.add('photo-alive');
    // Observe stable geometry: animating the observed clip itself caused a feedback loop.
    var trigger = element.closest('.timeline-item,.feature-card') || element.parentElement;
    if (!triggers.has(trigger)) { triggers.set(trigger,[]); observer.observe(trigger); }
    triggers.get(trigger).push(element);
    element.addEventListener('pointermove',function (event) {
      if (motion.reduced.matches || !fine.matches || event.pointerType==='touch') return;
      var box=element.getBoundingClientRect();
      var x=Math.max(-1,Math.min(1,(event.clientX-box.left)/box.width*2-1));
      var y=Math.max(-1,Math.min(1,(event.clientY-box.top)/box.height*2-1));
      if (element.classList.contains('feature-card__img')) {
        element.style.setProperty('--photo-x',(-x*2)+'%');
        element.style.setProperty('--photo-y',(-y*2)+'%');
      } else {
        element.style.transform='perspective(1000px) rotateX('+(-y*1.4)+'deg) rotateY('+(x*1.6)+'deg) scale(.985)';
      }
    });
    element.addEventListener('pointerleave',function () {
      element.style.removeProperty('transform');element.style.removeProperty('--photo-x');element.style.removeProperty('--photo-y');
    });
  });
  function stop() { pictures.forEach(reset); }
  motion.reduced.addEventListener('change',function () { if(motion.reduced.matches)stop(); });
  fine.addEventListener('change',function () { if(!fine.matches)stop(); });
  document.addEventListener('visibilitychange',function () { if(document.hidden)stop(); });
  window.addEventListener('pagehide',function () { observer.disconnect();stop(); });
})();
