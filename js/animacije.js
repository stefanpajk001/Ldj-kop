/* LDJ KOP: animacije (GSAP + ScrollTrigger)
   1) ulaz heroja  2) naslovi sekcija: žuta oznaka se "razvuče", naslov izađe
   3) kartice i liste ulaze redom  4) fotografije se "slegnu" pri ulasku
   Sve je vidljivo i bez JS-a; uz "smanji pokrete" animacija nema. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mm = gsap.matchMedia();

  mm.add({ veliki: '(min-width: 769px) and (prefers-reduced-motion: no-preference)', mali: '(max-width: 768px) and (prefers-reduced-motion: no-preference)' }, function (ctx) {
    var mali = ctx.conditions.mali, Y = mali ? 18 : 30;
    var E = 'power3.out';

    // 1) HERO: posle uvodne animacije (ako je ima)
    var uvod = document.querySelector('.uvod');
    var kasni = uvod && !document.documentElement.classList.contains('bez-uvoda') ? 0.75 : 0.05;
    var hero = document.querySelector('.hero, .stranica-hero');
    if (hero) {
      var tl = gsap.timeline({ delay: kasni, defaults: { ease: E } });
      var foto = hero.querySelector('.hero-foto img, .stranica-hero-foto img');
      if (foto) tl.from(foto, { scale: 1.12, duration: 1.8, ease: 'power2.out' }, 0);
      var blok = hero.querySelector('.hero-naslov-blok');
      var redovi = $('.h-red', hero);
      if (blok) tl.fromTo(blok, { '--crta': 0 }, { '--crta': 1, duration: 0.6, ease: 'power2.inOut' }, 0);
      if (redovi.length && !mali) tl.from(redovi, { yPercent: 60, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.1);
      else tl.from(hero.querySelector('h1'), { y: Y, opacity: 0, duration: 0.8 }, 0.1);
      tl.from($('.hero-lead, .stranica-lead, .mrvice', hero), { y: 20, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.45)
        .fromTo($('.hero-actions > *, .stranica-hero-dno > *', hero), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, clearProps: 'transform,opacity' }, 0.6);
    }

    // 2) NASLOVI SEKCIJA
    $('.eyebrow, .zm2-oznaka').forEach(function (oz) {
      if (oz.closest('.hero, .stranica-hero')) return;
      var h2 = oz.parentElement.querySelector('h2');
      var t = gsap.timeline({ defaults: { ease: E }, scrollTrigger: { trigger: oz, start: 'top 88%', once: true } });
      t.from(oz, { scaleX: 0, transformOrigin: '0% 50%', duration: 0.45, ease: 'power2.inOut' });
      if (h2) t.from(h2, { y: Y, opacity: 0, duration: 0.7 }, 0.2);
    });
    $('.mb-grupa-head, .poziv-row > div:first-child').forEach(function (h) {
      gsap.from(h.children, { y: Y, opacity: 0, duration: 0.7, stagger: 0.08, ease: E, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });

    // 3) KARTICE I LISTE: ulaze redom
    var grupe = ['.usluga', '.prednosti-lista > li', '.o-nama-tekst > *', '.zm2-stavka', '.cena-blok', '.mbk', '.forma-uvod', '.kontakt-kratko > div', '.poziv-dugmad > *'];
    grupe.forEach(function (sel) {
      var el = $(sel); if (!el.length) return;
      gsap.set(el, { opacity: 0, y: Y });
      ScrollTrigger.batch(el, {
        start: 'top 90%', once: true,
        onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 0.7, ease: E, stagger: 0.1, overwrite: true, clearProps: 'transform' }); }
      });
    });

    // 4) FOTOGRAFIJE: slegnu se (blago smanjenje uveličanja)
    $('.o-nama-foto, .zm2-foto').forEach(function (f) {
      gsap.from(f, { y: Y * 1.3, opacity: 0, duration: 0.9, ease: E, scrollTrigger: { trigger: f, start: 'top 85%', once: true } });
    });
    $('.usluga-klik > picture, .cena-foto picture, .mbk-foto picture').forEach(function (img) {
      gsap.from(img, { scale: 1.15, duration: 1.3, ease: 'power2.out', clearProps: 'transform', scrollTrigger: { trigger: img, start: 'top 92%', once: true } });
    });
  });
})();
