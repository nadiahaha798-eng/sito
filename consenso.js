/* Banner cookie con caselle da spuntare.
   Scelta salvata nel browser (localStorage) per 6 mesi. "Rifiuta" e "Accetta tutti" hanno lo stesso peso.
   Si riapre da qualsiasi elemento con [data-cookie-open] o dall'indirizzo #cookie.
   Per sapere se una categoria è stata accettata: consenso.ok('id'). */
(function () {
  'use strict';
  var CFG = {
    key: 'rgConsent',
    cats: [{ id: 'nec', locked: true }, { id: 'stat' }],
    text: {"it": {"title": "Cookie e privacy", "intro": "Questo sito non usa cookie di profilazione né di statistica. Qui scegli cosa attivare, adesso e in futuro.", "policy": "Cookie Policy", "cats": {"nec": {"n": "Necessari", "d": "Ricordano la tua scelta sui cookie. Sempre attivi."}, "stat": {"n": "Statistiche e marketing", "d": "Oggi non ne usiamo. Se un giorno li aggiungiamo, restano spenti finché non li accetti."}}, "no": "Rifiuta", "yes": "Accetta tutti", "save": "Salva scelte", "manage": "Gestisci cookie"}},
    css: "#ckb{position:fixed;left:20px;bottom:20px;z-index:93;width:min(430px,calc(100vw - 24px));max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow:auto;background:#F9F6F1;color:#151B25;border:1px solid #DDD5C9;border-radius:6px;padding:20px;box-shadow:0 24px 60px -20px rgba(0,0,0,.5);font:400 14px/1.5 \"Manrope\",system-ui,sans-serif;opacity:0;transform:translateY(14px);transition:opacity .35s,transform .35s;box-sizing:border-box;text-align:left}#ckb[hidden]{display:none}#ckb.on{opacity:1;transform:none}#ckb:focus{outline:none}#ckb *{box-sizing:border-box}#ckb h3{margin:0 0 6px;font:700 18px/1.2 \"Manrope\",system-ui,sans-serif;color:#151B25;letter-spacing:0;text-transform:none}#ckb p{margin:0 0 12px;color:#5F6368;font-size:14px;line-height:1.5}#ckb a{color:#151B25;text-decoration:underline;text-underline-offset:2px;font-weight:600}.ckb-r{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid #DDD5C9;cursor:pointer;position:relative}.ckb-l{cursor:default}.ckb-r input{position:absolute;opacity:0;width:22px;height:22px;left:0;top:11px;margin:0}.ckb-b{flex:none;width:24px;height:24px;border:2px solid #151B25;border-radius:6px;display:grid;place-items:center;margin-top:1px;background:#fff;transition:background .15s,border-color .15s}.ckb-b::after{content:\"\";width:11px;height:6px;border-left:3px solid #fff;border-bottom:3px solid #fff;transform:rotate(-45deg) translate(1px,-1px) scale(0);transition:transform .15s}.ckb-r input:checked+.ckb-b{background:#CF5F14;border-color:#CF5F14}.ckb-r input:checked+.ckb-b::after{transform:rotate(-45deg) translate(1px,-1px) scale(1)}.ckb-r input:focus-visible+.ckb-b{outline:3px solid #CF5F14;outline-offset:2px}.ckb-l .ckb-b{opacity:.6}.ckb-x{min-width:0}.ckb-x b{display:block;font-weight:700;font-size:15px}.ckb-x small{display:block;color:#5F6368;font-size:13px;line-height:1.4;margin-top:1px}.ckb-a{display:flex;gap:10px;margin:6px 0 10px;border-top:1px solid #DDD5C9;padding-top:14px}#ckb button{font:700 14px/1 \"Manrope\",system-ui,sans-serif;min-height:46px;border-radius:4px;cursor:pointer;letter-spacing:0;text-transform:none}#ckb .ckb-a button{flex:1;background:#CF5F14;color:#fff;border:2px solid #CF5F14}#ckb #ckb-ok{width:100%;background:transparent;color:#151B25;border:2px solid #151B25}#ckb button:hover{filter:brightness(.94)}#ckb button:focus-visible{outline:3px solid #151B25;outline-offset:2px}@media(max-width:640px){#ckb{left:12px;right:12px;width:auto;bottom:12px;padding:16px}}@media(prefers-reduced-motion:reduce){#ckb,.ckb-b,.ckb-b::after{transition:none}}",
    policyHref: '/#cookie-policy',
    openPolicy: function () { var b = d.querySelector('[data-legal="cookie"]'); if (b) { b.click(); return true; } return false; },
    footer: function (doc) {
      if (doc.querySelector('[data-cookie-open]')) return;
      var g = doc.querySelector('.ft-grid');
      if (!g || !g.lastElementChild) return;
      g.lastElementChild.insertAdjacentHTML('beforeend', '<a href="/#privacy-policy">Privacy Policy</a><a href="/#cookie-policy">Cookie Policy</a><a href="#" data-cookie-open>Gestisci cookie</a>');
    },
    afterLoad: function () {
      var m = /^#(privacy|cookie)-policy$/.exec(location.hash);
      if (!m) return;
      var go = function () { var b = d.querySelector('[data-legal="' + m[1] + '"]'); if (b) b.click(); };
      if (d.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', function () { setTimeout(go, 300); });
    }
  };
  var d = document, KEY = CFG.key, MAX = 180 * 864e5;
  var cats = CFG.cats, ui = null, state = null, shown = false;

  function lang() {
    var l = (CFG.langFn ? CFG.langFn() : 'it') || 'it';
    return CFG.text[l] ? l : 'it';
  }
  function T() { return CFG.text[lang()]; }
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      return c && c.c && Date.now() - c.t < MAX ? c : null;
    } catch (e) { return null; }
  }
  function write(c) {
    state = { v: 1, t: Date.now(), c: c };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    apply();
  }
  function ok(id) {
    if (!state) state = read();
    return !!(state && state.c && state.c[id]);
  }
  function apply() {
    try { if (CFG.onChange) CFG.onChange(state ? state.c : null); } catch (e) { }
    try { d.dispatchEvent(new CustomEvent('consenso', { detail: state ? state.c : {} })); } catch (e) { }
  }

  function css() {
    var s = d.createElement('style');
    s.textContent = CFG.css;
    d.head.appendChild(s);
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function build() {
    if (ui) return;
    css();
    ui = d.createElement('div');
    ui.id = 'ckb';
    ui.setAttribute('role', 'dialog');
    ui.setAttribute('aria-labelledby', 'ckb-t');
    ui.setAttribute('data-lenis-prevent', '');
    ui.tabIndex = -1;
    ui.hidden = true;
    d.body.appendChild(ui);
    ui.addEventListener('click', function (e) {
      var b = e.target.closest('button,a');
      if (!b) return;
      if (b.id === 'ckb-no') { e.preventDefault(); save(false); }
      else if (b.id === 'ckb-yes') { e.preventDefault(); save(true); }
      else if (b.id === 'ckb-ok') { e.preventDefault(); save(null); }
      else if (b.getAttribute('data-policy') !== null) { if (CFG.openPolicy && CFG.openPolicy(e)) e.preventDefault(); }
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shown) close(); });
  }
  function render() {
    if (!ui) return;
    var t = T(), cur = (state && state.c) || {}, h = '';
    h += '<h3 id="ckb-t">' + esc(t.title) + '</h3>';
    h += '<p>' + esc(t.intro) + ' <a href="' + esc(CFG.policyHref) + '" data-policy>' + esc(t.policy) + '</a></p>';
    cats.forEach(function (c) {
      var x = t.cats[c.id];
      h += '<label class="ckb-r' + (c.locked ? ' ckb-l' : '') + '"><input type="checkbox" data-c="' + c.id + '"' +
        (c.locked ? ' checked disabled' : (cur[c.id] ? ' checked' : '')) + '><span class="ckb-b" aria-hidden="true"></span>' +
        '<span class="ckb-x"><b>' + esc(x.n) + '</b><small>' + esc(x.d) + '</small></span></label>';
    });
    h += '<div class="ckb-a"><button type="button" id="ckb-no">' + esc(t.no) + '</button><button type="button" id="ckb-yes">' + esc(t.yes) + '</button></div>';
    h += '<button type="button" id="ckb-ok">' + esc(t.save) + '</button>';
    ui.innerHTML = h;
    ui.setAttribute('aria-label', t.title);
  }
  function save(all) {
    var c = {};
    cats.forEach(function (k) {
      if (k.locked) { c[k.id] = true; return; }
      if (all === true) c[k.id] = true;
      else if (all === false) c[k.id] = false;
      else { var i = ui.querySelector('input[data-c="' + k.id + '"]'); c[k.id] = !!(i && i.checked); }
    });
    write(c);
    close();
  }
  function open() {
    build();
    state = state || read();
    render();
    ui.hidden = false;
    requestAnimationFrame(function () { ui.classList.add('on'); });
    shown = true;
    try { ui.focus({ preventScroll: true }); } catch (e) { }
  }
  function close() {
    if (!ui) return;
    ui.classList.remove('on');
    ui.hidden = true;
    shown = false;
  }
  function labels() {
    var t = T();
    [].forEach.call(d.querySelectorAll('[data-cookie-open]'), function (a) { a.textContent = t.manage; });
  }
  function boot() {
    state = read();
    labels();
    d.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-cookie-open]') : null;
      if (a) { e.preventDefault(); open(); }
    });
    if (CFG.footer) CFG.footer(d, labels);
    labels();
    if (CFG.watchLang) CFG.watchLang(function () { labels(); if (shown) render(); });
    apply();
    var wantOpen = /(^|[#&?])cookie($|&)/.test(location.hash);
    if (wantOpen) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    }
    addEventListener('hashchange', function () {
      if (/^#cookie$/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } open(); }
    });
    if (CFG.afterLoad) CFG.afterLoad();
    if (state && !wantOpen) return;
    var tries = 0, t0 = Date.now();
    (function wait() {
      var ready = CFG.ready ? CFG.ready() : true;
      if ((ready && Date.now() - t0 > (wantOpen ? 0 : 1200)) || ++tries > 80) open();
      else setTimeout(wait, 250);
    })();
  }

  window.consenso = { ok: ok, open: open };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
