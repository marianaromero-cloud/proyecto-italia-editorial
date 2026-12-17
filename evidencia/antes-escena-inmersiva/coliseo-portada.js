(function () {
  'use strict';
  var root=document.querySelector('[data-colosseum]');
  var motion=window.ItaliaMotion;
  if(!root||!motion)return;
  var sky=root.querySelector('.colosseum-sky');
  var clouds=root.querySelector('.colosseum-clouds');
  var monument=root.querySelector('.colosseum-monument');
  var fine=matchMedia('(hover: hover) and (pointer: fine)');
  var x=0,y=0,frame=0,inside=false;
  function reset(){[sky,clouds,monument].forEach(function(layer){layer.style.removeProperty('transform');});}
  function render(){
    frame=0;
    if(!inside||motion.reduced.matches||document.hidden||root.classList.contains('colosseum-fallback')){reset();return;}
    var box=root.getBoundingClientRect();
    var scroll=Math.max(-1,Math.min(1,(innerHeight/2-box.top-box.height/2)/innerHeight));
    sky.style.transform='translate3d('+(-x*4)+'px,'+(scroll*8-y*3)+'px,0)';
    clouds.style.transform='translate3d('+(-x*18)+'px,'+(scroll*24-y*8)+'px,0)';
    monument.style.transform='translate3d('+(x*7)+'px,'+(-scroll*10+y*3)+'px,0)';
  }
  function schedule(){if(!frame&&inside)frame=requestAnimationFrame(render);}
  root.addEventListener('pointermove',function(event){
    if(!fine.matches||motion.reduced.matches||event.pointerType==='touch')return;
    var box=root.getBoundingClientRect();
    x=Math.max(-1,Math.min(1,(event.clientX-box.left)/box.width*2-1));
    y=Math.max(-1,Math.min(1,(event.clientY-box.top)/box.height*2-1));schedule();
  });
  root.addEventListener('pointerleave',function(){x=y=0;schedule();});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  motion.reduced.addEventListener('change',function(){if(motion.reduced.matches)reset();else schedule();});
  fine.addEventListener('change',function(){x=y=0;schedule();});
  document.addEventListener('visibilitychange',function(){if(document.hidden)reset();else schedule();});
  var observer=new IntersectionObserver(function(entries){inside=entries[0].isIntersecting;if(inside)schedule();else{cancelAnimationFrame(frame);frame=0;reset();}});
  observer.observe(root);
  function fallback(){if(!root.classList.contains('colosseum-fallback')){root.classList.add('colosseum-fallback');monument.removeAttribute('srcset');monument.removeAttribute('sizes');monument.src=new URL('imgs/roma.webp',motion.base).href;}}
  monument.addEventListener('error',fallback);
  if(monument.complete&&!monument.naturalWidth)fallback();
  window.addEventListener('pagehide',function(){observer.disconnect();cancelAnimationFrame(frame);reset();});
})();
