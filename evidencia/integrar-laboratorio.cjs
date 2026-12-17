/* Rebuild the approved lab adaptations without modifying the source laboratory. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {chromium} = require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const root = path.resolve(__dirname, '..');
const lab = path.resolve(root, '../../laboratorio-italia');
const read = file => fs.readFileSync(path.join(lab, file), 'utf8');
const write = (file, text) => fs.writeFileSync(path.join(root, file), text);
const inline = file => [...read(file).matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
async function main() {
  const browser = await chromium.launch({headless:true, channel:'msedge'});
  const page = await browser.newPage();
  for (const [file, id, marker, output, viewBox] of [
    ['coliseo-vivus.html','coliseo','// ---------- Movimiento','coliseo-tinta','-360 50 1460 625'],
    ['titulos-dibujo.html','paisaje','// ---------- Animaciones','toscana-tinta','0 0 1000 460']
  ]) {
    await page.setContent(`<svg id="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"></svg>`);
    let builder = inline(file).split(marker)[0].replace(/^gsap\.registerPlugin.*$/m,'');
    if (id === 'coliseo') {
      const supplied = fs.readFileSync(path.join(root,'evidencia/fuentes/coliseo-plaza.html'),'utf8');
      builder = [...supplied.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1].split(marker)[0];
      builder += `\nconst parts={'walk-mother':mama.mov,'walk-child':nene.mov,'walk-man':el.mov,'walk-woman':ella.mov,'scooter':moto.mov,'mother-leg-1':mamaP1.g,'mother-leg-2':mamaP2.g,'child-leg-1':neneP1.g,'child-leg-2':neneP2.g,'man-leg-1':elP1.g,'man-leg-2':elP2.g,'woman-leg-1':ellaP1.g,'woman-leg-2':ellaP2.g,'mother-arm':mamaBrazo.g,'man-arm':elBrazo.g,'woman-arm':ellaBrazo.g,'wheel-left':ruedas[0],'wheel-right':ruedas[1],'pilot':piloto.g,'pine-left':copas[0],'pine-right':copas[1],'pigeon-left':palomas[0],'pigeon-right':palomas[1],'spear':lanza.g,'flash':flash,'dust':golpe,'centurion':centurion.mov};Object.entries(parts).forEach(([name,element])=>element.setAttribute('data-ink-part',name));`;
    }
    await page.evaluate(code => { new Function(code)(); }, builder);
    const svg = await page.locator('svg').evaluate(el => el.outerHTML);
    write('imgs/' + output + '.svg', svg);
    const isRome = id === 'coliseo';
    const title = isRome ? 'La historia también se dibuja' : 'El arte de mirar el paisaje';
    const copy = isRome ? 'Arcos, columnas y siglos de historia. Una mirada a la arquitectura que todavía define a Roma.' : 'Colinas, cipreses y caminos que se pierden entre viñedos. La Toscana, contada con unos pocos trazos.';
    write('evidencia/' + output + '.html', `<section class="viva-section" data-ink data-ink-scroll ${isRome ? 'data-ink-type="sync" data-ink-duration="120" data-ink-life="coliseo"' : ''} aria-labelledby="${output}-title"><div class="container">
      <p class="viva-eyebrow">${isRome ? 'Roma · Memoria en piedra' : 'Toscana · Un paisaje cultural'}</p>
      <div class="viva-heading"><h2 id="${output}-title">${title}</h2><p>${copy}</p></div>
      <div class="ink-panel">${svg.replace('id="'+id+'"', 'id="'+output+'" role="img" aria-label="'+(isRome?'Lámina del Coliseo de Roma con el Arco de Constantino, pinos, personas, una motoneta y palomas':'Ilustración de colinas, viñedos, cipreses y una casa de la Toscana')+'"')}
    <div class="ink-footer"><p><em>${isRome?'Colosseo, Roma':'Val d’Orcia, Toscana'}</em></p></div></div>
      </div></section>`);
  }
  await browser.close();
  const context = {window:{}};
  vm.runInNewContext(read('escenas.js'), context);
  const Escenas = context.window.Escenas;
  const postalData = [
    ['positano','Positano','Costiera Amalfitana'],['venezia','Venecia','Veneto'],['dolomiti','Dolomitas','Trentino-Alto Adige']
  ];
  const postals = postalData.map(([scene, city, region]) => {
    const night = Escenas[scene](true);
    const layers = Escenas[scene](false).map((layer, i) => `<div class="postal-layer" data-atropos-offset="${layer.offset}">${layer.svg}<div class="postal-layer night" style="inset:0">${night[i].svg}</div></div>`).join('');
    return `<div class="postal-depth" role="img" aria-label="Postal ilustrada de ${city}"><div class="atropos-scale"><div class="atropos-rotate"><div class="atropos-inner">${layers}<div class="postal-label" data-atropos-offset="8"><span>${region}</span><h3>${city}</h3></div></div></div></div></div>`;
  }).join('');
  write('evidencia/postales-italia.html', `<section class="viva-section" data-postales aria-labelledby="postales-title"><div class="container"><p class="viva-eyebrow">Saluti dall’Italia</p><div class="viva-heading"><h2 id="postales-title">Un país, muchas perspectivas</h2><p>Del Mediterráneo a los Alpes, cada paisaje cuenta otra Italia. Acercate a estas postales y descubrí sus planos.</p></div><div class="postals-bar"><p>Tres paisajes para mirar de cerca.</p><div class="postal-buttons" role="group" aria-label="Luz de las postales"><button type="button" class="viva-button" data-postal-time="day" aria-pressed="true" hidden>Día</button><button type="button" class="viva-button" data-postal-time="night" aria-pressed="false" hidden>Noche</button></div></div><div class="postals-grid">${postals}</div></div></section>`);
  write('evidencia/venecia-liquida.html', `<section class="liquid-story" data-liquid aria-labelledby="venecia-luz-title"><div class="container"><p class="viva-eyebrow">Venecia · La misma vista, otra luz</p><div class="viva-heading"><h2 id="venecia-luz-title">Cuando el canal cambia de luz</h2><p>La arquitectura permanece. El cielo y los reflejos transforman la forma de mirar la ciudad.</p></div><div class="liquid-scene" role="img" aria-label="El Gran Canal de Venecia durante el día" data-liquid-stage><img src="../imgs/venecia.webp" alt="El Gran Canal y Santa María della Salute de día" width="1200" height="800" loading="lazy"></div><div class="liquid-caption"><div><span class="liquid-label">Venezia</span><p>Santa María della Salute · Gran Canal</p></div><div class="liquid-controls" role="group" aria-label="Cambiar la luz de Venecia"><button type="button" class="viva-button" data-liquid-time="0" aria-pressed="true" hidden>Día</button><button type="button" class="viva-button" data-liquid-time="1" aria-pressed="false" hidden>Noche</button></div></div></div></section>`);
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const moon = '<path d="M20.5 13.1A8.5 8.5 0 0 1 10.9 3.5a8.5 8.5 0 1 0 9.6 9.6Z"/>';
  for (const file of ['postales-italia.html','venecia-liquida.html']) {
    const target = path.join(root,'evidencia',file);
    const html = fs.readFileSync(target,'utf8').replace(/<button([^>]*data-(?:postal|liquid)-time="(?:day|night|0|1)"[^>]*)>(Día|Noche)<\/button>/g, (_,attributes,label) => {
      const day = label === 'Día';
      attributes = attributes.replace('class="viva-button"','class="viva-button light-icon"');
      return `<button${attributes} aria-label="${day?'Ver de día':'Ver de noche'}" title="${label}"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${day?sun:moon}</svg></button>`;
    });
    fs.writeFileSync(target,html);
  }
  const liquidTemplate = path.join(root,'evidencia/venecia-liquida.html');
  fs.writeFileSync(liquidTemplate,fs.readFileSync(liquidTemplate,'utf8').replace('</div></section>','<p class="liquid-source">Vista nocturna recreada con IA a partir de la fotografía diurna.</p></div></section>'));
  // Keep the lab's detailed level geometry, replace its global smooth-scroll machinery.
  let tower = inline('scroll-torre.html').split('// =============== SCROLL')[0];
  tower = tower.replace("document.querySelector('#torre')", "root.querySelector('.pisa')").replace("document.querySelector('#anio')", "root.querySelector('[data-pisa-year]')");
  tower = tower.replace('const rot = ROT_INICIAL + p * TAU;', 'const rot = ROT_INICIAL + p * TAU * .45 + manualRotation;');
  tower = tower.replace('function dibujarTorre(p) {', 'let manualRotation = 0;\nfunction dibujarTorre(p) {\n  root.dataset.progress = p.toFixed(3);');
  tower = tower.replace(/const PISOS = .*?;/, 'const PISOS = [[0, 1], [0.25, 3], [0.5, 6], [0.75, 8], [1, 8]];');
  tower = tower.replace('const pisos = Math.floor(interp(p, PISOS) + 1e-6);', 'const avancePisos = interp(p, PISOS);\n  const pisos = Math.ceil(avancePisos);\n  root.dataset.pisaFloors = avancePisos.toFixed(2);');
  tower = tower.replace('illo.updateRenderGraph();', `illo.updateRenderGraph();
  for (const f of formas) {
    if (f.shape.svgElement) {
      const opacity = f.nivel < 0 ? 1 : Math.max(0, Math.min(1, avancePisos - f.nivel));
      f.shape.svgElement.setAttribute('opacity', opacity.toFixed(3));
    }
  }`);
  tower = tower.replace('const anio = String(Math.round(interp(p, ANIOS)));', "const anio = ['1173','1178','1272','1372','2001'][Math.min(4,Math.round(p*4))];");
  tower = tower.replace("Lab.onThemeChange(() => {", "/* Palette is fixed to the approved cream identity. */\nfunction refreshColors() {").replace('  dibujarTorre(ultimoP);\n});', '  dibujarTorre(ultimoP);\n}');
  const tail = fs.readFileSync(path.join(root,'evidencia/pisa-relato-interaccion.js'),'utf8');
  write('js/torre-relato.js', `(function(){'use strict';const root=document.querySelector('[data-pisa]');if(!root||!window.ItaliaMotion)return;const motion=window.ItaliaMotion;let initialized=false;motion.visible(root,async function(){if(initialized)return;initialized=true;try{await motion.load('vendor/zdog-1.1.3.min.js');const Lab={css:function(token){const colors={'--ink':'#073f31','--muted':'#79816e','--verde':'#0e6b4d','--rosso':'#b43629','--rule':'#c9c8b6'};return colors[token];}};\n${tower}\n${tail}\n}catch(_){root.dataset.pisaReady='false';}});})();`);
  console.log('Static SVG, layered postcards, liquid scene and scroll tower rebuilt from laboratory sources.');
}
main().catch(error => {console.error(error);process.exitCode=1;});
