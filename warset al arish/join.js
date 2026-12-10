/* ورشة العريش — the join flow, in place.
   One glass sheet with two views (tradesman / homeowner).
   No backend: every endpoint comes from config.js. */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('has-js');

  var sheet = document.getElementById('sheet');
  if (!sheet) { return; }

  var panel = sheet.querySelector('.sheet-panel');
  var views = Array.prototype.slice.call(sheet.querySelectorAll('.sheet-view'));
  var cfg = window.WARSHA_CONFIG || {};
  var lastFocus = null;
  var openView = '';

  function viewEl(name) {
    for (var i = 0; i < views.length; i++) {
      if (views[i].getAttribute('data-view') === name) { return views[i]; }
    }
    return null;
  }

  function resetView(el) {
    var form = el.querySelector('form');
    var done = el.querySelector('.sheet-done');
    if (form) {
      form.reset();
      form.hidden = false;
      Array.prototype.forEach.call(form.querySelectorAll('.field.is-bad'), function (f) {
        f.classList.remove('is-bad');
      });
      var fail = form.querySelector('[data-fail]');
      if (fail) { fail.remove(); }
    }
    if (done) { done.hidden = true; }
    el.classList.remove('is-done');
  }

  function open(name, trade) {
    var el = viewEl(name);
    if (!el) { return; }
    lastFocus = document.activeElement;
    openView = name;

    views.forEach(function (v) {
      var active = v === el;
      v.classList.toggle('is-active', active);
      if (!active) { resetView(v); }
    });
    resetView(el);

    if (trade) {
      var sel = el.querySelector('select[name="trade"]');
      if (sel) {
        Array.prototype.forEach.call(sel.options, function (o) {
          if (o.value === trade) { sel.value = trade; }
        });
      }
    }

    var title = el.querySelector('h2');
    if (title) {
      if (!title.id) { title.id = 'sheet-' + name + '-title'; }
      if (panel) { panel.setAttribute('aria-labelledby', title.id); }
    }

    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    root.classList.add('is-locked');

    var first = el.querySelector('input, select, textarea');
    window.setTimeout(function () {
      if (first) { first.focus({ preventScroll: true }); }
      else if (panel) { panel.focus({ preventScroll: true }); }
    }, 120);
  }

  function close() {
    if (!sheet.classList.contains('is-open')) { return; }
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    root.classList.remove('is-locked');
    openView = '';
    if (lastFocus && lastFocus.focus) { lastFocus.focus({ preventScroll: true }); }
  }

  /* triggers */
  document.addEventListener('click', function (e) {
    var opener = e.target.closest ? e.target.closest('[data-sheet]') : null;
    if (opener) {
      e.preventDefault();
      open(opener.getAttribute('data-sheet'), opener.getAttribute('data-trade'));
      return;
    }
    var closer = e.target.closest ? e.target.closest('[data-close]') : null;
    if (closer && sheet.contains(closer)) {
      e.preventDefault();
      close();
    }
  });

  sheet.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('[data-forgot]') : null;
    if (!link) { return; }
    e.preventDefault();
    var note = document.getElementById('forgot-note');
    if (!note) { return; }
    var opening = !note.classList.contains('is-open');
    note.classList.toggle('is-open', opening);
    link.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });

  document.addEventListener('keydown', function (e) {
    if (!sheet.classList.contains('is-open')) { return; }
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') { return; }
    var f = panel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea');
    if (!f.length) { return; }
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- forms ---------- */

  function digits(v) { return (v || '').replace(/[^\d]/g, ''); }

  function validate(form) {
    var bad = [];
    Array.prototype.forEach.call(form.querySelectorAll('input, select, textarea'), function (el) {
      var field = el.closest('.field');
      if (!field) { return; }
      var ok = true;
      if (el.hasAttribute('required') && !el.value.trim()) { ok = false; }
      if (ok && el.type === 'tel') {
        var d = digits(el.value);
        ok = d.length >= 10 && d.length <= 15;
      }
      if (ok && el.type === 'password') {
        ok = el.value.trim().length >= 6;
      }
      if (ok && el.type === 'number') {
        var n = Number(el.value);
        ok = el.value !== '' && !isNaN(n) && n >= 0 && n <= 60;
      }
      field.classList.toggle('is-bad', !ok);
      if (!ok) { bad.push(el); }
    });
    if (bad.length) { bad[0].focus({ preventScroll: false }); }
    return bad.length === 0;
  }

  function ref() {
    var s = 'WSH-';
    var chars = '0123456789ABCDEF';
    for (var i = 0; i < 4; i++) { s += chars[Math.floor(Math.random() * chars.length)]; }
    return s;
  }

  function payload(kind, data) {
    var map = (cfg.fields && cfg.fields[kind]) || {};
    var out = {};
    Object.keys(data).forEach(function (k) {
      out[map[k] || k] = data[k];
    });
    out.kind = kind;
    return out;
  }

  function succeed(form, reference) {
    var view = form.closest('.sheet-view');
    var done = view.querySelector('.sheet-done');
    var msg = done.querySelector('.done-msg');
    var refEl = done.querySelector('.done-ref');
    var head = done.querySelector('h2');
    var kind = form.getAttribute('data-form');
    msg.textContent = (cfg.messages && cfg.messages[kind]) || 'وصلنا طلبك.';
    if (head && cfg.titles && cfg.titles[kind]) { head.textContent = cfg.titles[kind]; }
    if (reference) {
      refEl.textContent = reference;
      refEl.hidden = false;
    } else {
      refEl.textContent = '';
      refEl.hidden = true;
    }
    form.hidden = true;
    done.hidden = false;
    view.classList.add('is-done');
    var btn = done.querySelector('button');
    if (btn) { btn.focus({ preventScroll: true }); }
  }

  function fail(form) {
    var note = form.querySelector('[data-fail]');
    if (!note) {
      note = document.createElement('p');
      note.className = 'form-note';
      note.setAttribute('data-fail', '');
      form.appendChild(note);
    }
    note.textContent = 'مقدرناش نبعت الطلب دلوقتي. جرّب تاني، أو كلمنا على واتساب.';
  }

  sheet.addEventListener('input', function (e) {
    var field = e.target.closest ? e.target.closest('.field.is-bad') : null;
    if (field) { field.classList.remove('is-bad'); }
  });

  Array.prototype.forEach.call(sheet.querySelectorAll('form'), function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) { return; }

      var kind = form.getAttribute('data-form');
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });

      var endpoint = kind === 'join' ? cfg.joinEndpoint
        : kind === 'login' ? cfg.loginEndpoint
        : cfg.requestEndpoint;
      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'بنبعت…'; }

      function restore() { if (btn) { btn.disabled = false; btn.textContent = label; } }

      if (!endpoint || cfg.simulate) {
        var fakeRef = kind === 'login' ? '' : ref();
        window.setTimeout(function () { restore(); succeed(form, fakeRef); }, 420);
        return;
      }

      fetch(endpoint, {
        method: cfg.method || 'POST',
        headers: cfg.headers || { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload(kind, data))
      }).then(function (r) {
        if (!r.ok) { throw new Error('http ' + r.status); }
        return r.json().catch(function () { return {}; });
      }).then(function (res) {
        restore();
        succeed(form, (res && (res.ref || res.id)) || (kind === 'login' ? '' : ref()));
      }).catch(function () {
        restore();
        fail(form);
      });
    });
  });

  /* an anchor like #join with no JS still works: with JS we take it over */
  if (window.location.hash === '#join') { open('join'); }
  else if (window.location.hash === '#login') { open('login'); }
  else if (window.location.hash === '#sheet') { open('join'); }
})();
