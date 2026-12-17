(function () {
  'use strict';
  var motion = window.ItaliaMotion;
  document.querySelectorAll('[data-liquid]').forEach(function (section) {
    var stage = section.querySelector('[data-liquid-stage]');
    var photo = stage.querySelector('img');
    var buttons = Array.from(section.querySelectorAll('[data-liquid-time]'));
    var urls = [new URL('imgs/venecia.webp',motion.base).href, new URL('imgs/venecia-noche-ia.webp',motion.base).href];
    var renderer, uniforms, scene, camera, geometry, material, textures = [];
    var current = 0, target = 0, frame = 0, visible = false, ready = false, loading = false;
    var resizeObserver;
    function draw() { if (renderer) renderer.render(scene,camera); }
    function finish() {
      cancelAnimationFrame(frame); frame = 0; current = target;
      if (uniforms) { uniforms.progress.value = target; draw(); }
      stage.dataset.liquidAnimating = 'false';
    }
    function resize() {
      if (!renderer) return;
      var width = stage.clientWidth, height = stage.clientHeight;
      renderer.setSize(width,height,false);
      var ratio = width/height, imageRatio = 1.5;
      uniforms.cover.value.set(Math.min(1,ratio/imageRatio),Math.min(1,imageRatio/ratio));
      draw();
    }
    function select(value) {
      target = value;
      photo.src = urls[value];
      var label = 'El Gran Canal y Santa María della Salute ' + (value ? 'en una recreación nocturna' : 'de día');
      photo.alt = label; stage.setAttribute('aria-label',label);
      buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(Number(button.dataset.liquidTime)===value)); });
      if (!ready || motion.reduced.matches || !visible || document.hidden) { finish(); return; }
      cancelAnimationFrame(frame);
      var start = performance.now(), from = current;
      stage.dataset.liquidAnimating = 'true';
      function tick(now) {
        var t = Math.min(1,(now-start)/1250);
        current = from+(target-from)*(t*t*(3-2*t));
        uniforms.progress.value=current;
        uniforms.time.value=now*.001;
        draw();
        if(t<1) frame=requestAnimationFrame(tick);
        else { frame=0;stage.dataset.liquidAnimating='false'; }
      }
      frame=requestAnimationFrame(tick);
    }
    async function initialize() {
      if (ready || loading || motion.reduced.matches) return;
      loading = true;
      try {
        await motion.load('vendor/three-0.134.min.js');
        if (motion.reduced.matches || !visible) return;
        renderer = new THREE.WebGLRenderer({alpha:false,antialias:false,powerPreference:'low-power'});
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
        renderer.domElement.setAttribute('aria-hidden','true');
        var loader = new THREE.TextureLoader();
        textures = await Promise.all(urls.map(function(url){return new Promise(function(resolve,reject){loader.load(url,resolve,undefined,reject);});}));
        textures.forEach(function(texture){texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;});
        uniforms={day:{value:textures[0]},night:{value:textures[1]},progress:{value:target},time:{value:0},cover:{value:new THREE.Vector2(1,1)}};
        material=new THREE.ShaderMaterial({uniforms:uniforms,
          vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader:'precision mediump float;varying vec2 vUv;uniform sampler2D day;uniform sampler2D night;uniform float progress;uniform float time;uniform vec2 cover;void main(){vec2 uv=(vUv-.5)*cover+.5;float strength=sin(progress*3.14159265);float ripple=sin(uv.y*18.+sin(uv.x*11.+time)*1.7+time*1.1);float ripple2=cos(uv.x*14.-uv.y*8.+time*.7);vec2 flow=vec2(ripple,ripple2)*.052*strength;vec4 a=texture2D(day,clamp(uv+flow*progress,.001,.999));vec4 b=texture2D(night,clamp(uv-flow*(1.-progress),.001,.999));float blend=clamp(progress+ripple*strength*.11,0.,1.);gl_FragColor=mix(a,b,blend);}'
        });
        geometry=new THREE.PlaneGeometry(2,2);
        scene=new THREE.Scene();scene.add(new THREE.Mesh(geometry,material));
        camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
        stage.append(renderer.domElement);
        resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);
        ready=true;current=target;resize();
        stage.dataset.liquidReady='true';
        renderer.domElement.addEventListener('webglcontextlost',function(event){event.preventDefault();cancelAnimationFrame(frame);frame=0;stage.dataset.liquidReady='false';ready=false;});
      } catch (_) {
        stage.dataset.liquidReady='false';
        if(renderer){renderer.dispose();renderer.domElement.remove();renderer=null;}
        textures.forEach(function(texture){texture.dispose();});
      } finally { loading=false; }
    }
    buttons.forEach(function(button){button.hidden=false;button.addEventListener('click',function(){select(Number(button.dataset.liquidTime));});});
    new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;if(visible){initialize();if(ready)resize();}else finish();},{rootMargin:'100px'}).observe(stage);
    motion.reduced.addEventListener('change',function(){if(motion.reduced.matches)finish();else if(visible)initialize();});
    document.addEventListener('visibilitychange',function(){if(document.hidden)finish();});
    window.addEventListener('pagehide',function(){finish();if(resizeObserver)resizeObserver.disconnect();textures.forEach(function(texture){texture.dispose();});if(geometry)geometry.dispose();if(material)material.dispose();if(renderer)renderer.dispose();});
  });
})();
