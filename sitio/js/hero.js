  /* Hero: entrada al abrirse la web */
  (function(){
    var h = document.querySelector('.hero'); if (!h) return;
    function go(){ requestAnimationFrame(function(){ h.classList.add('on'); }); }
    if (window.FE_LISTO) go(); else document.addEventListener('fe:listo', go, { once:true });
  })();

  /* Así trabajamos: pasos en columna. Cada uno se monta al llegar al centro de la pantalla (.hecho) y el
     índice fijo de la izquierda marca en cuál estás */
  (function(){
    var ol = document.querySelector('[data-pasos]'); if (!ol) return;
    var pasos = [].slice.call(ol.children), idx = [].slice.call(document.querySelectorAll('.como-indice li'));
    function marca(k){ idx.forEach(function(l, j){ l.classList.toggle('on', j === k); l.classList.toggle('ya', j < k); }); }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)){ pasos.forEach(function(p){ p.classList.add('hecho'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add('hecho'); marca(pasos.indexOf(en.target)); } });
    }, { rootMargin:'-42% 0px -42% 0px' });
    pasos.forEach(function(p){ io.observe(p); });
  })();


  /* Hero vivo: la luz sigue al ratón con retardo; sin ratón (móvil) pasea sola en curvas.
     Al bajar, el fondo se queda atrás (paralaje) y, en el portátil, el texto sube y se apaga
     y la tarjeta verde se encoge un poco */
  (function(){
    var card = document.querySelector('.hero-card'), luz = card && card.querySelector('.hero-bg .luz'), bg = card && card.querySelector('.hero-bg');
    if (!luz || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hm = card.querySelector('[data-escena]'), txt = card.querySelector('.hero-txt');
    var x = 0, y = 0, tx = null, ty = null, quieto = 0, visible = true, t0 = performance.now();
    card.addEventListener('pointermove', function(e){ if (e.pointerType !== 'mouse') return; var r = card.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; quieto = performance.now(); });
    // Salida al bajar, solo en el portátil: en el móvil, encoger la tarjeta mientras la barra del
    // navegador aparece y desaparece daba tirones
    function escena(h){
      if (innerWidth <= 1020){ if (card.style.scale){ card.style.scale = ''; txt.style.translate = ''; txt.style.opacity = ''; } return; }
      var p = Math.max(0, Math.min(1, scrollY / (h * .7))), e = p * p * (3 - 2 * p);
      txt.style.translate = '0 ' + (-e * 60).toFixed(1) + 'px';
      txt.style.opacity = (1 - e * .7).toFixed(3);
      card.style.scale = (1 - e * .06).toFixed(4);
    }
    card.addEventListener('pointerleave', function(){ tx = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(card);
    (function f(now){
      requestAnimationFrame(f);
      if (!visible || document.hidden) return;
      var w = card.clientWidth, h = card.clientHeight, t = (now - t0) / 1000;
      var gx = tx, gy = ty;
      if (gx === null || now - quieto > 4000){ gx = w * (.55 + .32 * Math.sin(t * .37)); gy = h * (.45 + .3 * Math.sin(t * .53 + 1)); }
      x += (gx - x) * .06; y += (gy - y) * .06;
      luz.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      bg.style.transform = 'translateY(' + (Math.min(scrollY, h) * .3).toFixed(1) + 'px)';
      if (hm) escena(h);
    })(t0);
  })();

  /* Proyectos: la vitrina pasa sola de un proyecto a otro (cada 6 s, solo mientras se ve) y al pulsar
     una pestaña salta a ese; con el ratón encima se para */
  (function(){
    var vt = document.querySelector('[data-vitrina]'); if (!vt) return;
    var tabs = [].slice.call(vt.querySelectorAll('.vt-tab')), slides = [].slice.call(vt.querySelectorAll('.vt-slide'));
    var cur = 0, T = 6000, quedan = T, t0 = 0, timer = null, visible = false, pausa = false;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    vt.style.setProperty('--vt-t', T / 1000 + 's');
    function ir(i){
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function(t, k){
        var on = k === cur;
        // Reinicia la barra de progreso de la pestaña
        if (on){ t.classList.remove('on'); void t.offsetWidth; }
        t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false');
        slides[k].classList.toggle('on', on);
      });
      var tab = tabs[cur], lista = tab.parentNode;
      if (lista.scrollWidth > lista.clientWidth) lista.scrollTo({ left:tab.offsetLeft - 16, behavior:'smooth' });
      quedan = T; arranca();
    }
    function para(){ if (timer){ clearTimeout(timer); timer = null; quedan -= performance.now() - t0; } }
    function arranca(){
      clearTimeout(timer); timer = null;
      if (reduce || !visible || pausa) return;
      t0 = performance.now(); timer = setTimeout(function(){ ir(cur + 1); }, Math.max(0, quedan));
    }
    tabs.forEach(function(t, k){ t.addEventListener('click', function(){ ir(k); }); });
    vt.addEventListener('pointerenter', function(e){ if (e.pointerType !== 'mouse') return; pausa = true; vt.classList.add('pausa'); para(); });
    vt.addEventListener('pointerleave', function(e){ if (e.pointerType !== 'mouse') return; pausa = false; vt.classList.remove('pausa'); arranca(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){
      visible = es[0].isIntersecting; vt.classList.toggle('pausa', !visible || pausa);
      if (visible) arranca(); else para();
    }, { threshold:.3 }).observe(vt);
    else { visible = true; arranca(); }
  })();

  /* Llamada final: el arco se construye al entrar y luego sube un poco al seguir bajando */
  (function(){
    var c = document.querySelector('[data-cta]'); if (!c) return;
    if (!('IntersectionObserver' in window)){ c.classList.add('in'); return; }
    var io = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ c.classList.add('in'); io.disconnect(); } }, { threshold:.35 });
    io.observe(c);
    var tick = false;
    function on(){ tick = false; var r = c.getBoundingClientRect(); c.style.setProperty('--cp', Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(3)); }
    addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(on); } }, { passive:true });
    on();
  })();

  /* Trabajo real: la tira se duplica una vez para que el bucle (CSS, de 0 a -50 %) no tenga corte.
     Las copias no se leen ni se anuncian */
  (function(){
    var pista = document.querySelector('[data-casos]'); if (!pista) return;
    [].slice.call(pista.children).forEach(function(c){
      var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true');
      [].forEach.call(d.querySelectorAll('img'), function(im){ im.alt = ''; });
      pista.appendChild(d);
    });
    // Avanza sola despacio; al tocarla, arrastrarla o pasar el ratón se para y sigue a los 2,5 s
    var v = pista.parentElement, n = pista.children.length / 2;
    var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pos = 0, last = 0, parada = false, reanuda = 0, visible = true;
    var vel = function(){ return innerWidth < 621 ? 26 : 38; }; // px por segundo
    var mitad = function(){ return pista.children[n].offsetLeft - pista.children[0].offsetLeft; };
    function para(){ parada = true; clearTimeout(reanuda); }
    function sigue(){ clearTimeout(reanuda); reanuda = setTimeout(function(){ pos = v.scrollLeft; parada = false; }, 2500); }
    v.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') para(); });
    v.addEventListener('pointerleave', function(e){ if (e.pointerType === 'mouse') sigue(); });
    v.addEventListener('touchstart', para, { passive:true });
    v.addEventListener('touchend', sigue, { passive:true });
    v.addEventListener('wheel', function(){ para(); sigue(); }, { passive:true });
    // bucle: si se pasa de una vuelta (o se arrastra hacia atrás del principio) salta a la copia
    v.addEventListener('scroll', function(){
      var m = mitad();
      if (v.scrollLeft >= m) { v.scrollLeft -= m; pos = v.scrollLeft; }
      else if (v.scrollLeft <= 0 && parada) { v.scrollLeft += m; pos = v.scrollLeft; }
    }, { passive:true });
    // arrastrar con el ratón en escritorio
    var x0 = 0, s0 = 0, movio = false, abajo = false;
    v.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse') return; abajo = true; movio = false; x0 = e.clientX; s0 = v.scrollLeft; para(); });
    addEventListener('pointermove', function(e){ if (!abajo) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4){ movio = true; v.classList.add('arrastra'); } v.scrollLeft = s0 - dx; });
    addEventListener('pointerup', function(){ if (!abajo) return; abajo = false; v.classList.remove('arrastra'); });
    v.addEventListener('click', function(e){ if (movio){ e.preventDefault(); e.stopPropagation(); movio = false; } }, true);
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(v);
    if (REDUCE) return;
    function paso(t){
      var dt = last ? Math.min(1, (t - last) / 1000) : 0; last = t;
      if (!parada && visible && !document.hidden){ pos += vel() * dt; var m = mitad(); if (pos >= m) pos -= m; v.scrollLeft = pos; }
      requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  })();

