document.addEventListener('DOMContentLoaded',function () {
  var carousel = document.getElementById('platosCarousel');
  if (!carousel || !window.bootstrap) return;
  document.documentElement.classList.add('food-ready');
  bootstrap.Carousel.getOrCreateInstance(carousel,{interval:false,ride:false,keyboard:true,touch:true});
  var counter = carousel.querySelector('.food-carousel__count');
  carousel.addEventListener('slid.bs.carousel',function (event) {
    counter.textContent = String(event.to + 1).padStart(2,'0') + ' / 04';
  });
});
