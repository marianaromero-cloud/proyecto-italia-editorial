document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var menu = document.getElementById('menuPrincipal');
  var toggle = document.querySelector('.navbar-toggler');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);
  var strip = document.querySelector('.hero-strip');
  var frame = null;
  function updateScroll() {
    frame = null;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
    var height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (height > 0 ? Math.min(window.scrollY / height, 1) : 0) + ')';
    if (strip && !reduced.matches && window.scrollY < window.innerHeight) {
      strip.style.transform = 'translateY(' + Math.min(window.scrollY * .045, 24) + 'px)';
    }
  }
  window.addEventListener('scroll', function () {
    if (frame === null) frame = requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();
  document.querySelectorAll('a[aria-disabled="true"]').forEach(function (link) {
    link.addEventListener('click', function (event) { event.preventDefault(); });
  });
  if (menu && toggle && window.bootstrap) {
    function label() { toggle.setAttribute('aria-label', toggle.getAttribute('aria-expanded') === 'true' ? 'Cerrar menú' : 'Abrir menú'); }
    menu.addEventListener('shown.bs.collapse', label);
    menu.addEventListener('hidden.bs.collapse', label);
    function closeMenu() {
      if (!menu.classList.contains('show')) return;
      bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('show')) { closeMenu(); toggle.focus(); }
    });
    document.addEventListener('click', function (event) { if (!header.contains(event.target)) closeMenu(); });
    menu.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', closeMenu); });
  }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: .05, rootMargin: '0px 0px 35px 0px' });
    document.querySelectorAll('.intro .row, .timeline-item, .dato-card, .feature-card, .plato-card, .mapa-italia, .region-item, .explorar .row, .cita-italia').forEach(function (el, index) {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', (index % 3) * 60 + 'ms');
      observer.observe(el);
    });
    document.documentElement.classList.add('motion-ready');
    reduced.addEventListener('change', function (event) {
      if (event.matches) {
        observer.disconnect();
        document.documentElement.classList.remove('motion-ready');
        if (strip) strip.style.transform = '';
      }
    });
  }
});
