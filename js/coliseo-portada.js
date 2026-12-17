(function () {
  'use strict';
  var root=document.querySelector('[data-colosseum]');
  var journey=document.querySelector('[data-colosseum-journey]');
  var motion=window.ItaliaMotion;
  if(!root||!journey||!motion)return;
  var view=root.querySelector('[data-colosseum-view]');
  var frontClouds=root.querySelector('.colosseum-clouds-front');
  var title=root.querySelector('.colosseum-title');
  var layers=[view,frontClouds,title];
  var header=document.querySelector('.site-header');
  var frame=0,inside=false,currentProgress=null,lastTime=0;
  var compact=matchMedia('(max-width:575.98px)');
  journey.dataset.parallaxReady='true';
  function measure(){journey.style.setProperty('--scene-header',(header?header.getBoundingClientRect().height:0)+'px');}
  measure();
  function reset(){cancelAnimationFrame(frame);frame=0;currentProgress=null;lastTime=0;layers.forEach(function(layer){layer.style.removeProperty('transform');});root.dataset.viewProgress='0';}
  function render(now){
    frame=0;
    if(!inside||motion.reduced.matches||document.hidden){reset();return;}
    var rect=journey.getBoundingClientRect();
    var pin=parseFloat(getComputedStyle(root).top)||0;
    var target=Math.max(0,Math.min(1,(pin-rect.top)/Math.max(1,(rect.height-root.clientHeight)*.9)));
    var delta=lastTime?Math.min(50,now-lastTime):16;lastTime=now;
    if(currentProgress===null)currentProgress=target;
    currentProgress+=(target-currentProgress)*(1-Math.exp(-delta/85));
    if(Math.abs(target-currentProgress)<.0005)currentProgress=target;
    var p=currentProgress;
    var depth=p*p*(3-2*p);
    root.dataset.viewProgress=p.toFixed(3);
    view.style.transform='translate3d(0,'+(-depth*root.clientHeight*.045)+'px,0) scale('+(1+depth*(compact.matches?.48:.65))+')';
    frontClouds.style.transform='translate3d('+(-depth*170)+'px,'+(depth*root.clientHeight*.58)+'px,0)';
    var titleExit=Math.max(0,(p-.75)/.25);
    title.style.transform='translate3d(0,'+(-titleExit*12)+'px,0)';
    if(currentProgress!==target)frame=requestAnimationFrame(render);
  }
  function schedule(){if(!frame&&inside){lastTime=performance.now();frame=requestAnimationFrame(render);}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',function(){measure();schedule();});
  var resizeObserver=new ResizeObserver(function(){measure();schedule();});
  if(header)resizeObserver.observe(header);
  motion.reduced.addEventListener('change',function(){if(motion.reduced.matches)reset();else schedule();});
  document.addEventListener('visibilitychange',function(){if(document.hidden)reset();else schedule();});
  var observer=new IntersectionObserver(function(entries){inside=entries[0].isIntersecting;if(inside)schedule();else{cancelAnimationFrame(frame);frame=0;reset();}});
  observer.observe(journey);
  function fallback(){if(!root.classList.contains('colosseum-fallback')){root.classList.add('colosseum-fallback');root.querySelectorAll('picture source').forEach(function(source){source.remove();});view.removeAttribute('srcset');view.removeAttribute('sizes');view.src=new URL('imgs/roma.webp',motion.base).href;}}
  view.addEventListener('error',fallback);
  if(view.complete&&!view.naturalWidth)fallback();
  window.addEventListener('pagehide',function(){observer.disconnect();resizeObserver.disconnect();cancelAnimationFrame(frame);reset();});
})();
