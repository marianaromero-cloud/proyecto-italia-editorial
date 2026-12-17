(function () {
  'use strict';
  // Native scene loops run only while the drawing is visible and motion is allowed.
  window.ItaliaInkLife = function (section) {
    var svg=section.querySelector('svg');
    var animations=[];
    function part(name){return svg.querySelector('[data-ink-part="'+name+'"]');}
    function animate(name,frames,options,origin){
      var element=part(name);if(!element)return;
      element.style.transformBox='fill-box';element.style.transformOrigin=origin||'50% 50%';
      animations.push(element.animate(frames,Object.assign({fill:'forwards',easing:'ease-in-out',iterations:Infinity},options)));
    }
    function cross(names,base,speed,reverse){
      var left=-500,right=1260,distance=right-left;
      var from=reverse?right-base:left-base,to=reverse?left-base:right-base;
      var elapsed=reverse?(right-base)/speed:(base-left)/speed;
      names.forEach(function(name){animate(name,[{transform:'translateX('+from+'px)'},{transform:'translateX('+to+'px)'}],{duration:distance/speed*1000,delay:-elapsed*1000,easing:'linear'});});
    }
    function stop(){animations.forEach(function(animation){animation.cancel();});animations=[];svg.classList.remove('con-relleno');section.dataset.lifeReady='false';}
    function start(){
      stop();
      if(window.ItaliaMotion.reduced.matches||document.hidden)return;
      svg.classList.add('con-relleno');section.dataset.lifeReady='true';
      cross(['walk-mother','walk-child'],-10,60,false);
      cross(['walk-man','walk-woman'],360,60,false);
      cross(['scooter'],950,120,true);
      ['mother','child','man','woman'].forEach(function(person){
        [1,2].forEach(function(leg){var angle=leg===1?14:-14;animate(person+'-leg-'+leg,[{transform:'rotate('+(-angle)+'deg)'},{transform:'rotate('+angle+'deg)'},{transform:'rotate('+(-angle)+'deg)'}],{duration:600},'50% 0%');});
      });
      ['mother-arm','man-arm','woman-arm'].forEach(function(name){animate(name,[{transform:'rotate(-8deg)'},{transform:'rotate(8deg)'},{transform:'rotate(-8deg)'}],{duration:700},'50% 0%');});
      ['wheel-left','wheel-right'].forEach(function(name){animate(name,[{transform:'rotate(0)'},{transform:'rotate(-360deg)'}],{duration:600,easing:'linear'});});
      ['pine-left','pine-right'].forEach(function(name){animate(name,[{transform:'rotate(-.6deg)'},{transform:'rotate(.6deg)'},{transform:'rotate(-.6deg)'}],{duration:2100},'50% 100%');});
      ['pigeon-left','pigeon-right'].forEach(function(name){animate(name,[{transform:'rotate(0)'},{transform:'rotate(12deg)'},{transform:'rotate(0)'}],{duration:950,delay:200},'60% 100%');});
      animate('flash',[{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:350,delay:1000,iterations:1});
      animate('spear',[{transform:'translateY(0)'},{transform:'translateY(-8px)',offset:.2},{transform:'translateY(0)',offset:.35},{transform:'translateY(0)'}],{duration:3500,delay:400});
      animate('dust',[{opacity:0},{opacity:.8,offset:.4},{opacity:0,offset:.5},{opacity:0}],{duration:3500,delay:400});
    }
    return {start:start,stop:stop};
  };
})();
