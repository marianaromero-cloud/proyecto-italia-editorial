# Paquete de revisión — proyecto-italia-editorial

Origen: todos los archivos (sin git). Archivos de código mirados: 16. Hallazgos de reglas fijas: 11.
Las reglas son mecánicas y se equivocan: cada fragmento es una sospecha, no un defecto confirmado. Valores secretos y CUIT están enmascarados.

## Resumen
- funcion-larga (baja): 11

## Fragmentos marcados

### js/galeria-ciudades.js:1-18
- línea 1 · funcion-larga · baja: La función (anónima) tiene 102 líneas (límite 80).
- línea 3 · funcion-larga · baja: La función (anónima) tiene 99 líneas (límite 80).

```js
   1  (function () {
   2    'use strict';
   3    window.ItaliaPhotoGallery = function (options) {
   4      var photo = options.photo;
   5      var pictures = options.pictures;
   6      var extra = {
   7        'Milán':{file:'milan-galeria',alt:'Galería Vittorio Emanuele II en Milán'},
   8        'Venecia':{file:'venecia-galeria',alt:'Vista aérea de Venecia y su laguna'},
   9        'Florencia':{file:'florencia-galeria',alt:'Palazzo Vecchio en Florencia'},
  10        'Roma':{file:'roma-galeria',alt:'El Panteón de Roma'},
  11        'Nápoles':{file:'napoles-galeria',alt:'Castel dell’Ovo junto al mar en Nápoles'},
  12        'Palermo':{file:'palermo-galeria',alt:'Panorama de Palermo y su puerto'}
  13      };
  14      var groups = {
  15        all:[pictures.all,pictures['Milán'],extra['Milán'],pictures.Venecia,extra.Venecia,pictures.Florencia,extra.Florencia,pictures.Roma,extra.Roma,pictures['Nápoles'],extra['Nápoles'],pictures.Palermo,extra.Palermo],
  16        norte:[pictures.norte,extra['Milán'],pictures.Venecia,extra.Venecia,pictures['Turín']],
  17        centro:[pictures.centro,extra.Florencia,pictures.Roma,extra.Roma],
  18        sur:[pictures.sur,extra['Nápoles']],
```

### js/mapa-editorial.js:1-32
- línea 1 · funcion-larga · baja: La función (anónima) tiene 194 líneas (límite 80).
- línea 17 · funcion-larga · baja: La función (anónima) tiene 177 líneas (límite 80).

```js
   1  document.addEventListener("DOMContentLoaded", function () {
   2    var places = [
   3      {name:"Milán", region:"norte", type:"ciudades", coords:[45.4642,9.19], text:"Diseño, moda y una energía urbana contemporánea.", detail:"Capital creativa del norte, entre arquitectura, arte y diseño."},
   4      {name:"Venecia", region:"norte", type:"ciudades", coords:[45.4408,12.3155], text:"Canales, palacios y una ciudad suspendida sobre el agua.", detail:"Una ciudad única construida sobre islas y memoria marítima."},
   5      {name:"Turín", region:"norte", type:"gastronomia", coords:[45.0703,7.6869], text:"Café histórico, chocolate y cocina piamontesa.", detail:"Sabores alpinos, chocolate y una tradición cafetera elegante."},
   6      {name:"Florencia", region:"centro", type:"ciudades", coords:[43.7696,11.2558], text:"El corazón artístico del Renacimiento.", detail:"Museos, plazas y arquitectura que cambiaron la historia del arte."},
   7      {name:"Roma", region:"centro", type:"ciudades", coords:[41.9028,12.4964], text:"Historia viva, plazas monumentales y capas de civilización.", detail:"La capital italiana reúne ruinas, barrios vibrantes y vida contemporánea."},
   8      {name:"Roma", region:"centro", type:"gastronomia", coords:[41.9028,12.4964], text:"Carbonara, amatriciana y cocina romana de barrio.", detail:"Una cocina directa, popular y llena de recetas reconocibles."},
   9      {name:"Nápoles", region:"sur", type:"ciudades", coords:[40.8518,14.2681], text:"Una ciudad intensa, costera y profundamente auténtica.", detail:"El Vesubio, el mar y una identidad urbana imposible de confundir."},
  10      {name:"Nápoles", region:"sur", type:"gastronomia", coords:[40.8518,14.2681], text:"Pizza napolitana, tomate y tradición mediterránea.", detail:"La pizza como ritual, oficio y símbolo de la cocina del sur."},
  11      {name:"Palermo", region:"islas", type:"ciudades", coords:[38.1157,13.3615], text:"Cruce de culturas, mercados y arquitectura siciliana.", detail:"Sicilia concentra huellas árabes, normandas y mediterráneas."},
  12      {name:"Sicilia", region:"islas", type:"gastronomia", coords:[37.5999,14.0154], text:"Cítricos, pescados, pistacho y dulces con memoria árabe.", detail:"Una despensa insular marcada por el sol y los cruces culturales."}
  13    ];
  14    var regionCopy = {norte:{title:"Norte",text:"Alpes, lagos y ciudades de diseño: una Italia dinámica y elegante."},centro:{title:"Centro",text:"Arte, historia y una vida urbana construida sobre siglos de legado."},sur:{title:"Sur",text:"Costa, volcanes y una identidad cultural intensa y hospitalaria."},islas:{title:"Islas",text:"Sicilia y Cerdeña: paisajes mediterráneos y tradiciones propias."}};
  15  
  16    // Data and texts are prepended unchanged from mapa-italia.js by preparar-editorial.py.
  17    document.querySelectorAll('[data-mapa]').forEach(function (container) {
  18      var placesInMap = places.filter(function (place) { return place.type === container.dataset.mapa; });
  19      var section = container.closest('section');
  20      container.closest('.row').classList.add('map-layout');
  21      var listItems = section.querySelectorAll('.region-item[data-region]');
  22      var title = container.querySelector('.mapa-italia__titulo');
  23      var info = container.querySelector('.mapa-italia__texto');
  24      var initialTitle = title.textContent;
  25      var initialInfo = info.textContent;
  26      var infoPanel = container.querySelector('.mapa-italia__info');
  27      infoPanel.setAttribute('aria-live', 'polite');
  28      infoPanel.setAttribute('aria-atomic', 'true');
  29      var activeRegion = 'all';
  30      var selectedIndex = null;
  31      // These pages live in html/; resolve from the document to keep file:// and static hosting portable.
  32      var imageBase = new URL('../imgs/', location.href).href;
```

