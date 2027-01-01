// Syria Search su muse.ai: sfondo in parallelo con la nuova scheda
// (chrome.storage.local, chiave syria_search_bg, aggiornata a ogni cambio
// nella nuova scheda: cambi foto li e cambia anche qui, dal vivo) e tutti
// i riquadri in vetro trasparente sfumato, come Syria Search.
// I riquadri veri di muse.ai vengono riconosciuti dal loro sfondo opaco
// e marcati .syria-glass: niente selettori inventati sulle classi interne.
(function () {
  'use strict';
  if (document.getElementById('syria-muse-style')) return;

  var CSS = [
    'html{background:#0b1620!important}',
    'body{background:transparent!important;color:#eef2f8!important}',
    '#syria-muse-bg{position:fixed;inset:0;z-index:-2;pointer-events:none;contain:strict;transform:translateZ(0);display:grid;overflow:hidden;background:linear-gradient(135deg,#0f2027,#203a43,#2c5364)}',
    '#syria-muse-bg .cell{position:relative;overflow:hidden}',
    '#syria-muse-bg .fill{position:absolute;inset:-40px;background-size:cover;background-position:center;opacity:.55}',
    '#syria-muse-bg .img{position:absolute;inset:0;background-position:center;background-repeat:no-repeat}',
    '#syria-muse-bg.fit-cover .img{background-size:cover}',
    '#syria-muse-bg.fit-cover .fill{display:none}',
    '#syria-muse-bg.fit-contain .img{background-size:contain}',
    '#syria-muse-overlay{position:fixed;inset:0;z-index:-1;contain:strict;background:linear-gradient(180deg,rgba(6,10,16,.62) 0%,rgba(6,10,16,.10) 16%,rgba(6,10,16,.06) 58%,rgba(6,10,16,.55) 82%,rgba(6,10,16,.94) 100%);pointer-events:none}',
    // Contenitori strutturali: trasparenti, la foto si vede dietro
    'body>div,main,aside,nav,header,footer,section{background-color:transparent!important}',
    '.syria-clear{background:transparent!important;background-color:transparent!important;border-color:transparent!important;box-shadow:none!important}',
    // Riquadri in vetro: bolle, card, pannelli, menu, dialoghi
    '.syria-glass{background:rgba(10,16,24,.46)!important;background-color:rgba(10,16,24,.46)!important;border:1px solid rgba(255,255,255,.24)!important;box-shadow:0 6px 22px rgba(0,0,0,.26)!important;color:#eef2f8!important;backdrop-filter:blur(20px) saturate(1.35)!important;-webkit-backdrop-filter:blur(20px) saturate(1.35)!important}',
    '.syria-glass-strong{background:rgba(13,24,36,.50)!important;background-color:rgba(13,24,36,.50)!important;border:1px solid rgba(255,255,255,.38)!important;box-shadow:0 8px 26px rgba(0,0,0,.34)!important;color:#fff!important;backdrop-filter:blur(22px) saturate(1.35)!important;-webkit-backdrop-filter:blur(22px) saturate(1.35)!important}',
    '.syria-glass-user{background:rgba(255,214,178,.08)!important;background-color:rgba(255,214,178,.08)!important;border:1px solid rgba(255,214,178,.45)!important;box-shadow:0 6px 22px rgba(0,0,0,.20)!important;color:#fff!important;text-shadow:0 1px 8px rgba(0,0,0,.55);backdrop-filter:blur(24px) saturate(1.45)!important;-webkit-backdrop-filter:blur(24px) saturate(1.45)!important}',
    '.syria-glass-rail{background:rgba(10,18,28,.32)!important;background-color:rgba(10,18,28,.32)!important;border-right:1px solid rgba(255,255,255,.18)!important;color:#eef2f8!important;backdrop-filter:blur(20px) saturate(1.3)!important;-webkit-backdrop-filter:blur(20px) saturate(1.3)!important}',
    'div[class*="rounded"][class*="bg-"]:not(.syria-glass-user),section[class*="rounded"][class*="bg-"]:not(.syria-glass-user),article[class*="rounded"][class*="bg-"]:not(.syria-glass-user){background:rgba(10,16,24,.46)!important;background-color:rgba(10,16,24,.46)!important;border:1px solid rgba(255,255,255,.24)!important;color:#eef2f8!important;backdrop-filter:blur(20px) saturate(1.35)!important;-webkit-backdrop-filter:blur(20px) saturate(1.35)!important}',
    // Pulsanti e pillole: vetro leggero, hover piu chiaro
    'button,[role="button"]{color:#eef2f8}',
    '.syria-glass-btn{background:rgba(255,255,255,.13)!important;background-color:rgba(255,255,255,.13)!important;border:1px solid rgba(255,255,255,.26)!important;color:#eef2f8!important;box-shadow:none!important;backdrop-filter:blur(14px) saturate(1.3)!important;-webkit-backdrop-filter:blur(14px) saturate(1.3)!important}',
    '.syria-glass-btn:hover{background:rgba(255,255,255,.22)!important;background-color:rgba(255,255,255,.22)!important;color:#fff!important}',
    // Composer e campi: vetro forte, testo bianco, placeholder leggibile
    'textarea,input,[contenteditable="true"]{background:transparent!important;color:#fff!important;caret-color:#8ab4f8!important}',
    'textarea::placeholder,input::placeholder{color:rgba(255,255,255,.62)!important}',
    // Testi sul vetro
    '.syria-glass,.syria-glass-strong,.syria-glass-user,.syria-glass-rail{--syria-on-glass:#eef2f8}',
    'a{color:#8ab4f8}',
    '::selection{background:rgba(47,155,255,.45);color:#fff}',
    // Barre di scorrimento sottili e trasparenti
    '*{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.28) transparent}',
    '::-webkit-scrollbar{width:8px;height:8px}',
    '::-webkit-scrollbar-thumb{background:rgba(255,255,255,.26);border-radius:99px}',
    '::-webkit-scrollbar-track{background:transparent}'
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'syria-muse-style';
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  function buildBackground(cfg) {
    var old = document.getElementById('syria-muse-bg');
    if (old) old.remove();
    var oldOv = document.getElementById('syria-muse-overlay');
    if (oldOv) oldOv.remove();
    var urls = (cfg && Array.isArray(cfg.urls)) ? cfg.urls.filter(Boolean) : [];
    var fit = cfg && cfg.fit === 'contain' ? 'contain' : 'cover';
    var bg = document.createElement('div');
    bg.id = 'syria-muse-bg';
    bg.className = 'fit-' + fit;
    bg.setAttribute('aria-hidden', 'true');
    if (urls.length) {
      var cols = Math.ceil(Math.sqrt(urls.length));
      var rows = Math.ceil(urls.length / cols);
      bg.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
      bg.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
      urls.forEach(function (u) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        var fill = document.createElement('div');
        fill.className = 'fill';
        fill.style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")';
        var img = document.createElement('div');
        img.className = 'img';
        img.style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")';
        cell.append(fill, img);
        bg.appendChild(cell);
      });
    }
    var overlay = document.createElement('div');
    overlay.id = 'syria-muse-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    var host = document.body || document.documentElement;
    host.prepend(overlay);
    host.prepend(bg);
  }

  var bgSwapToken = 0;
  function buildBackgroundPreloaded(cfg) {
    var urls = (cfg && Array.isArray(cfg.urls)) ? cfg.urls.filter(Boolean) : [];
    if (!urls.length) { buildBackground(cfg); return; }
    var token = ++bgSwapToken;
    var pending = urls.length;
    var done = function () {
      if (token !== bgSwapToken) return;
      if (--pending <= 0) buildBackground(cfg);
    };
    urls.forEach(function (u) {
      var im = new Image();
      im.onload = done; im.onerror = done; im.src = u;
    });
    setTimeout(function () { if (token === bgSwapToken) buildBackground(cfg); }, 2500);
  }

  function readAndBuild() {
    try {
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get('syria_search_bg', function (data) {
          buildBackgroundPreloaded(data && data.syria_search_bg);
        });
        return;
      }
    } catch (e) {}
    buildBackground(null);
  }

  // --- Riconoscimento riquadri veri -------------------------------------
  // Un riquadro e un elemento con sfondo opaco, abbastanza grande da non
  // essere un'icona/avatar, con angoli arrotondati o a tutta altezza
  // (barra laterale). Gli interni gia dentro un riquadro marcato non
  // vengono rimarcati: niente scatola nella scatola.
  function parseRgb(value) {
    var m = /rgba?\(([^)]+)\)/.exec(value || '');
    if (!m) return null;
    var p = m[1].split(',').map(function (x) { return parseFloat(x); });
    if (p.length < 3 || p.some(isNaN)) return null;
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }

  function markGlass() {
    if (!document.body) return;
    var vw = window.innerWidth || 0;
    var vh = window.innerHeight || 0;
    var els = document.body.querySelectorAll('div,aside,nav,header,section,article,button,[role="dialog"],[role="menu"],[role="listbox"]');
    var marked = [];
    for (var i = 0; i < els.length && marked.length < 400; i++) {
      var el = els[i];
      if (el.id === 'syria-muse-bg' || el.id === 'syria-muse-overlay') continue;
      if (el.closest && el.closest('#syria-muse-bg,#syria-muse-overlay')) continue;
      if (el.classList.contains('syria-glass') || el.classList.contains('syria-glass-strong') ||
          el.classList.contains('syria-glass-user') || el.classList.contains('syria-glass-rail') ||
          el.classList.contains('syria-glass-btn') || el.classList.contains('syria-clear')) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 28) continue;
      // Contenitori grandi opachi (root app, colonne chat): trasparenti,
      // altrimenti coprono la foto anche se le bolle sono in vetro.
      if (rect.width >= vw * 0.5 && rect.height >= vh * 0.5) {
        var csBig = window.getComputedStyle(el);
        var bgBig = parseRgb(csBig.backgroundColor);
        if (bgBig && bgBig.a >= 0.82) el.classList.add('syria-clear');
        continue;
      }
      var cs = window.getComputedStyle(el);
      var bg = parseRgb(cs.backgroundColor);
      if (!bg || bg.a < 0.45) continue;
      var radius = parseFloat(cs.borderTopLeftRadius) || 0;
      var isRail = rect.height >= vh * 0.8 && rect.width <= 340 && rect.left <= 4;
      var isButton = el.tagName === 'BUTTON' || el.getAttribute('role') === 'button';
      var hasComposer = !!el.querySelector('textarea,[contenteditable="true"]');
      if (!isRail && !isButton && radius < 8 && !hasComposer) continue;
      // Dentro un riquadro gia marcato: lascia stare, a meno che non sia
      // un pulsante o il composer, che devono staccare dal fondo.
      var inside = el.parentElement && el.parentElement.closest &&
        el.parentElement.closest('.syria-glass,.syria-glass-strong,.syria-glass-user,.syria-glass-rail');
      if (inside && !isButton && !hasComposer) continue;
      var cls;
      if (isRail) cls = 'syria-glass-rail';
      else if (hasComposer) cls = 'syria-glass-strong';
      else if (isButton) cls = 'syria-glass-btn';
      else if (bg.r > bg.g + 28 && bg.g > bg.b + 10) cls = 'syria-glass-user'; // bolla calda utente
      else cls = 'syria-glass';
      el.classList.add(cls);
      marked.push(el);
    }
  }

  // La striscia nera sotto il composer: i contenitori che lo tengono
  // devono essere trasparenti, solo la pillola resta in vetro.
  function clearComposerAncestors() {
    if (!document.body) return;
    var fields = document.body.querySelectorAll('textarea,[contenteditable="true"]');
    fields.forEach(function (field) {
      var el = field.parentElement;
      var depth = 0;
      while (el && el !== document.body && depth < 6) {
        var rect = el.getBoundingClientRect();
        var isPill = el.classList.contains('syria-glass-strong');
        if (!isPill && rect.height > 0 && rect.height < 220) {
          el.classList.remove('syria-glass', 'syria-glass-btn');
          el.classList.add('syria-clear');
        }
        el = el.parentElement;
        depth++;
      }
    });
  }

  var markTimer = null;
  function scheduleMark() {
    if (markTimer) return;
    markTimer = setTimeout(function () {
      markTimer = null;
      try { markGlass(); clearComposerAncestors(); } catch (e) {}
    }, 180);
  }

  function start() {
    readAndBuild();
    scheduleMark();
    [400, 1000, 2000, 4000].forEach(function (ms) { setTimeout(scheduleMark, ms); });
    try {
      var observer = new MutationObserver(scheduleMark);
      observer.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);

  try {
    if (window.chrome && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'local' && changes.syria_search_bg) {
          buildBackgroundPreloaded(changes.syria_search_bg.newValue);
        }
      });
    }
  } catch (e) {}
})();
