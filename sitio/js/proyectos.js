
/* Antes y después: la barra sigue al control (ratón, dedo o teclado) */
(function(){
  [].forEach.call(document.querySelectorAll('[data-ad]'), function(a){
    var r = a.querySelector('input');
    r.addEventListener('input', function(){ a.style.setProperty('--x', r.value + '%'); });
  });
  /* Cada web se recorre solo mientras su proyecto está en pantalla */
  var ps = document.querySelectorAll('.pr');
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(es){ es.forEach(function(x){ x.target.classList.toggle('on', x.isIntersecting); }); }, { rootMargin:'-25% 0px -25% 0px' });
  [].forEach.call(ps, function(p){ io.observe(p); });
})();