### js/mapa-interaccion.js:1-17
- línea 2 · funcion-larga · baja: La función (anónima) tiene 177 líneas (límite 80).

```js
   1    // Data and texts are prepended unchanged from mapa-italia.js by preparar-editorial.py.
   2    document.querySelectorAll('[data-mapa]').forEach(function (container) {
   3      var placesInMap = places.filter(function (place) { return place.type === container.dataset.mapa; });
   4      var section = container.closest('section');
   5      container.closest('.row').classList.add('map-layout');
   6      var listItems = section.querySelectorAll('.region-item[data-region]');
   7      var title = container.querySelector('.mapa-italia__titulo');
   8      var info = container.querySelector('.mapa-italia__texto');
   9      var initialTitle = title.textContent;
  10      var initialInfo = info.textContent;
  11      var infoPanel = container.querySelector('.mapa-italia__info');
  12      infoPanel.setAttribute('aria-live', 'polite');
  13      infoPanel.setAttribute('aria-atomic', 'true');
  14      var activeRegion = 'all';
  15      var selectedIndex = null;
  16      // These pages live in html/; resolve from the document to keep file:// and static hosting portable.
  17      var imageBase = new URL('../imgs/', location.href).href;
```

### js/torre-pisa.js:1-21
- línea 2 · funcion-larga · baja: La función (anónima) tiene 393 líneas (límite 80).
- línea 6 · funcion-larga · baja: La función iniciar tiene 382 líneas (límite 80).

```js
   1  // Adaptado del dibujo aportado por el usuario; Zdog 1.1.3 local (MIT).
   2  (function () {
   3    'use strict';
   4    const root = document.querySelector('[data-pisa]');
   5    if (!root || !window.Zdog) return;
   6    function iniciar() {
   7      if (root.dataset.pisaReady === 'true') return;
   8  
   9  const TAU = Zdog.TAU;
  10  
  11  // ---- Estilo ----
  12  const TINTA = '#17221d';
  13  const TINTA_SUAVE = '#697264';   // hiladas de piedra
  14  const PIEDRA = '#9c9284';
  15  const PASTO = '#9aae86';
  16  const PASTO_CLARO = '#c2cbad';
  17  
  18  const GRUESO = 0.45;    // cornisas
  19  const FINO = 0.3;       // columnas y arcos
  20  const DETALLE = 0.18;   // capiteles, arquivoltas, campanas, muro interior
  21  const HILADA = 0.12;    // líneas de piedra
```

