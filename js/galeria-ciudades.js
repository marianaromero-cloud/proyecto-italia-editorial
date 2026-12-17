(function () {
  'use strict';
  window.ItaliaPhotoGallery = function (options) {
    var photo = options.photo;
    var pictures = options.pictures;
    var extra = {
      'Milán':{file:'milan-galeria',alt:'Galería Vittorio Emanuele II en Milán'},
      'Venecia':{file:'venecia-galeria',alt:'Vista aérea de Venecia y su laguna'},
      'Florencia':{file:'florencia-galeria',alt:'Palazzo Vecchio en Florencia'},
      'Roma':{file:'roma-galeria',alt:'El Panteón de Roma'},
      'Nápoles':{file:'napoles-galeria',alt:'Castel dell’Ovo junto al mar en Nápoles'},
      'Palermo':{file:'palermo-galeria',alt:'Panorama de Palermo y su puerto'}
    };
    var groups = {
      all:[pictures.all,pictures['Milán'],extra['Milán'],pictures.Venecia,extra.Venecia,pictures.Florencia,extra.Florencia,pictures.Roma,extra.Roma,pictures['Nápoles'],extra['Nápoles'],pictures.Palermo,extra.Palermo],
      norte:[pictures.norte,extra['Milán'],pictures.Venecia,extra.Venecia,pictures['Turín']],
      centro:[pictures.centro,extra.Florencia,pictures.Roma,extra.Roma],
      sur:[pictures.sur,extra['Nápoles']],
      islas:[pictures.islas,extra.Palermo]
    };
    Object.keys(extra).forEach(function (city) { groups[city] = [pictures[city], extra[city]]; });
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    var current = [];
    var index = 0;
    var animation = null;
    var element = document.createElement('div');
    element.className = 'map-gallery';
    element.setAttribute('role','region'); element.setAttribute('aria-label','Galería de fotografías');
    var stage = document.createElement('div'); stage.className = 'map-gallery__stage';
    var back = document.createElement('div'); back.className = 'map-gallery__back'; back.setAttribute('aria-hidden','true');
    var backPhoto = document.createElement('img'); backPhoto.alt = ''; backPhoto.loading = 'lazy';
    back.append(backPhoto);
    var frame = document.createElement('div'); frame.className = 'map-gallery__frame'; frame.append(photo);
    stage.append(back,frame);
    var bar = document.createElement('div'); bar.className = 'map-gallery__bar';
    var count = document.createElement('output'); count.className = 'map-gallery__count'; count.setAttribute('aria-live','polite'); count.setAttribute('aria-atomic','true');
    var arrows = document.createElement('div'); arrows.className = 'map-gallery__arrows';
    function arrow(text,label,direction) {
      var button = document.createElement('button'); button.type = 'button'; button.className = 'gallery-arrow';
      button.textContent = text; button.setAttribute('aria-label',label);
      button.addEventListener('click',function () { show(index+direction); });
      arrows.append(button); return button;
    }
    var previous = arrow('←','Fotografía anterior',-1);
    var next = arrow('→','Fotografía siguiente',1);
    bar.append(count,arrows);
    var thumbs = document.createElement('div'); thumbs.className = 'map-gallery__thumbs'; thumbs.setAttribute('role','group'); thumbs.setAttribute('aria-label','Elegir fotografía');
    element.append(stage,bar,thumbs);
    function resetTilt() { frame.style.removeProperty('--tilt-x'); frame.style.removeProperty('--tilt-y'); }
    stage.addEventListener('pointermove',function (event) {
      if (reduced.matches || !pointer.matches || event.pointerType === 'touch') return;
      var box = stage.getBoundingClientRect();
      var x = Math.max(-1,Math.min(1,(event.clientX-box.left)/box.width*2-1));
      var y = Math.max(-1,Math.min(1,(event.clientY-box.top)/box.height*2-1));
      frame.style.setProperty('--tilt-y',(x*4).toFixed(2)+'deg');
      frame.style.setProperty('--tilt-x',(-y*3).toFixed(2)+'deg');
    });
    stage.addEventListener('pointerleave',resetTilt);
    reduced.addEventListener('change',function () { if (reduced.matches) { resetTilt(); if (animation) animation.cancel(); } });
    element.addEventListener('keydown',function (event) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault(); show(index+(event.key === 'ArrowRight'?1:-1));
      }
    });
    function revealSelected(behavior) {
      var selected = thumbs.querySelector('[aria-pressed="true"]');
      if (!selected || !thumbs.clientWidth) return;
      var strip = thumbs.getBoundingClientRect();
      var item = selected.getBoundingClientRect();
      var left = thumbs.scrollLeft + item.left - strip.left - (thumbs.clientWidth - item.width) / 2;
      thumbs.scrollTo({left:Math.max(0,Math.min(left,thumbs.scrollWidth-thumbs.clientWidth)),
        behavior:reduced.matches ? 'instant' : behavior});
    }
    if ('ResizeObserver' in window) new ResizeObserver(function () { revealSelected('instant'); }).observe(thumbs);
    function show(value) {
      index = (value+current.length)%current.length;
      var item = current[index];
      var changed = photo.dataset.photo !== item.file;
      if (animation) animation.cancel();
      photo.dataset.photo = item.file; photo.alt = item.alt; photo.src = options.base+item.file+'.webp';
      backPhoto.src = options.base+current[(index+1)%current.length].file+'.webp';
      count.textContent = (index+1)+' / '+current.length;
      previous.disabled = next.disabled = current.length<2;
      thumbs.querySelectorAll('button').forEach(function (button,i) { button.setAttribute('aria-pressed',String(i===index)); });
      revealSelected('smooth');
      if (changed && !reduced.matches) animation = photo.animate([{opacity:.5,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:350,easing:'ease-out'});
    }
    this.setContext = function (key) {
      current = groups[key] || [pictures[key] || pictures.all];
      thumbs.replaceChildren();
      resetTilt();
      current.forEach(function (item,i) {
        var button = document.createElement('button'); button.type='button'; button.className='gallery-thumb'; button.setAttribute('aria-label','Mostrar '+item.alt);
        var image = document.createElement('img'); image.alt=''; image.src=options.base+item.file+'.webp'; image.loading='lazy'; image.width=120; image.height=85;
        button.append(image); button.addEventListener('click',function () { show(i); }); thumbs.append(button);
      });
      show(0);
    };
    this.element = element;
  };
})();
