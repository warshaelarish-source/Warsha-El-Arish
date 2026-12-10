/* ورشة العريش — app.js
   Runs in the head, before paint. Settles the entrance and marks the
   page as JS-capable so the reveals can pre-hide. The reveals live in
   reveals.js. */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('has-js');
  var KEY = 'warsha-intro-v1';
  var seen = false;
  var reduce = false;

  try { seen = window.sessionStorage.getItem(KEY) === '1'; } catch (e) { seen = false; }
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduce = false; }

  if (seen || reduce) {
    root.classList.add('intro-off');
  } else {
    try { window.sessionStorage.setItem(KEY, '1'); } catch (e) {}
    var events = ['pointerdown', 'touchstart', 'keydown', 'wheel'];
    var off = function () {
      root.classList.add('intro-off');
      for (var i = 0; i < events.length; i++) {
        window.removeEventListener(events[i], off, true);
      }
    };
    for (var i = 0; i < events.length; i++) {
      window.addEventListener(events[i], off, true);
    }
    window.setTimeout(off, 1400);
  }

  /* Hide the things that will be revealed, before the first paint.
     If GSAP or reveals.js never arrive, this class is dropped again
     and the page is simply a page. */
  if (!reduce) {
    root.classList.add('js');
    window.setTimeout(function () { root.classList.remove('js'); }, 3500);
  }

})();
