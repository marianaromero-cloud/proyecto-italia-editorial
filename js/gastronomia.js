document.addEventListener('DOMContentLoaded', function () {
  var root = document.getElementById('platosCarousel');
  if (!root || !window.bootstrap) return;
  root.classList.remove('slide');
  root.querySelectorAll('[data-bs-target]').forEach(function(button){button.removeAttribute('data-bs-target');});
  document.documentElement.classList.add('food-ready');
  var carousel = bootstrap.Carousel.getOrCreateInstance(root, {interval:false,ride:false,keyboard:true,touch:true});
  var slides = Array.from(root.querySelectorAll('.carousel-item'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var compact = window.matchMedia('(max-width:575.98px)');
  var tabs = root.querySelector('.food-carousel__tabs');
  var inner = root.querySelector('.carousel-inner');
  var lastWidth = 0;
  function measure(force){
    if(!force && root.clientWidth===lastWidth)return;
    lastWidth=root.clientWidth;
    root.classList.add('is-measuring');
    var height=Math.max.apply(null,slides.map(function(slide){return slide.querySelector('.dish-slide').offsetHeight;}));
    root.classList.remove('is-measuring');
    inner.style.setProperty('--dish-stage-height',height+'px');
  }
  measure(true);
  if('ResizeObserver' in window)new ResizeObserver(function(){measure(false);}).observe(root);
  if(document.fonts)document.fonts.ready.then(function(){measure(true);});
  ['pointerdown','pointerup','pointercancel','touchstart','touchend'].forEach(function(type){tabs.addEventListener(type,function(event){event.stopPropagation();},{passive:true});});
  var current=0, wanted=0, running=false, committing=false, animations=[];
  root.dataset.transition='idle';
  function clear(){animations.forEach(function(a){a.cancel();});animations=[];}
  function commit(index){
    committing=true;carousel.to(index);committing=false;current=index;
    root.querySelector('.food-carousel__count').textContent=String(index+1).padStart(2,'0')+' / 04';
    var selected=tabs.querySelector('[data-bs-slide-to="'+index+'"]');
    var a=selected.getBoundingClientRect(),b=tabs.getBoundingClientRect();
    tabs.scrollTo({left:tabs.scrollLeft+a.left-b.left-(tabs.clientWidth-a.width)/2,behavior:reduced.matches?'instant':'smooth'});
  }
  function animate(node,frames,duration,delay){
    var a=node.animate(frames,{duration:duration,delay:delay||0,fill:'both',easing:'cubic-bezier(.16,1,.3,1)'});
    animations.push(a);return a.finished.catch(function(){});
  }
  async function request(index){
    wanted=(index+slides.length)%slides.length;
    if(running)return;
    running=true;root.setAttribute('aria-busy','true');
    try{
      while(wanted!==current){
        var direction=wanted>current?1:-1;
        if(!reduced.matches){
          root.dataset.transition='leaving';
          await Promise.all([
            animate(slides[current].querySelector('img'),[{transform:'none',opacity:1},{transform:compact.matches?'translateX('+(-70*direction)+'px)':'translate('+(-110*direction)+'px,-25px) rotate('+(-15*direction)+'deg) scale(.85)',opacity:0}],compact.matches?220:280),
            animate(slides[current].querySelector('.dish-copy'),[{opacity:1,transform:'none'},{opacity:0,transform:compact.matches?'translateX('+(-28*direction)+'px)':'translateY(-12px)'}],180)
          ]);
        }
        var target=wanted;
        await slides[target].querySelector('img').decode().catch(function(){});
        clear();commit(target);
        if(!reduced.matches){
          root.dataset.transition='entering';
          await Promise.all([
            animate(slides[current].querySelector('img'),[{transform:compact.matches?'translateX('+(80*direction)+'px)':'translate('+(125*direction)+'px,25px) rotate('+(16*direction)+'deg) scale(.86)',opacity:0},{transform:'none',opacity:1}],compact.matches?450:600),
            animate(slides[current].querySelector('.dish-copy'),[{opacity:0,transform:compact.matches?'translateX('+(30*direction)+'px)':'translateY(16px)'},{opacity:1,transform:'none'}],380,90)
          ]);clear();
        }
      }
    }finally{clear();root.dataset.transition='idle';root.removeAttribute('aria-busy');running=false;}
  }
  root.addEventListener('click',function(event){
    var button=event.target.closest('[data-bs-slide-to], [data-bs-slide]');
    if(!button)return;
    event.preventDefault();event.stopPropagation();
    request(button.hasAttribute('data-bs-slide-to')?Number(button.dataset.bsSlideTo):wanted+(button.dataset.bsSlide==='next'?1:-1));
  },true);
  root.addEventListener('keydown',function(event){
    if(event.key!=='ArrowRight'&&event.key!=='ArrowLeft')return;
    event.preventDefault();event.stopImmediatePropagation();request(wanted+(event.key==='ArrowRight'?1:-1));
  },true);
  root.addEventListener('slide.bs.carousel',function(event){if(committing)return;event.preventDefault();request(event.to);});
  reduced.addEventListener('change',function(){if(reduced.matches)animations.forEach(function(a){a.finish();});});
});
