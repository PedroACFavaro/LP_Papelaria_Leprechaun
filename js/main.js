(function () {
  'use strict';

  var WHATS = '5541998419738';
  var WHATS_MSG = 'Olá! Vi o site da Leprechaun Papelaria e queria mais informações.';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Links de WhatsApp (data-msg muda a mensagem pronta) */
  document.querySelectorAll('[data-whats]').forEach(function (a) {
    var msg = a.getAttribute('data-msg') || WHATS_MSG;
    a.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(msg);
  });
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ─────────────── Scroll suave ("gelinho") ───────────────
     Mesmos parâmetros do PortfolioPF / David Lima. */
  var lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 0.85,
      easing: function (t) { return 1 - Math.pow(1 - t, 3); },
      smoothWheel: true,
      smoothTouch: false
    });
  }

  /* Âncoras internas deslizam com o Lenis */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    var el = id === '#topo' ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === '#topo' ? 0 : el, { offset: -70, duration: 1.1 });
    else window.scrollTo({ top: id === '#topo' ? 0 : el.getBoundingClientRect().top + window.scrollY - 70, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ─────────────── Entrada do hero ─────────────── */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.documentElement.classList.add('is-ready'); });
  });

  /* ─────────────── Revelação ao entrar na tela ─────────────── */
  var revealEls = document.querySelectorAll('.reveal, .reveal-img, .reveal-card');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ─────────────── Loop de animação por frame ───────────────
     Parallax das fotos, faixa rolante que acelera com a rolagem,
     bandeiras do "volta às aulas" balançando, navbar grudada. */
  var nav = document.getElementById('nav');
  var fab = document.querySelector('.whats-fab');
  var marquee = document.getElementById('marquee');
  var parallaxEls = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var flags = [].slice.call(document.querySelectorAll('.flag'));
  var promo = document.querySelector('.promo');

  var mx = 0, mSpeed = 0, lastY = window.scrollY, vh = window.innerHeight;
  window.addEventListener('resize', function () { vh = window.innerHeight; });

  function frame(time) {
    if (lenis) lenis.raf(time);
    var y = lenis ? lenis.scroll : window.scrollY;
    var vel = lenis ? (lenis.velocity || 0) : (y - lastY);
    lastY = y;

    nav.classList.toggle('is-stuck', y > 30);
    fab.classList.toggle('is-on', y > vh * 0.6);

    if (!reduceMotion) {
      // Faixa: velocidade base + empurrão da rolagem, amortecido
      mSpeed += ((0.6 + Math.min(Math.abs(vel), 60) * 0.35) * (vel < 0 ? -1 : 1) - mSpeed) * 0.08;
      mx -= mSpeed;
      var half = marquee.scrollWidth / 2;
      if (half > 0) { if (mx <= -half) mx += half; if (mx > 0) mx -= half; }
      marquee.style.transform = 'translate3d(' + mx.toFixed(2) + 'px,0,0)';

      parallaxEls.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 em volta do centro
        var k = parseFloat(img.getAttribute('data-parallax')) || 0.1;
        // img tem 118% da moldura → pode andar até ~15% sem mostrar borda
        var t = Math.max(-15, Math.min(0, -7.5 + p * k * -100));
        img.style.transform = 'translate3d(0,' + t.toFixed(2) + '%,0)';
      });

      if (promo) {
        var pr = promo.getBoundingClientRect();
        if (pr.bottom > 0 && pr.top < vh) {
          var pp = (pr.top + pr.height / 2 - vh / 2) / vh;
          flags.forEach(function (f, i) {
            var dir = i % 2 ? 1 : -1;
            f.style.transform = 'translate3d(0,' + (pp * 60 * (i + 1) * 0.5).toFixed(1) + 'px,0) rotate(calc(var(--r) + ' + (pp * 10 * dir).toFixed(2) + 'deg))';
          });
        }
      }
    }
    requestAnimationFrame(frame);
  }

  // Duplica o conteúdo da faixa para o loop sem emenda
  marquee.innerHTML += marquee.innerHTML;
  requestAnimationFrame(frame);
})();
