// Syria Search LITE (v1.26, richiesta Ricky 2027-01-02): i risultati Google
// restano Google, leggeri e veloci. Niente sfondo foto, niente vetro, niente
// schede laterali Notizie/Shopping/Maps/Lens, niente fetch, niente observer
// continui. Restano solo due cose leggere:
//  1. AI Mode -> apre muse.ai con la domanda gia scritta (invia Ricky).
//  2. M blu piccola accanto alla barra -> chiede a Muse (invio automatico).
// La barra sezioni originaria Google non viene toccata, tranne nascondere le
// voci piccole gia rimosse prima (Notizie/Shopping/Maps/Lens/Strumenti...).
// Consenso cookie: non iniettiamo nessun overlay e nessuna regola CSS sulla
// pagina; l'unico elemento nostro e la M, che si nasconde se un dialogo di
// consenso e presente, cosi Accetta/Rifiuta restano sempre cliccabili.
(function () {
  'use strict';
  if (!/\/search/.test(window.location.pathname)) return;
  if (window.__syriaSearchLite) return;
  window.__syriaSearchLite = true;

  function currentQuery() {
    var input = document.querySelector('textarea[name="q"], input[name="q"]');
    var q = input && input.value ? input.value.trim() : '';
    if (!q) {
      try { q = (new URLSearchParams(window.location.search).get('q') || '').trim(); } catch (e) {}
    }
    return q;
  }
  function museUrl(mode, q) {
    q = typeof q === 'string' ? q : currentQuery();
    if (!q) return 'https://muse.ai';
    return 'https://muse.ai/?muse_q=' + encodeURIComponent(q) +
      (mode === 'prefill' ? '&muse_mode=prefill' : '');
  }
  function askMuse(mode) {
    var q = currentQuery();
    var url = museUrl(mode, q);
    if (!q) { window.location.assign(url); return; }
    try {
      var p = navigator.clipboard && navigator.clipboard.writeText(q);
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
    var item = {
      text: q, ts: Date.now(), mode: mode === 'prefill' ? 'prefill' : 'send',
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    };
    var gone = false;
    var go = function () {
      if (gone) return;
      gone = true;
      window.location.assign(url);
    };
    try {
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ muse_pending_question: item }, function () {
          try { void chrome.runtime.lastError; } catch (e) {}
          go();
        });
        setTimeout(go, 350);
        return;
      }
    } catch (e) {}
    go();
  }

  // --- AI Mode nativo -> Muse prefill (click delegato, una sola volta) ---
  function labelOf(el) {
    var t = (el.getAttribute && (el.getAttribute('aria-label') || '')) || '';
    if (!t && el.children && el.children.length <= 3) t = (el.textContent || '').trim();
    t = t.replace(/\s+/g, ' ').trim().toLowerCase();
    return t.length <= 24 ? t : '';
  }
  function isAiModeEl(el) {
    if (!el) return false;
    var href = (el.getAttribute && el.getAttribute('href')) || '';
    if (/[?&]udm=50(?:&|$)/.test(href)) return true;
    var label = labelOf(el);
    return label === 'ai mode' || label.indexOf('ai mode') === 0;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el = t && t.closest ? t.closest('a, button, [role="tab"], [role="button"]') : null;
    if (!el || !isAiModeEl(el)) return;
    var r = el.getBoundingClientRect();
    if (!(r.top < 460 && r.width > 0 && r.width < 340 && r.height < 90)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    askMuse('prefill');
  }, true);

  // Voci piccole della barra sezioni: nascoste come prima, in poche passate
  // mirate all'header (niente observer, niente scansioni di tutta la pagina).
  var REMOVE = ['Notizie', 'Shopping', 'Maps', 'Lens', 'Strumenti', 'Altro', 'Web', 'Video brevi', 'Libri', 'Finanza'];
  function pruneTabs() {
    document.querySelectorAll(
      '#hdtb a, #hdtb button, #top_nav a, #top_nav button, .MUFPAc a, .MUFPAc button, ' +
      '#hdtb-msb a, header a[href*="udm="], header a[href*="tbm="]'
    ).forEach(function (el) {
      if (el.dataset.syriaHidden) return;
      if (isAiModeEl(el)) {
        el.title = 'Apre Muse con la domanda già scritta: invii tu';
        if (el.tagName === 'A') el.setAttribute('href', museUrl('prefill'));
        return;
      }
      var raw = ((el.getAttribute && el.getAttribute('aria-label')) || (el.textContent || ''))
        .replace(/\s+/g, ' ').trim();
      if (REMOVE.indexOf(raw) === -1) return;
      var r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.width < 260 && r.top >= 0 && r.top < 420 && r.height > 0 && r.height < 70)) return;
      var wrap = el.closest('li') || el;
      wrap.dataset.syriaHidden = '1';
      wrap.style.setProperty('display', 'none', 'important');
    });
  }
  // Se Ricky cambia domanda, l'href AI Mode resta aggiornato (solo header).
  document.addEventListener('input', function (e) {
    if (e.target && e.target.name === 'q') pruneTabs();
  }, true);

  // --- M blu piccola, inline style, niente CSS di pagina ---
  var mBtn = null;
  function consentPresent() {
    // Dialoghi consenso Google noti: se ci sono, la M sparisce del tutto.
    return !!document.querySelector(
      '#xe7COe, [aria-label*="cookie" i], [role="dialog"][aria-label*="consenso" i], ' +
      'form[action*="consent"], a[href*="consent.google"]'
    );
  }
  function positionM() {
    if (!mBtn) return;
    if (consentPresent()) { mBtn.style.display = 'none'; return; }
    var bar = document.querySelector('.RNNXgb');
    if (!bar) { mBtn.style.display = 'none'; return; }
    var r = bar.getBoundingClientRect();
    if (r.width < 120 || r.bottom < 0) { mBtn.style.display = 'none'; return; }
    mBtn.style.display = 'flex';
    mBtn.style.left = (r.right + 10) + 'px';
    mBtn.style.top = (r.top + Math.max(0, (r.height - 38) / 2)) + 'px';
  }
  function addM() {
    if (mBtn || !document.body) return;
    mBtn = document.createElement('button');
    mBtn.type = 'button';
    mBtn.title = 'Chiedi a Muse';
    mBtn.setAttribute('aria-label', 'Chiedi a Muse');
    mBtn.style.cssText =
      'position:fixed;z-index:999;width:38px;height:38px;border:none;' +
      'background:transparent;cursor:pointer;display:none;align-items:center;' +
      'justify-content:center;padding:0;margin:0';
    var img = document.createElement('img');
    try { img.src = chrome.runtime.getURL('muse-m.png'); } catch (e) { img.alt = 'M'; }
    img.alt = 'Muse';
    img.style.cssText = 'width:32px;height:auto;display:block;pointer-events:none';
    mBtn.appendChild(img);
    mBtn.addEventListener('click', function () { askMuse('send'); });
    document.body.appendChild(mBtn);
    positionM();
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(positionM, 160);
  }, { passive: true });
  // La M segue la barra solo quando la pagina scorre via/torna: controllo
  // leggero con rAF, nessuna scansione DOM oltre alla barra stessa.
  var scrollTick = false;
  window.addEventListener('scroll', function () {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () { scrollTick = false; positionM(); });
  }, { passive: true });

  function init() {
    addM();
    pruneTabs();
    // Due passate tardive per markup popolato dopo, poi basta per sempre.
    setTimeout(function () { pruneTabs(); positionM(); }, 800);
    setTimeout(function () { pruneTabs(); positionM(); }, 2200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
