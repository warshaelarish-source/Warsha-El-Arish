/* ورشة العريش — scroll reveals.
   Restrained: headline lines mask up, plates settle out of a slight
   scale, blocks rise a little. Transform and opacity only.
   If GSAP is missing, nothing is hidden and the page is just a page. */

(function () {
  'use strict';

  var root = document.documentElement;

  function release() {
    root.classList.remove('js');
    root.classList.add('reveals-off');
  }

  if (!window.gsap || !window.ScrollTrigger) { release(); return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { release(); return; }

  gsap.registerPlugin(ScrollTrigger);

  var D = 0.9;
  var E = 'power2.out';

  /* the hero, after the entrance veil has cleared */
  gsap.set('.hero h1', { opacity: 1 });
  gsap.set('.hero h1 .ln-i', { yPercent: 112 });
  gsap.set('.hero .lede, .hero .actions, .hero-meta', { y: 18, opacity: 0 });

  var veil = root.classList.contains('intro-off') ? 0 : 0.62;
  var tl = gsap.timeline({ delay: veil, defaults: { ease: E } });
  tl.to('.hero h1 .ln-i', { yPercent: 0, duration: 1.05, stagger: 0.09 }, 0)
    .to('.hero .lede', { y: 0, opacity: 1, duration: D }, 0.32)
    .to('.hero .actions', { y: 0, opacity: 1, duration: D }, 0.46)
    .to('.hero-meta', { y: 0, opacity: 1, duration: 0.7 }, 0.58);

  /* groups that rise as they arrive */
  function rise(selector, each, distance) {
    var els = gsap.utils.toArray(selector);
    if (!els.length) return;
    gsap.set(els, { y: distance || 22, opacity: 0 });
    ScrollTrigger.batch(els, {
      start: 'top 90%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { y: 0, opacity: 1, duration: D, ease: E, stagger: each || 0.08, overwrite: true });
      }
    });
  }

  rise('.facts-in .fact', 0.07, 14);
  rise('.sec-h > *', 0.08, 20);
  rise('.card', 0.09, 26);
  rise('.step', 0.08, 20);
  rise('.join-t > *', 0.07, 20);
  rise('.join li', 0.06, 12);
  rise('.client .btn, .client-list .fact', 0.07, 16);
  rise('.area', 0.03, 10);
  rise('.legal-card', 0.05, 18);
  rise('.ft-in > *', 0.08, 16);
  rise('.trades-note, .credits, .copy', 0.05, 10);

  /* plates settle out of a slight scale */
  gsap.utils.toArray('.card .plate, .band .plate, .join .plate').forEach(function (plate) {
    var img = plate.querySelector('img');
    if (!img) return;
    gsap.set(plate, { opacity: 0 });
    gsap.set(img, { scale: 1.06, transformOrigin: '50% 50%' });
    ScrollTrigger.create({
      trigger: plate,
      start: 'top 92%',
      once: true,
      onEnter: function () {
        gsap.to(plate, { opacity: 1, duration: 0.7, ease: 'power1.out' });
        gsap.to(img, { scale: 1, duration: 1.5, ease: 'power2.out' });
      }
    });
  });

  /* the statement */
  gsap.set('.statement', { y: 24, opacity: 0 });
  ScrollTrigger.create({
    trigger: '.statement-panel',
    start: 'top 86%',
    once: true,
    onEnter: function () { gsap.to('.statement', { y: 0, opacity: 1, duration: 1.1, ease: E }); }
  });

  /* anything already in view before GSAP was ready */
  ScrollTrigger.refresh();
})();
