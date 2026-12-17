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
