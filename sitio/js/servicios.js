
/* Servicios: cada pieza empieza al entrar en pantalla (y se repite si se vuelve a ella) */
(function(){
  var ps = [].slice.call(document.querySelectorAll('.sv-p, .cz-resena, .pq-g'));
  var on = function(p, v){ p.classList.toggle(p.classList.contains('sv-p') ? 'on' : 've', v); };
  if (!('IntersectionObserver' in window)){ ps.forEach(function(p){ on(p, true); }); return; }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(x){ if (x.intersectionRatio >= .2) on(x.target, true); else if (!x.isIntersecting) on(x.target, false); });
  }, { threshold:[0, .2] });
  ps.forEach(function(p){ io.observe(p); });
})();

/* El índice se retira al acabar los cuatro servicios */
(function(){
  var n = document.querySelector('.subnav'), p = document.querySelector('.pq');
  if (!n || !p) return;
  var f = function(){ n.classList.toggle('fin', p.getBoundingClientRect().top < innerHeight * .45); };
  addEventListener('scroll', f, { passive:true }); f();
})();
