from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
source=root/'evidencia/pisa-preview.html'
scripts=re.findall(r'<script\b[^>]*>(.*?)</script>',source.read_text(encoding='utf-8'),re.S)
assert len(scripts)==2
(root/'vendor/zdog-1.1.3.min.js').write_text(scripts[0].strip()+'\n',encoding='utf-8')
model=scripts[1].split('// Solo gira cuando la arrastrás')[0]
model=model.replace("const TINTA = '#2b2b2b';", "const TINTA = '#17221d';")
model=model.replace("const TINTA_SUAVE = '#8d857a';", "const TINTA_SUAVE = '#697264';")
model=model.replace("document.querySelector('.pisa')", "root.querySelector('.pisa')")
model=model.replace("['#1f8a4c', '#b9b2a4', '#c8323b']", "['#0e6b4d', '#ffffff', '#b43629']")
model=model.replace('width: 2.6, height: 6, stroke: GRUESO, color,', 'width: 2.6, height: 6, fill: true, stroke: GRUESO, color,')
interaction=(root/'evidencia/pisa-interaccion.js').read_text(encoding='utf-8')
prefix="""// Adaptado del dibujo aportado por el usuario; Zdog 1.1.3 local (MIT).
(function () {
  'use strict';
  const root = document.querySelector('[data-pisa]');
  if (!root || !window.Zdog) return;
  function iniciar() {
    if (root.dataset.pisaReady === 'true') return;
"""
suffix="""
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); iniciar(); }
    }, {rootMargin:'250px'});
    observer.observe(root);
  } else iniciar();
})();
"""
(root/'js/torre-pisa.js').write_text(prefix+model+interaction+suffix,encoding='utf-8')
print('Motor local preservado y dibujo adaptado: inicialización diferida y render solo al interactuar.')
