  // Data and texts are prepended unchanged from mapa-italia.js by preparar-editorial.py.
  document.querySelectorAll('[data-mapa]').forEach(function (container) {
    var placesInMap = places.filter(function (place) { return place.type === container.dataset.mapa; });
    var section = container.closest('section');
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
      button.textContent = names[key]; button.setAttribute('aria-pressed', String(key === 'all'));
      button.classList.toggle('is-active', key === 'all');
      button.addEventListener('click', function () { setRegion(key); });
      filterBar.append(button);
    });
    container.insertBefore(filterBar, infoPanel);
    var placeBar = document.createElement('div');
    placeBar.className = 'map-places';
    placeBar.setAttribute('role', 'group');
    placeBar.setAttribute('aria-label', 'Lugares del mapa');
    var placeButtons = placesInMap.map(function (place, index) {
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'place-button'; button.textContent = place.name;
      button.dataset.place = index;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', function () { selectPlace(index); });
      placeBar.append(button);
      return button;
    });
    container.insertBefore(placeBar, infoPanel);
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
      placeButtons.forEach(function (button, index) {
        button.hidden = activeRegion !== 'all' && placesInMap[index].region !== activeRegion;
        button.setAttribute('aria-pressed', String(index === selectedIndex));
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
      paintState();
    }
    function selectPlace(index) {
      var place = placesInMap[index];
      if (!place) return;
      // Selecting a visible place leaves the active filter intact.
      selectedIndex = index; title.textContent = place.name; info.textContent = place.detail;
      paintState();
    }
    listItems.forEach(function (item) {
      item.tabIndex = 0; item.setAttribute('role', 'button'); item.setAttribute('aria-pressed','false');
      item.addEventListener('click', function () { setRegion(item.dataset.region); });
      item.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); item.click(); }
      });
    });
    if (window.jsVectorMap) {
      try {
        host.hidden = false;
        new jsVectorMap({
          selector:host, map:'italy', backgroundColor:'transparent', zoomButtons:false, zoomOnScroll:false, draggable:false,
          markers:placesInMap.map(function (p) { return {name:p.name,coords:p.coords}; }),
          labels:{markers:{render:function (index, marker) { return marker.name; }}},
          markerLabelStyle:{initial:{fill:'#17221d',fontSize:12,fontFamily:'Montserrat',fontWeight:600}},
          regionStyle:{initial:{fill:'#c3d1bd',stroke:'#f7f4ed',strokeWidth:1.5},hover:{fill:'#759c81'}},
          markerStyle:{initial:{fill:'#b43629',stroke:'#f7f4ed',strokeWidth:3,r:7},hover:{fill:'#073f31',r:9}}
        });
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
        // Region and place buttons remain available if the map library fails.
      }
    }
    paintState();
  });
});
