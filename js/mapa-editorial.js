document.addEventListener("DOMContentLoaded", function () {
  var places = [
    {name:"Milán", region:"norte", type:"ciudades", coords:[45.4642,9.19], text:"Diseño, moda y una energía urbana contemporánea.", detail:"Capital creativa del norte, entre arquitectura, arte y diseño."},
    {name:"Venecia", region:"norte", type:"ciudades", coords:[45.4408,12.3155], text:"Canales, palacios y una ciudad suspendida sobre el agua.", detail:"Una ciudad única construida sobre islas y memoria marítima."},
    {name:"Turín", region:"norte", type:"gastronomia", coords:[45.0703,7.6869], text:"Café histórico, chocolate y cocina piamontesa.", detail:"Sabores alpinos, chocolate y una tradición cafetera elegante."},
    {name:"Florencia", region:"centro", type:"ciudades", coords:[43.7696,11.2558], text:"El corazón artístico del Renacimiento.", detail:"Museos, plazas y arquitectura que cambiaron la historia del arte."},
    {name:"Roma", region:"centro", type:"ciudades", coords:[41.9028,12.4964], text:"Historia viva, plazas monumentales y capas de civilización.", detail:"La capital italiana reúne ruinas, barrios vibrantes y vida contemporánea."},
    {name:"Roma", region:"centro", type:"gastronomia", coords:[41.9028,12.4964], text:"Carbonara, amatriciana y cocina romana de barrio.", detail:"Una cocina directa, popular y llena de recetas reconocibles."},
    {name:"Nápoles", region:"sur", type:"ciudades", coords:[40.8518,14.2681], text:"Una ciudad intensa, costera y profundamente auténtica.", detail:"El Vesubio, el mar y una identidad urbana imposible de confundir."},
    {name:"Nápoles", region:"sur", type:"gastronomia", coords:[40.8518,14.2681], text:"Pizza napolitana, tomate y tradición mediterránea.", detail:"La pizza como ritual, oficio y símbolo de la cocina del sur."},
    {name:"Palermo", region:"islas", type:"ciudades", coords:[38.1157,13.3615], text:"Cruce de culturas, mercados y arquitectura siciliana.", detail:"Sicilia concentra huellas árabes, normandas y mediterráneas."},
    {name:"Sicilia", region:"islas", type:"gastronomia", coords:[37.5999,14.0154], text:"Cítricos, pescados, pistacho y dulces con memoria árabe.", detail:"Una despensa insular marcada por el sol y los cruces culturales."}
  ];
  var regionCopy = {norte:{title:"Norte",text:"Alpes, lagos y ciudades de diseño: una Italia dinámica y elegante."},centro:{title:"Centro",text:"Arte, historia y una vida urbana construida sobre siglos de legado."},sur:{title:"Sur",text:"Costa, volcanes y una identidad cultural intensa y hospitalaria."},islas:{title:"Islas",text:"Sicilia y Cerdeña: paisajes mediterráneos y tradiciones propias."}};

  // Data and texts are prepended unchanged from mapa-italia.js by preparar-editorial.py.
  document.querySelectorAll('[data-mapa]').forEach(function (container) {
    var placesInMap = places.filter(function (place) { return place.type === container.dataset.mapa; });
    var section = container.closest('section');
    container.closest('.row').classList.add('map-layout');
    var listItems = section.querySelectorAll('.region-item[data-region]');
    var title = container.querySelector('.mapa-italia__titulo');
    var info = container.querySelector('.mapa-italia__texto');
    var initialTitle = title.textContent;
    var initialInfo = info.textContent;
    var infoPanel = container.querySelector('.mapa-italia__info');
    infoPanel.setAttribute('aria-live', 'polite');
    infoPanel.setAttribute('aria-atomic', 'true');
    var activeRegion = 'all';
    var selectedIndex = null;
    // These pages live in html/; resolve from the document to keep file:// and static hosting portable.
    var imageBase = new URL('../imgs/', location.href).href;
    var pictures = {
      all:{file:'costa',alt:'Casas de Cinque Terre junto al mar'},
      norte:{file:'milan',alt:'Catedral de Milán, en el norte de Italia'},
      centro:{file:'florencia',alt:'Catedral de Florencia, en el centro de Italia'},
      sur:{file:'napoles',alt:'Panorama de Nápoles con su bahía y el Vesubio',author:'Richard Nevell',source:'Napoli_-_Maschio_Angioino_-_202209302342_3.jpg'},
      islas:{file:'palermo',alt:'Arquitectura barroca en Palermo, Sicilia',author:'Tango7174',source:'Sicilia_Palermo5_tango7174.jpg'},
      'Milán':{file:'milan',alt:'Catedral de Milán'},
      'Venecia':{file:'venecia',alt:'El Gran Canal de Venecia'},
      'Florencia':{file:'florencia',alt:'Catedral de Florencia'},
      'Roma':{file:'roma',alt:'El Coliseo de Roma'},
      'Turín':{file:'turin',alt:'Piazza Castello en Turín',author:'Zairon',source:'Torino_Piazza_Castello_11.jpg'}
    };
    pictures['Nápoles'] = pictures.sur;
    pictures.Palermo = pictures.islas;
    pictures.Sicilia = pictures.islas;
    var originalList = section.querySelector('.region-list');
    var detail = document.createElement('figure');
    detail.className = 'map-detail';
    var photo = document.createElement('img');
    photo.className = 'map-detail__image';
    photo.width = 1200; photo.height = 1000; photo.loading = 'lazy'; photo.decoding = 'async';
    var caption = document.createElement('figcaption');
    caption.className = 'map-detail__caption';
    var hint = infoPanel.querySelector('.mapa-italia__hint');
    if (hint) container.append(hint);
    caption.append(infoPanel);
    var gallery = new ItaliaPhotoGallery({photo:photo,pictures:pictures,base:imageBase});
    detail.append(gallery.element, caption);
    if (originalList) {
      originalList.hidden = true;
      originalList.parentElement.classList.add('map-detail-column');
      originalList.before(detail);
    }
    function updatePicture(key) {
      gallery.setContext(key);
    }
    var staticMap = container.querySelector('.map-static');
    var host = document.createElement('div');
    host.className = 'vector-map';
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', 'Mapa interactivo de Italia');
    host.hidden = true;
    container.prepend(host);
    var filterBar = document.createElement('div');
    filterBar.className = 'mapa-italia__filters';
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', 'Filtrar por zona');
    var names = { all:'Todas', norte:'Norte', centro:'Centro', sur:'Sur', islas:'Islas' };
    Object.keys(names).forEach(function (key) {
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'map-filter'; button.dataset.filter = key;
      var indicator = document.createElement('span');
      indicator.className = 'map-filter__indicator'; indicator.setAttribute('aria-hidden','true');
      button.append(indicator, document.createTextNode(names[key])); button.setAttribute('aria-pressed', String(key === 'all'));
      button.classList.toggle('is-active', key === 'all');
      button.addEventListener('click', function () { setRegion(key); });
      filterBar.append(button);
    });
    container.insertBefore(filterBar, host);
    var macroRegions = {
      norte:['IT-21','IT-23','IT-25','IT-32','IT-34','IT-36','IT-42','IT-45'],
      centro:['IT-52','IT-55','IT-57','IT-62'],
      sur:['IT-65','IT-67','IT-72','IT-75','IT-77','IT-78'],
      islas:['IT-82','IT-88']
    };
    function paintState() {
      host.querySelectorAll('.jsvmap-marker, .jsvmap-marker-label').forEach(function (node) {
        var index = Number(node.getAttribute('data-index'));
        var place = placesInMap[index];
        if (!place) return;
        var shown = activeRegion === 'all' || place.region === activeRegion;
        node.style.display = shown ? '' : 'none';
        if (node.classList.contains('jsvmap-marker')) {
          node.setAttribute('tabindex', shown ? '0' : '-1');
          node.setAttribute('aria-hidden', String(!shown));
          node.setAttribute('aria-pressed', String(index === selectedIndex));
          node.setAttribute('fill', index === selectedIndex ? '#073f31' : '#b43629');
        }
      });
      host.querySelectorAll('.jsvmap-region').forEach(function (node) {
        var code = node.getAttribute('data-code');
        node.style.fill = activeRegion !== 'all' && macroRegions[activeRegion].includes(code) ? '#759c81' : '#c3d1bd';
      });
      listItems.forEach(function (item) {
        var active = item.dataset.region === activeRegion;
        item.classList.toggle('is-active', active); item.setAttribute('aria-pressed', String(active));
      });
      filterBar.querySelectorAll('button').forEach(function (button) {
        var active = button.dataset.filter === activeRegion;
        button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active));
      });
    }
    function setRegion(region) {
      activeRegion = region; selectedIndex = null;
      if (region === 'all') { title.textContent = initialTitle; info.textContent = initialInfo; }
      else { title.textContent = regionCopy[region].title; info.textContent = regionCopy[region].text; }
      updatePicture(region);
      paintState();
    }
    function selectPlace(index) {
      var place = placesInMap[index];
      if (!place) return;
      // Selecting a visible place leaves the active filter intact.
      selectedIndex = index; title.textContent = place.name; info.textContent = place.detail;
      updatePicture(place.name);
      paintState();
    }
    if (window.jsVectorMap) {
      try {
        host.hidden = false;
        var map = new jsVectorMap({
          selector:host, map:'italy', backgroundColor:'transparent', zoomButtons:false, zoomOnScroll:false, draggable:false,
          markers:placesInMap.map(function (p) { return {name:p.name,coords:p.coords}; }),
          labels:{markers:{render:function (index, marker) { return marker.name; }}},
          markerLabelStyle:{initial:{fill:'#17221d',fontSize:12,fontFamily:'Montserrat',fontWeight:600}},
          regionStyle:{initial:{fill:'#c3d1bd',stroke:'#f7f4ed',strokeWidth:1.5},hover:{fill:'#759c81'}},
          markerStyle:{initial:{fill:'#b43629',stroke:'#f7f4ed',strokeWidth:3,r:7},hover:{fill:'#073f31',r:9}}
        });
        // This library version does not resize itself when its column changes width.
        if ('ResizeObserver' in window) {
          var mapWidth = 0;
          var mapHeight = 0;
          new ResizeObserver(function () {
            if (host.clientWidth !== mapWidth || host.clientHeight !== mapHeight) {
              mapWidth = host.clientWidth; mapHeight = host.clientHeight;
              map.updateSize();
            }
          }).observe(host);
        }
        if (staticMap) staticMap.hidden = true;
        // In 1.2.0 the library gives labels and circles the same marker class.
        host.querySelectorAll('text.jsvmap-marker').forEach(function (label) {
          label.classList.remove('jsvmap-marker'); label.classList.add('jsvmap-marker-label');
          label.setAttribute('aria-hidden','true'); label.style.pointerEvents = 'none';
        });
        host.querySelectorAll('.jsvmap-marker').forEach(function (marker) {
          var index = Number(marker.getAttribute('data-index'));
          marker.setAttribute('role','button');
          marker.setAttribute('aria-label',placesInMap[index].name);
          marker.setAttribute('tabindex','0');
          marker.addEventListener('click',function () { selectPlace(index); });
          marker.addEventListener('keydown',function (event) {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPlace(index); }
          });
        });
        host.querySelectorAll('.jsvmap-region').forEach(function (region) {
          region.addEventListener('click',function () {
            var code = region.getAttribute('data-code');
            var macro = Object.keys(macroRegions).find(function (key) { return macroRegions[key].includes(code); });
            if (macro) setRegion(macro);
          });
        });
      } catch (error) {
        host.hidden = true;
        if (staticMap) staticMap.hidden = false;
        // Zone buttons and contextual images remain available if the map library fails.
      }
    }
    updatePicture('all');
    paintState();
  });
});