/* Móvil: puntos del carrusel de servicios */
(function(){
  var b = document.querySelector('.bento'), p = document.querySelectorAll('.bento-pista i');
  if (!b || !p.length) return;
  var t = false;
  b.addEventListener('scroll', function(){
    if (t) return; t = true;
    requestAnimationFrame(function(){
      t = false;
      var cards = b.querySelectorAll('.bn'), mid = b.scrollLeft + b.clientWidth / 2, best = 0, d = 1e9;
      [].forEach.call(cards, function(c, i){ var m = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (m < d){ d = m; best = i; } });
      [].forEach.call(p, function(x, i){ x.classList.toggle('on', i === best); });
    });
  }, { passive:true });
})();

/* Móvil: «Ver todas las preguntas» */
(function(){
  var btn = document.querySelector('[data-faq-mas]'), f = document.querySelector('[data-faq]');
  if (!btn || !f) return;
  btn.addEventListener('click', function(){ f.classList.remove('corta'); btn.remove(); });
})();

/* Qué hacemos: pestañas que pasan solas (7 s, con la barra), clic para elegir, deslizar en el móvil */
(function(){
  var e = document.querySelector('[data-esc]'); if (!e) return;
  var tabs = [].slice.call(e.querySelectorAll('.esc-tab')), ps = [].slice.call(e.querySelectorAll('.esc-panel'));
  var fila = e.querySelector('.esc-tabs'), cur = 0;
  function ir(i){
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function(t, k){ t.classList.toggle('on', k === cur); t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); });
    ps.forEach(function(p, k){ p.classList.toggle('on', k === cur); p.hidden = k !== cur; });
    if (fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left:tabs[cur].offsetLeft - 20, behavior:'smooth' });
  }
  tabs.forEach(function(t, k){
    t.addEventListener('click', function(){ ir(k); });
    t.querySelector('.esc-barra i').addEventListener('animationend', function(){ if (t.classList.contains('on')) ir(cur + 1); });
  });
  // con el ratón encima, o fuera de la pantalla, se para
  var dentro = false;
  e.addEventListener('mouseenter', function(){ dentro = true; e.classList.add('pausa'); });
  e.addEventListener('mouseleave', function(){ dentro = false; e.classList.remove('pausa'); });
  if ('IntersectionObserver' in window){
    e.classList.add('pausa');
    new IntersectionObserver(function(es){ if (!dentro) e.classList.toggle('pausa', !es[0].isIntersecting); }, { threshold:.3 }).observe(e);
  }
  // deslizar con el dedo sobre el escenario
  var esc = e.querySelector('.esc-escena'), x0 = null, y0 = 0;
  esc.addEventListener('touchstart', function(ev){ x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive:true });
  esc.addEventListener('touchend', function(ev){
    if (x0 === null) return;
    var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) ir(cur + (dx < 0 ? 1 : -1));
  }, { passive:true });
})();

