(function(){'use strict';const root=document.querySelector('[data-pisa]');if(!root||!window.ItaliaMotion)return;const motion=window.ItaliaMotion;let initialized=false;motion.visible(root,async function(){if(initialized)return;initialized=true;try{await motion.load('vendor/zdog-1.1.3.min.js');const Lab={css:function(token){const colors={'--ink':'#073f31','--muted':'#79816e','--verde':'#0e6b4d','--rosso':'#b43629','--rule':'#c9c8b6'};return colors[token];}};

// =============== TORRE (Zdog, construida por niveles) ===============
const TAU = Zdog.TAU;
const GRUESO = 0.45, FINO = 0.3, DETALLE = 0.18, HILADA = 0.12;

const svg = root.querySelector('.pisa');
const illo = new Zdog.Illustration({ element: svg, zoom: 4.4, rotate: { x: -TAU / 24 } });
const escena = new Zdog.Anchor({ addTo: illo, translate: { y: 56 } });
const torre = new Zdog.Anchor({ addTo: escena });

const ROT_INICIAL = -0.35;
const FRENTE = Math.PI / 2 - ROT_INICIAL;

// Cada forma recuerda a qué nivel pertenece y qué color del tema usa
const formas = [];
let nivelActual = -1;
function registrar(shape, token, extra = {}) {
  formas.push({ shape, token, nivel: nivelActual, ...extra });
  return shape;
}

const punto = (r, a, y) => ({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
const afuera = (a) => ({ x: Math.cos(a), y: 0, z: Math.sin(a) });
const tangente = (a) => ({ x: -Math.sin(a), z: Math.cos(a) });
const correr = (p, t, d, y = p.y) => ({ x: p.x + t.x * d, y, z: p.z + t.z * d });

function tramoCircular(r, y, a1, a2) {
  const pts = [];
  for (let k = 0; k <= 4; k++) pts.push(punto(r, a1 + (a2 - a1) * k / 4, y));
  return pts;
}

function pluma() {
  const path = [];
  const ir = (p) => path.push(path.length ? { move: p } : p);
  return {
    path,
    linea(puntos) { puntos.forEach((p, k) => (k === 0 ? ir(p) : path.push(p))); return this; },
    arco(pA, pB, yK) {
      const m = { x: (pA.x + pB.x) / 2, y: yK, z: (pA.z + pB.z) / 2 };
      ir(pA);
      path.push({ arc: [{ x: pA.x, y: yK, z: pA.z }, m] });
      path.push({ arc: [{ x: pB.x, y: yK, z: pB.z }, pB] });
      return this;
    },
  };
}

// Trazo con líneas ocultas: desaparece cuando mira hacia atrás
function trazo(path, ang, stroke = FINO, token = '--ink') {
  if (!path.length) return;
  registrar(new Zdog.Shape({
    addTo: torre, path, stroke, color: Lab.css(token), closed: false,
    front: afuera(ang), backface: false,
  }), token);
}

// Borde superior completo (se ve entero desde arriba)
function anilloSuperior(r, y, extra = {}, stroke = FINO, tramos = 36) {
  const paso = TAU / tramos;
  for (let i = 0; i < tramos; i++) {
    const a1 = i * paso, am = a1 + paso / 2;
    const s = new Zdog.Shape({
      addTo: torre, path: tramoCircular(r, y, a1, a1 + paso),
      stroke, color: Lab.css('--ink'), closed: false,
    });
    const ocultable = extra.tapa ? { x: Math.cos(am) * r, z: Math.sin(am) * r, tapa: extra.tapa, desde: extra.desde } : null;
    registrar(s, '--ink', { ocultable, soloSiTope: extra.soloSiTope });
  }
}

function baranda(r, y, alto, postes, tapa, desde) {
  const paso = TAU / postes;
  for (let i = 0; i < postes; i++) {
    const a = FRENTE + i * paso;
    const s = new Zdog.Shape({
      addTo: torre, path: [punto(r, a, y), punto(r, a, y - alto)],
      stroke: DETALLE, color: Lab.css('--ink'), closed: false,
    });
    registrar(s, '--ink', tapa ? { ocultable: { x: Math.cos(a) * r, z: Math.sin(a) * r, tapa, desde } } : {});
  }
  anilloSuperior(r, y - alto, tapa ? { tapa, desde } : {});
}

function rombo(P, c, am, yc, flecha) {
  const t = tangente(am);
  for (const k of [1, 0.45]) {
    const w = flecha * 0.36 * k, h = flecha * 0.46 * k;
    P.linea([{ x: c.x, y: yc - h, z: c.z }, correr(c, t, w, yc), { x: c.x, y: yc + h, z: c.z }, correr(c, t, -w, yc), { x: c.x, y: yc - h, z: c.z }]);
  }
}

function portal(P, p1, p2, yPiso) {
  let marco = null;
  for (const ins of [0.2, 0.27]) {
    const q1 = { x: p1.x + (p2.x - p1.x) * ins, z: p1.z + (p2.z - p1.z) * ins };
    const q2 = { x: p2.x + (p1.x - p2.x) * ins, z: p2.z + (p1.z - p2.z) * ins };
    const semi = Math.hypot(q2.x - q1.x, q2.z - q1.z) / 2;
    const yA = yPiso - 7.5, yK = yA - semi;
    P.linea([{ x: q1.x, y: yPiso, z: q1.z }, { x: q1.x, y: yA, z: q1.z }]);
    P.arco({ x: q1.x, y: yA, z: q1.z }, { x: q2.x, y: yA, z: q2.z }, yK);
    P.linea([{ x: q2.x, y: yA, z: q2.z }, { x: q2.x, y: yPiso, z: q2.z }]);
    if (!marco) marco = { q1, q2, yTope: yK };
  }
  return marco;
}

function puertaInterior(P, ri, am, yPiso) {
  const t = tangente(am), c = punto(ri, am, yPiso);
  const izq = correr(c, t, -0.8), der = correr(c, t, 0.8), yA = yPiso - 4.2;
  P.linea([izq, { ...izq, y: yA }]);
  P.arco({ ...izq, y: yA }, { ...der, y: yA }, yA - 0.8);
  P.linea([{ ...der, y: yA }, der]);
}

function campana(P, rb, am, yTop) {
  const t = tangente(am), c = punto(rb, am, 0);
  const Q = (d, y) => correr(c, t, d, y);
  const h = 2.6;
  P.linea([Q(0, yTop - 0.5), Q(0, yTop)]);
  P.path.push({ move: Q(-0.45, yTop) });
  P.path.push({ bezier: [Q(-0.75, yTop + 0.3), Q(-0.7, yTop + h * 0.75), Q(-1.1, yTop + h)] });
  P.path.push(Q(1.1, yTop + h));
  P.path.push({ bezier: [Q(0.7, yTop + h * 0.75), Q(0.75, yTop + 0.3), Q(0.45, yTop)] });
  P.path.push(Q(-0.45, yTop));
  P.linea([Q(-1.1, yTop + h - 0.45), Q(1.1, yTop + h - 0.45)]);
  P.linea([Q(0, yTop + h), Q(0, yTop + h + 0.45)]);
}

function nivel({ r, yPiso, alto, arcos, tipo = 'galeria', indice = 0, terraza = null }) {
  const yTecho = yPiso - alto;
  const paso = TAU / arcos;
  const desde = FRENTE - paso / 2;
  const flecha = r * Math.sin(paso / 2);
  const yClave = yTecho + 0.8;
  const yArranque = yClave + flecha;
  const ri = r - 2.6;

  for (let i = 0; i < arcos; i++) {
    const a1 = desde + i * paso, a2 = a1 + paso, am = a1 + paso / 2;
    const p1 = punto(r, a1, yArranque), p2 = punto(r, a2, yArranque);
    const tg = tangente(a1);
    const cuerda = { x: (p2.x - p1.x) / (2 * flecha), z: (p2.z - p1.z) / (2 * flecha) };

    const A = pluma();
    A.linea([punto(r, a1, yPiso), p1]);
    A.arco(p1, p2, yClave);
    A.linea(tramoCircular(r + 1.2, yTecho - 1.2, a1, a2));
    trazo(A.path, am, FINO);

    const B = pluma();
    B.linea([correr(p1, tg, -0.7), correr(p1, tg, 0.7)]);
    B.linea([correr(p1, tg, -0.45, yArranque + 0.35), correr(p1, tg, 0.45, yArranque + 0.35)]);
    const pb = punto(r, a1, yPiso - 0.35);
    B.linea([correr(pb, tg, -0.55), correr(pb, tg, 0.55)]);
    B.arco(correr(p1, cuerda, -0.55), correr(p2, cuerda, 0.55), yClave - 0.55);
    const pm = punto(r + 0.2, a1, yTecho);
    B.linea([correr(pm, tg, -0.3), correr(pm, tg, -0.3, yTecho + 0.5), correr(pm, tg, 0.3, yTecho + 0.5), correr(pm, tg, 0.3)]);

    if (tipo === 'base') {
      rombo(B, { x: (p1.x + p2.x) / 2, z: (p1.z + p2.z) / 2 }, am, yArranque - flecha * 0.38, flecha);
      const marco = i === 0 ? portal(B, p1, p2, yPiso) : null;
      const H = pluma();
      for (let yy = yPiso - 1.4; yy > yArranque + 0.3; yy -= 1.5) {
        const izq = punto(r, a1, yy), der = punto(r, a2, yy);
        if (marco && yy > marco.yTope - 0.3) {
          H.linea([izq, { x: marco.q1.x, y: yy, z: marco.q1.z }]);
          H.linea([{ x: marco.q2.x, y: yy, z: marco.q2.z }, der]);
        } else H.linea([izq, der]);
      }
      trazo(H.path, am, HILADA, '--muted');
    } else {
      B.linea(tramoCircular(ri, yPiso, a1, a2));
      B.linea(tramoCircular(ri, yClave, a1, a2));
      if (tipo === 'galeria' && (i + indice) % 4 === 0) puertaInterior(B, ri, am, yPiso);
      if (tipo === 'campanario' && i % 2 === 0) campana(B, ri + 1.4, am, yClave + 0.9);
    }
    trazo(B.path, am, DETALLE);
    trazo(tramoCircular(r + 1.2, yTecho, a1, a2), am, GRUESO);
  }

  // Borde de arriba completo: solo cuando este nivel es el último construido,
  // o siempre si es la terraza (y entonces lo tapa el campanario cuando existe)
  if (terraza) anilloSuperior(r + 1.2, yTecho - 1.2, terraza);
  else anilloSuperior(r + 1.2, yTecho - 1.2, { soloSiTope: nivelActual });
  return yTecho - 1.2;
}

// ---- Construcción por niveles ----
const R = 20, R_CAMP = 13, TAPA_CAMP = R_CAMP + 0.4;
const NIVEL_CAMPANARIO = 7;

nivelActual = 0; // escalinata + planta baja
for (let i = 0; i < 36; i++) {
  const p = TAU / 36, a1 = i * p, am = a1 + p / 2;
  const E = pluma()
    .linea(tramoCircular(R + 3.2, 0, a1, a1 + p))
    .linea(tramoCircular(R + 3.2, -0.9, a1, a1 + p))
    .linea(tramoCircular(R + 2, -0.9, a1, a1 + p));
  trazo(E.path, am, FINO);
  trazo(tramoCircular(R + 2, -1.8, a1, a1 + p), am, GRUESO);
}
let y = nivel({ r: R, yPiso: -1.8, alto: 20, arcos: 15, tipo: 'base' });

for (let i = 0; i < 6; i++) {
  nivelActual = 1 + i;
  const ultima = i === 5;
  y = nivel({
    r: R, yPiso: y, alto: 11, arcos: 24, indice: i,
    terraza: ultima ? { tapa: TAPA_CAMP, desde: NIVEL_CAMPANARIO + 1 } : null,
  });
  if (ultima) baranda(R + 0.6, y, 2.2, 48, TAPA_CAMP, NIVEL_CAMPANARIO + 1);
}

nivelActual = NIVEL_CAMPANARIO;
for (let i = 0; i < 24; i++) {
  const p = TAU / 24, a1 = i * p;
  trazo(tramoCircular(R_CAMP, y, a1, a1 + p), a1 + p / 2, FINO);
}
y = nivel({ r: R_CAMP, yPiso: y, alto: 11, arcos: 12, tipo: 'campanario', terraza: {} });
baranda(R_CAMP + 0.8, y, 1.2, 32, 0);
anilloSuperior(9, y - 1.4);
anilloSuperior(5, y - 2.2, {}, DETALLE);
const yTope = y - 2.2;
registrar(new Zdog.Shape({
  addTo: torre, stroke: GRUESO, color: Lab.css('--ink'), closed: false,
  path: [{ y: yTope }, { y: yTope - 13 }],
}), '--ink');
['--verde', '--muted', '--rosso'].forEach((token, i) => {
  registrar(new Zdog.Rect({
    addTo: torre, width: 2.6, height: 6, stroke: GRUESO, color: Lab.css(token),
    translate: { x: 1.8 + i * 3, y: yTope - 10 },
  }), token);
});

// Piso (siempre visible; se esconde lo que queda detrás de la torre)
nivelActual = -1;
for (const [r, token] of [[27.5, '--muted'], [33, '--verde'], [40, '--rule']]) {
  const tramos = 48, p = TAU / tramos;
  for (let i = 0; i < tramos; i++) {
    const a1 = i * p, am = a1 + p / 2;
    registrar(new Zdog.Shape({
      addTo: escena, path: tramoCircular(r, 0, a1, a1 + p),
      color: Lab.css(token), stroke: FINO, closed: false,
    }), token, { ocultable: { x: Math.cos(am) * r, z: Math.sin(am) * r, tapa: R + 3.6 } });
  }
}

// =============== LÍNEA DE TIEMPO ===============
// Valores clave según el avance del scroll (0 a 1)
const PISOS = [[0, 1], [0.25, 3], [0.5, 6], [0.75, 8], [1, 8]];
const INCLINACION = [[0, 0], [0.1, 0], [0.3, 0.6], [0.6, 2.5], [0.7, 3.2], [0.86, 5.5], [1, 4]]; // grados reales
const ANIOS = [[0, 1173], [0.2, 1178], [0.4, 1272], [0.6, 1372], [0.8, 1990], [1, 2001]];
const EXAGERACION = 1.4; // para que la inclinación se note en el dibujo

function interp(p, tabla) {
  for (let i = 1; i < tabla.length; i++) {
    const [p0, v0] = tabla[i - 1], [p1, v1] = tabla[i];
    if (p <= p1) return v0 + (v1 - v0) * ((p - p0) / (p1 - p0 || 1));
  }
  return tabla[tabla.length - 1][1];
}

const anioEl = root.querySelector('[data-pisa-year]');
let ultimoP = 0;

let manualRotation = 0;
function dibujarTorre(p) {
  root.dataset.progress = p.toFixed(3);
  ultimoP = p;
  const rot = ROT_INICIAL + p * TAU * .45 + manualRotation;
  illo.rotate.y = rot;
  torre.rotate.z = interp(p, INCLINACION) * EXAGERACION * Math.PI / 180;
  const avancePisos = interp(p, PISOS);
  const pisos = Math.ceil(avancePisos);
  root.dataset.pisaFloors = avancePisos.toFixed(2);
  const c = Math.cos(rot), s = Math.sin(rot);

  for (const f of formas) {
    let vis = f.nivel < pisos && (f.soloSiTope === undefined || f.soloSiTope === pisos - 1);
    const o = f.ocultable;
    if (vis && o && pisos >= (o.desde || 0)) {
      const xp = o.x * c - o.z * s, zp = o.z * c + o.x * s;
      if (zp < 0 && Math.abs(xp) < o.tapa) vis = false;
    }
    f.shape.visible = vis;
  }
  illo.updateRenderGraph();
  // Fade in the level being built instead of waiting for a whole floor threshold.
  for (const f of formas) {
    if (f.shape.svgElement) {
      const opacity = f.nivel < 0 ? 1 : Math.max(0, Math.min(1, avancePisos - f.nivel));
      f.shape.svgElement.setAttribute('opacity', opacity.toFixed(3));
    }
  }

  const anio = ['1173','1178','1272','1372','2001'][Math.min(4,Math.round(p*4))];
  if (anioEl.textContent !== anio) anioEl.textContent = anio;
}

/* Palette is fixed to the approved cream identity. */
function refreshColors() {
  for (const f of formas) f.shape.color = Lab.css(f.token);
  dibujarTorre(ultimoP);
}


const scrolly = root.querySelector('.pisa-scrolly');
const chapters = Array.from(root.querySelectorAll('.pisa-chapter'));
const mobileCaption = root.querySelector('.pisa-mobile-caption');
const panel = root.querySelector('.pisa-sticky');
const header = document.querySelector('.site-header');
const endPause = document.createElement('div');
endPause.className = 'pisa-end-pause';
endPause.setAttribute('aria-hidden','true');
root.querySelector('.pisa-chapters').append(endPause);
function measureHeader() {
  root.style.setProperty('--pisa-header', (header ? header.getBoundingClientRect().height : 0) + 'px');
}
measureHeader();
const headerObserver = new ResizeObserver(() => { measureHeader(); schedule(); });
if (header) headerObserver.observe(header);
let visible = false, frame = 0, activeChapter = -1;
function update() {
  frame = 0;
  if (!visible || document.hidden) return;
  const rect = scrolly.getBoundingClientRect();
  const pinTop = parseFloat(getComputedStyle(panel).top) || 0;
  const constructionDistance = rect.height - panel.getBoundingClientRect().height - endPause.getBoundingClientRect().height;
  const progress = motion.reduced.matches ? 1 : Math.max(0, Math.min(1, (pinTop - rect.top) / Math.max(1, constructionDistance)));
  dibujarTorre(progress);
  const chapterIndex = Math.min(chapters.length - 1, Math.round(progress * (chapters.length - 1)));
  if (activeChapter !== chapterIndex) {
    activeChapter = chapterIndex;
    chapters.forEach((chapter, index) => chapter.classList.toggle('active', index === chapterIndex));
    mobileCaption.replaceChildren(...Array.from(chapters[chapterIndex].querySelectorAll('h3,p')).map(element => element.cloneNode(true)));
  }
}
function schedule() { if (visible && !frame) frame = requestAnimationFrame(update); }
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', schedule);
document.addEventListener('visibilitychange', schedule);
motion.reduced.addEventListener('change', schedule);
const observer = new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
  if (visible) schedule();
  else { cancelAnimationFrame(frame); frame = 0; }
});
observer.observe(root);
root.querySelectorAll('[data-pisa-turn]').forEach(button => button.addEventListener('click', () => {
  manualRotation += button.dataset.pisaTurn === 'left' ? .2 : -.2;
  dibujarTorre(ultimoP);
}));
root.querySelector('[data-pisa-reset]').addEventListener('click', () => {manualRotation=0;dibujarTorre(ultimoP);});
svg.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault(); manualRotation += event.key === 'ArrowLeft' ? .2 : -.2;dibujarTorre(ultimoP);
});
let drag = null;
svg.addEventListener('pointerdown', event => {
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
  drag = {id:event.pointerId,x:event.clientX,y:event.clientY,rotation:manualRotation};
  if (event.pointerType === 'mouse') svg.focus({preventScroll:true});
});
svg.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
  if (Math.abs(dx)<7 || Math.abs(dx)<Math.abs(dy)) return;
  manualRotation=drag.rotation-dx/(svg.clientWidth||520)*TAU*.7;dibujarTorre(ultimoP);
});
window.addEventListener('pointerup',()=>{drag=null;});
svg.addEventListener('pointercancel',()=>{drag=null;});
dibujarTorre(motion.reduced.matches?1:0);
root.querySelector('[data-pisa-fallback]').hidden=true;
svg.hidden=false; svg.removeAttribute('hidden');
root.querySelector('.pisa-controls').hidden=false;
root.querySelector('.pisa-hint').hidden=false;
root.dataset.pisaReady='true';
window.addEventListener('pagehide',()=>{observer.disconnect();headerObserver.disconnect();cancelAnimationFrame(frame);});

}catch(_){root.dataset.pisaReady='false';}});})();
