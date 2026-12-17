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