/* Reseñas de la tira: se animan al entrar en la ventana y se preparan otra vez al salir */
(function(){
  var rs = [].slice.call(document.querySelectorAll('.cz-resena')); if (!rs.length) return;
  if (!('IntersectionObserver' in window)){ rs.forEach(function(r){ r.classList.add('ve'); }); return; }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(x){
      if (x.intersectionRatio >= .6) x.target.classList.add('ve');
      else if (!x.isIntersecting) x.target.classList.remove('ve');
    });
  }, { threshold:[0, .6] });
  rs.forEach(function(r){ io.observe(r); });
})();

/* Con ratón: al entrar en un proyecto, su web se recorre entera (la captura larga se pide en ese momento) */
(function(){
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  [].forEach.call(document.querySelectorAll('.cz[data-largo]'), function(f){
    var im = f.querySelector('.bp-pant img'), lista = false, dentro = false;
    if (!im) return;
    f.addEventListener('mouseenter', function(){
      dentro = true;
      if (lista){ f.classList.add('anda'); return; }
      var n = new Image();
      n.onload = function(){ lista = true; im.removeAttribute('height'); im.src = n.src; if (dentro) f.classList.add('anda'); };
      n.src = f.getAttribute('data-largo');
    });
    f.addEventListener('mouseleave', function(){ dentro = false; f.classList.remove('anda'); });
  });
})();