### js/torre-relato.js:1-16
- línea 1 · funcion-larga · baja: La función (anónima) tiene 373 líneas (límite 80).

```js
   1  (function(){'use strict';const root=document.querySelector('[data-pisa]');if(!root||!window.ItaliaMotion)return;const motion=window.ItaliaMotion;let initialized=false;motion.visible(root,async function(){if(initialized)return;initialized=true;try{await motion.load('vendor/zdog-1.1.3.min.js');const Lab={css:function(token){const colors={'--ink':'#073f31','--muted':'#79816e','--verde':'#0e6b4d','--rosso':'#b43629','--rule':'#c9c8b6'};return colors[token];}};
   2  
   3  // =============== TORRE (Zdog, construida por niveles) ===============
   4  const TAU = Zdog.TAU;
   5  const GRUESO = 0.45, FINO = 0.3, DETALLE = 0.18, HILADA = 0.12;
   6  
   7  const svg = root.querySelector('.pisa');
   8  const illo = new Zdog.Illustration({ element: svg, zoom: 4.4, rotate: { x: -TAU / 24 } });
   9  const escena = new Zdog.Anchor({ addTo: illo, translate: { y: 56 } });
  10  const torre = new Zdog.Anchor({ addTo: escena });
  11  
  12  const ROT_INICIAL = -0.35;
  13  const FRENTE = Math.PI / 2 - ROT_INICIAL;
  14  
  15  // Cada forma recuerda a qué nivel pertenece y qué color del tema usa
  16  const formas = [];
```

### js/trazos-italia.js:1-19
- línea 1 · funcion-larga · baja: La función (anónima) tiene 113 líneas (límite 80).
- línea 4 · funcion-larga · baja: La función (anónima) tiene 83 líneas (límite 80).

```js
   1  (function () {
   2    'use strict';
   3    var motion = window.ItaliaMotion;
   4    document.querySelectorAll('[data-ink]').forEach(function (section) {
   5      var drawing = section.querySelector('svg');
   6      var replay = section.querySelector('[data-ink-replay]');
   7      if (section.hasAttribute('data-ink-scroll')) {
   8        var scrollInstance = null, loading = false, inside = false;
   9        var life = section.dataset.inkLife === 'coliseo' && window.ItaliaInkLife ? new ItaliaInkLife(section) : null;
  10        function resetScrollDrawing() {
  11          if (life) life.stop();
  12          if (scrollInstance) {
  13            if (motion.reduced.matches) scrollInstance.stop().finish();
  14            else scrollInstance.stop().reset();
  15          }
  16          section.classList.toggle('ink-waiting', !motion.reduced.matches);
  17        }
  18        async function playScrollDrawing() {
  19          if (motion.reduced.matches || !inside || document.hidden || loading) return;
```

### js/venecia-liquida.js:1-16
- línea 1 · funcion-larga · baja: La función (anónima) tiene 84 líneas (límite 80).

```js
   1  (function () {
   2    'use strict';
   3    var motion = window.ItaliaMotion;
   4    document.querySelectorAll('[data-liquid]').forEach(function (section) {
   5      var stage = section.querySelector('[data-liquid-stage]');
   6      var photo = stage.querySelector('img');
   7      var buttons = Array.from(section.querySelectorAll('[data-liquid-time]'));
   8      var urls = [new URL('imgs/venecia.webp',motion.base).href, new URL('imgs/venecia-noche-ia.webp',motion.base).href];
   9      var renderer, uniforms, scene, camera, geometry, material, textures = [];
  10      var current = 0, target = 0, frame = 0, visible = false, ready = false, loading = false;
  11      var resizeObserver;
  12      function draw() { if (renderer) renderer.render(scene,camera); }
  13      function finish() {
  14        cancelAnimationFrame(frame); frame = 0; current = target;
  15        if (uniforms) { uniforms.progress.value = target; draw(); }
  16        stage.dataset.liquidAnimating = 'false';
```

## Instrucciones para el revisor

Sos el revisor. Respondé en una sola vuelta, sin pedir más contexto ni preguntar nada.
- Máximo 5 objeciones, solo las que sean un defecto real (seguridad, datos, caídas). Descartá los falsos positivos sin mencionarlos.
- Cada objeción en este formato: `archivo:línea` · gravedad (crítica / alta / media / baja) · qué está mal en una frase · corrección propuesta concreta (el cambio, no un consejo general).
- Ordenalas de más a menos grave. Si no hay ninguna objeción válida, respondé "Sin objeciones" y nada más.
- No reescribas archivos enteros ni propongas refactors que no corrijan una objeción.
