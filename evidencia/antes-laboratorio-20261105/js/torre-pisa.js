// Adaptado del dibujo aportado por el usuario; Zdog 1.1.3 local (MIT).
(function () {
  'use strict';
  const root = document.querySelector('[data-pisa]');
  if (!root || !window.Zdog) return;
  function iniciar() {
    if (root.dataset.pisaReady === 'true') return;

const TAU = Zdog.TAU;

// ---- Estilo ----
const TINTA = '#17221d';
const TINTA_SUAVE = '#697264';   // hiladas de piedra
const PIEDRA = '#9c9284';
const PASTO = '#9aae86';
const PASTO_CLARO = '#c2cbad';

const GRUESO = 0.45;    // cornisas
const FINO = 0.3;       // columnas y arcos
const DETALLE = 0.18;   // capiteles, arquivoltas, campanas, muro interior
const HILADA = 0.12;    // líneas de piedra

const svg = root.querySelector('.pisa');

const illo = new Zdog.Illustration({
  element: svg,
  zoom: 4.4,
  rotate: { x: -TAU / 24 },   // cámara apenas desde arriba, fija
});

// Anchor (no Group) para que todo se ordene en profundidad junto
const escena = new Zdog.Anchor({ addTo: illo, translate: { y: 56 } });
const torre = new Zdog.Anchor({ addTo: escena, rotate: { z: TAU / 48 } }); // inclinación

const ROT_INICIAL = -0.35;
const FRENTE = Math.PI / 2 - ROT_INICIAL;  // ángulo que mira a la cámara al arrancar

const ocultables = [];  // trazos que se esconden cuando quedan detrás de la torre

// ---- Geometría ----
const punto = (r, a, y) => ({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
const afuera = (a) => ({ x: Math.cos(a), y: 0, z: Math.sin(a) });
const tangente = (a) => ({ x: -Math.sin(a), z: Math.cos(a) });
const correr = (p, t, d, y = p.y) => ({ x: p.x + t.x * d, y, z: p.z + t.z * d });

function tramoCircular(r, y, a1, a2) {
  const pts = [];
  for (let k = 0; k <= 4; k++) pts.push(punto(r, a1 + (a2 - a1) * k / 4, y));
  return pts;
}

// Junta muchos trazos en un solo Shape (menos objetos = más fluido al girar)
function pluma() {
  const path = [];
  const ir = (p) => path.push(path.length ? { move: p } : p);
  return {
    path,
    linea(puntos) {
      puntos.forEach((p, k) => (k === 0 ? ir(p) : path.push(p)));
      return this;
    },
    // Arco de medio punto de pA a pB con la clave a la altura yK
    arco(pA, pB, yK) {
      const m = { x: (pA.x + pB.x) / 2, y: yK, z: (pA.z + pB.z) / 2 };
      ir(pA);
      path.push({ arc: [{ x: pA.x, y: yK, z: pA.z }, m] });
      path.push({ arc: [{ x: pB.x, y: yK, z: pB.z }, pB] });
      return this;
    },
  };
}

// Dibuja en la torre; se oculta solo cuando mira hacia atrás (líneas ocultas)
function trazo(path, ang, stroke = FINO, color = TINTA) {
  if (!path.length) return;
  new Zdog.Shape({
    addTo: torre, path, stroke, color, closed: false,
    front: afuera(ang), backface: false,
  });
}

// Anillo de un borde superior: se ve entero salvo lo que tapa un cuerpo de radio `tapa`
function anilloSuperior(r, y, tapa, stroke = GRUESO, tramos = 36) {
  const paso = TAU / tramos;
  for (let i = 0; i < tramos; i++) {
    const a1 = i * paso, am = a1 + paso / 2;
    const s = new Zdog.Shape({
      addTo: torre, path: tramoCircular(r, y, a1, a1 + paso),
      stroke, color: TINTA, closed: false,
    });
    if (tapa) ocultables.push({ shape: s, x: Math.cos(am) * r, z: Math.sin(am) * r, tapa });
  }
}

// Baranda: postes + pasamanos
function baranda(r, y, alto, postes, tapa) {
  const paso = TAU / postes;
  for (let i = 0; i < postes; i++) {
    const a = FRENTE + i * paso;
    const s = new Zdog.Shape({
      addTo: torre, path: [punto(r, a, y), punto(r, a, y - alto)],
      stroke: DETALLE, color: TINTA, closed: false,
    });
    if (tapa) ocultables.push({ shape: s, x: Math.cos(a) * r, z: Math.sin(a) * r, tapa });
  }
  anilloSuperior(r, y - alto, tapa, FINO);
}

// ---- Piezas decorativas ----

// Rombo doble (planta baja)
function rombo(P, c, am, yc, flecha) {
  const t = tangente(am);
  for (const k of [1, 0.45]) {
    const w = flecha * 0.36 * k, h = flecha * 0.46 * k;
    P.linea([
      { x: c.x, y: yc - h, z: c.z },
      correr(c, t, w, yc),
      { x: c.x, y: yc + h, z: c.z },
      correr(c, t, -w, yc),
      { x: c.x, y: yc - h, z: c.z },
    ]);
  }
}

// Portal con marco doble. Devuelve el borde del marco para cortar las hiladas.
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

// Puertita en el muro interior de la galería
function puertaInterior(P, ri, am, yPiso) {
  const t = tangente(am), c = punto(ri, am, yPiso);
  const ancho = 0.8, yA = yPiso - 4.2, yK = yA - ancho;
  const izq = correr(c, t, -ancho), der = correr(c, t, ancho);
  P.linea([izq, { ...izq, y: yA }]);
  P.arco({ ...izq, y: yA }, { ...der, y: yA }, yK);
  P.linea([{ ...der, y: yA }, der]);
}

// Campana colgando dentro de un arco del campanario
function campana(P, rb, am, yTop) {
  const t = tangente(am), c = punto(rb, am, 0);
  const Q = (d, y) => correr(c, t, d, y);
  const h = 2.6;
  P.linea([Q(0, yTop - 0.5), Q(0, yTop)]);                     // colgante
  P.path.push({ move: Q(-0.45, yTop) });                        // contorno
  P.path.push({ bezier: [Q(-0.75, yTop + 0.3), Q(-0.7, yTop + h * 0.75), Q(-1.1, yTop + h)] });
  P.path.push(Q(1.1, yTop + h));
  P.path.push({ bezier: [Q(0.7, yTop + h * 0.75), Q(0.75, yTop + 0.3), Q(0.45, yTop)] });
  P.path.push(Q(-0.45, yTop));
  P.linea([Q(-1.1, yTop + h - 0.45), Q(1.1, yTop + h - 0.45)]); // aro del borde
  P.linea([Q(0, yTop + h), Q(0, yTop + h + 0.45)]);             // badajo
}

// ---- Un nivel de la torre ----
// tipo: 'base' (arcos ciegos), 'galeria' o 'campanario'.
// Devuelve la altura donde arranca el nivel siguiente (y negativa = arriba).
function nivel({ r, yPiso, alto, arcos, tipo = 'galeria', indice = 0, tapaArriba = null }) {
  const yTecho = yPiso - alto;
  const paso = TAU / arcos;
  const desde = FRENTE - paso / 2;          // un arco centrado sobre la puerta
  const flecha = r * Math.sin(paso / 2);    // altura del arco de medio punto
  const yClave = yTecho + 0.8;
  const yArranque = yClave + flecha;
  const ri = r - 2.6;                       // muro interior

  for (let i = 0; i < arcos; i++) {
    const a1 = desde + i * paso, a2 = a1 + paso, am = a1 + paso / 2;
    const p1 = punto(r, a1, yArranque), p2 = punto(r, a2, yArranque);
    const tg = tangente(a1);
    const cuerda = { x: (p2.x - p1.x) / (2 * flecha), z: (p2.z - p1.z) / (2 * flecha) };

    // --- Estructura: columna + arco (+ borde de cornisa) ---
    const A = pluma();
    A.linea([punto(r, a1, yPiso), p1]);
    A.arco(p1, p2, yClave);
    if (tapaArriba === null) A.linea(tramoCircular(r + 1.2, yTecho - 1.2, a1, a2));
    trazo(A.path, am, FINO);

    // --- Detalle ---
    const B = pluma();
    // Capitel (doble) y basa
    B.linea([correr(p1, tg, -0.7), correr(p1, tg, 0.7)]);
    B.linea([correr(p1, tg, -0.45, yArranque + 0.35), correr(p1, tg, 0.45, yArranque + 0.35)]);
    const pb = punto(r, a1, yPiso - 0.35);
    B.linea([correr(pb, tg, -0.55), correr(pb, tg, 0.55)]);
    // Arquivolta: segundo arco concéntrico
    B.arco(correr(p1, cuerda, -0.55), correr(p2, cuerda, 0.55), yClave - 0.55);
    // Ménsula bajo la cornisa, sobre la columna
    const pm = punto(r + 0.2, a1, yTecho);
    B.linea([
      correr(pm, tg, -0.3), correr(pm, tg, -0.3, yTecho + 0.5),
      correr(pm, tg, 0.3, yTecho + 0.5), correr(pm, tg, 0.3),
    ]);

    if (tipo === 'base') {
      const centro = { x: (p1.x + p2.x) / 2, z: (p1.z + p2.z) / 2 };
      rombo(B, centro, am, yArranque - flecha * 0.38, flecha);

      // Hiladas de piedra entre columnas (cortadas por el portal)
      const marco = i === 0 ? portal(B, p1, p2, yPiso) : null;
      const H = pluma();
      for (let yy = yPiso - 1.4; yy > yArranque + 0.3; yy -= 1.5) {
        const izq = punto(r, a1, yy), der = punto(r, a2, yy);
        if (marco && yy > marco.yTope - 0.3) {
          H.linea([izq, { x: marco.q1.x, y: yy, z: marco.q1.z }]);
          H.linea([{ x: marco.q2.x, y: yy, z: marco.q2.z }, der]);
        } else {
          H.linea([izq, der]);
        }
      }
      trazo(H.path, am, HILADA, TINTA_SUAVE);
    } else {
      // Muro interior: piso y techo de la galería
      B.linea(tramoCircular(ri, yPiso, a1, a2));
      B.linea(tramoCircular(ri, yClave, a1, a2));
      if (tipo === 'galeria' && (i + indice) % 4 === 0) puertaInterior(B, ri, am, yPiso);
      if (tipo === 'campanario' && i % 2 === 0) campana(B, ri + 1.4, am, yClave + 0.9);
    }
    trazo(B.path, am, DETALLE);

    // --- Cornisa ---
    trazo(tramoCircular(r + 1.2, yTecho, a1, a2), am, GRUESO);
  }

  if (tapaArriba !== null) anilloSuperior(r + 1.2, yTecho - 1.2, tapaArriba, FINO);
  return yTecho - 1.2;
}

// ================= TORRE =================
const R = 20;
const R_CAMPANARIO = 13;
const TAPA_CAMPANARIO = R_CAMPANARIO + 0.4;

// Escalinata
{
  const tramos = 36, paso = TAU / tramos;
  for (let i = 0; i < tramos; i++) {
    const a1 = i * paso, a2 = a1 + paso, am = a1 + paso / 2;
    const E = pluma()
      .linea(tramoCircular(R + 3.2, 0, a1, a2))
      .linea(tramoCircular(R + 3.2, -0.9, a1, a2))
      .linea(tramoCircular(R + 2, -0.9, a1, a2));
    trazo(E.path, am, FINO);
    trazo(tramoCircular(R + 2, -1.8, a1, a2), am, GRUESO);
  }
}

let y = -1.8;
// Planta baja: arcos ciegos altos, rombos, portal e hiladas de piedra
y = nivel({ r: R, yPiso: y, alto: 20, arcos: 15, tipo: 'base' });
// Seis galerías
for (let i = 0; i < 6; i++) {
  y = nivel({
    r: R, yPiso: y, alto: 11, arcos: 24, indice: i,
    tapaArriba: i === 5 ? TAPA_CAMPANARIO : null,
  });
}
baranda(R + 0.6, y, 2.2, 48, TAPA_CAMPANARIO);

// Campanario
{
  const tramos = 24, paso = TAU / tramos;
  for (let i = 0; i < tramos; i++) {
    const a1 = i * paso;
    trazo(tramoCircular(R_CAMPANARIO, y, a1, a1 + paso), a1 + paso / 2, FINO);
  }
}
y = nivel({ r: R_CAMPANARIO, yPiso: y, alto: 11, arcos: 12, tipo: 'campanario', tapaArriba: 0 });
baranda(R_CAMPANARIO + 0.8, y, 1.2, 32, 0);
anilloSuperior(9, y - 1.4, 0, FINO);
anilloSuperior(5, y - 2.2, 0, DETALLE);

// Banderita italiana (solo contornos)
const yTope = y - 2.2;
new Zdog.Shape({
  addTo: torre, stroke: GRUESO, color: TINTA, closed: false,
  path: [{ y: yTope }, { y: yTope - 13 }],
});
['#0e6b4d', '#ffffff', '#b43629'].forEach((color, i) => {
  new Zdog.Rect({
    addTo: torre, width: 2.6, height: 6, fill: true, stroke: GRUESO, color,
    translate: { x: 1.8 + i * 3, y: yTope - 10 },
  });
});

// ================= PISO =================
// Vereda de piedra y pasto, en tramos para esconder lo que queda detrás de la torre
const BASE = R + 3.6;
for (const [r, color] of [[27.5, PIEDRA], [33, PASTO], [40, PASTO_CLARO]]) {
  const tramos = 48, paso = TAU / tramos;
  for (let i = 0; i < tramos; i++) {
    const a1 = i * paso, am = a1 + paso / 2;
    const s = new Zdog.Shape({
      addTo: escena, path: tramoCircular(r, 0, a1, a1 + paso),
      color, stroke: FINO, closed: false,
    });
    ocultables.push({ shape: s, x: Math.cos(am) * r, z: Math.sin(am) * r, tapa: BASE });
  }
}

// ================= INTERACCIÓN =================
let rotY = ROT_INICIAL;
let pendiente = false;

function render() {
  pendiente = false;
  illo.rotate.y = rotY;
  const c = Math.cos(rotY), s = Math.sin(rotY);
  for (const o of ocultables) {
    const xp = o.x * c - o.z * s;
    const zp = o.z * c + o.x * s;
    o.shape.visible = !(zp < 0 && Math.abs(xp) < o.tapa);
  }
  illo.updateRenderGraph();
}

function pedirRender() {
  if (!pendiente) {
    pendiente = true;
    requestAnimationFrame(render);
  }
}

// Horizontal pointer gestures leave vertical touch scrolling available.
let drag = null;
svg.style.touchAction = 'pan-y';
svg.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
  drag = { id:event.pointerId, x:event.clientX, y:event.clientY, rotation:rotY, horizontal:false };
  svg.setPointerCapture(event.pointerId);
  if (event.pointerType === 'mouse') svg.focus({preventScroll:true});
});
svg.addEventListener('pointermove', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.horizontal && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) drag.horizontal = true;
  if (!drag.horizontal) return;
  if (event.cancelable) event.preventDefault();
  rotY = drag.rotation - (dx / (svg.getBoundingClientRect().width || 520)) * TAU * .8;
  pedirRender();
});
function terminarArrastre(event) {
  if (!drag || drag.id !== event.pointerId) return;
  drag = null;
  if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
}
svg.addEventListener('pointerup', terminarArrastre);
svg.addEventListener('pointercancel', terminarArrastre);
svg.addEventListener('lostpointercapture', () => { drag = null; });
svg.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  rotY += event.key === 'ArrowLeft' ? .12 : -.12;
  pedirRender();
});
root.querySelectorAll('[data-pisa-turn]').forEach((button) => {
  button.addEventListener('click', () => {
    rotY += button.dataset.pisaTurn === 'left' ? .12 : -.12;
    pedirRender();
  });
});
root.querySelector('[data-pisa-reset]').addEventListener('click', () => {
  rotY = ROT_INICIAL;
  pedirRender();
});
render();
root.querySelector('[data-pisa-fallback]').hidden = true;
svg.removeAttribute('hidden');
root.querySelector('.pisa-controls').hidden = false;
root.querySelector('.pisa-hint').hidden = false;
root.dataset.pisaReady = 'true';

  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); iniciar(); }
    }, {rootMargin:'250px'});
    observer.observe(root);
  } else iniciar();
})();
