// Porta in chat Muse la domanda scritta nella nuova scheda o in Syria Search.
// La domanda arriva da chrome.storage.local (chiave muse_pending_question,
// con timestamp) e/o dal parametro URL ?muse_q=. Viene consumata una sola
// volta: rimossa dallo storage e segnata in sessionStorage, così un reload
// della pagina non la reinvia né la riscrive.
// Due modi: 'send' (Chiedi a Muse/M nuova scheda) inserisce e invia da solo;
// 'prefill' (AI Mode Syria Search) inserisce soltanto: l'invio lo fa Ricky
// manualmente in Muse.
(function () {
  'use strict';

  var STORAGE_KEY = 'muse_pending_question';
  var MAX_AGE_MS = 2 * 60 * 1000;      // domanda valida solo se recente
  var WAIT_COMPOSER_MS = 20000;        // tempo max per trovare il composer
  var POLL_MS = 250;

  function sessionGuardKey(id) { return 'muse_autosend_done_' + id; }

  function alreadySent(id) {
    try { return !!sessionStorage.getItem(sessionGuardKey(id)); } catch (e) { return false; }
  }
  function markSent(id) {
    try { sessionStorage.setItem(sessionGuardKey(id), '1'); } catch (e) {}
  }

  function questionFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get('muse_q');
      var mode = params.get('muse_mode') === 'prefill' ? 'prefill' : 'send';
      if (q) {
        // Togli i parametri dall'indirizzo: reload e cronologia puliti.
        params.delete('muse_q');
        params.delete('muse_mode');
        var clean = window.location.pathname +
          (params.toString() ? '?' + params.toString() : '') +
          window.location.hash;
        window.history.replaceState(null, '', clean);
      }
      return { text: q ? q.trim() : '', mode: mode };
    } catch (e) { return { text: '', mode: 'send' }; }
  }

  function questionFromStorage() {
    return new Promise(function (resolve) {
      try {
        if (!window.chrome || !chrome.storage || !chrome.storage.local) {
          resolve(null); return;
        }
        chrome.storage.local.get(STORAGE_KEY, function (data) {
          var item = data && data[STORAGE_KEY];
          // Consuma subito: una sola volta, anche se poi qualcosa va storto.
          chrome.storage.local.remove(STORAGE_KEY);
          if (item && item.text && Date.now() - (item.ts || 0) < MAX_AGE_MS) {
            resolve(item);
          } else {
            resolve(null);
          }
        });
      } catch (e) { resolve(null); }
    });
  }

  function isVisible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 10) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function composerScore(el) {
    var hint = ((el.getAttribute('placeholder') || '') + ' ' +
      (el.getAttribute('aria-label') || '') + ' ' +
      (el.getAttribute('data-placeholder') || '')).toLowerCase();
    var score = 0;
    if (/message|messaggio|scrivi|chiedi|ask|reply|rispondi/.test(hint)) score += 5;
    if (/search|cerca/.test(hint)) score -= 10;
    if (el.tagName === 'TEXTAREA') score += 2;
    if (el.isContentEditable) score += 2;
    // Il composer sta in basso nella pagina.
    var r = el.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.4) score += 2;
    return score;
  }

  function findComposer() {
    var candidates = Array.prototype.slice.call(document.querySelectorAll(
      'textarea, [contenteditable="true"], [contenteditable=""], [role="textbox"]'
    )).filter(isVisible);
    if (!candidates.length) return null;
    candidates.sort(function (a, b) { return composerScore(b) - composerScore(a); });
    return candidates[0];
  }

  function composerText(el) {
    return (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')
      ? el.value : (el.innerText || el.textContent || '');
  }

  function insertText(el, text) {
    el.focus();
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      // Setter nativo: React registra il cambio solo così.
      var proto = el.tagName === 'TEXTAREA'
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      var current = el.value;
      var next = current.trim() ? current.replace(/\s+$/, '') + '\n' + text : text;
      setter.call(el, next);
      try { el.setSelectionRange(next.length, next.length); } catch (e) {}
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      // Contenteditable (ProseMirror & simili): insertText come un incolla vero.
      var selection = window.getSelection();
      selection.selectAllChildren(el);
      selection.collapseToEnd();
      var currentText = composerText(el).trim();
      var toInsert = currentText ? '\n' + text : text;
      var ok = false;
      try { ok = document.execCommand('insertText', false, toInsert); } catch (e) {}
      if (!ok) {
        el.textContent = currentText ? currentText + '\n' + text : text;
        el.dispatchEvent(new InputEvent('input', {
          bubbles: true, inputType: 'insertText', data: text
        }));
      }
    }
  }

  function findSendButton(composer) {
    var buttons = Array.prototype.slice.call(
      document.querySelectorAll('button, [role="button"]')
    ).filter(function (b) {
      if (b.disabled) return false;
      var r = b.getBoundingClientRect();
      var style = window.getComputedStyle(b);
      return r.width >= 18 && r.height >= 18 &&
        style.display !== 'none' && style.visibility !== 'hidden';
    });
    var scored = buttons.map(function (b) {
      var hint = ((b.getAttribute('aria-label') || '') + ' ' +
        (b.getAttribute('title') || '') + ' ' +
        (b.getAttribute('data-testid') || '')).toLowerCase();
      var score = 0;
      if (/send|invia|submit/.test(hint)) score += 10;
      if (b.type === 'submit') score += 4;
      // Vicino al composer = più probabile che sia l'invio.
      var br = b.getBoundingClientRect();
      var cr = composer.getBoundingClientRect();
      if (Math.abs(br.top - cr.top) < 120 && br.left > cr.left) score += 3;
      return { b: b, score: score };
    }).filter(function (x) { return x.score >= 10; });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.length ? scored[0].b : null;
  }

  function pressEnter(el) {
    ['keydown', 'keypress', 'keyup'].forEach(function (type) {
      el.dispatchEvent(new KeyboardEvent(type, {
        key: 'Enter', code: 'Enter', keyCode: 13, which: 13,
        bubbles: true, cancelable: true
      }));
    });
  }

  function trySend(composer, text, attempt) {
    var btn = findSendButton(composer);
    if (btn) btn.click();
    else pressEnter(composer);

    // Verifica: se dopo un po' il testo è ancora nel composer, riprova una volta.
    setTimeout(function () {
      if (composerText(composer).indexOf(text) !== -1 && attempt < 2) {
        var btn2 = findSendButton(composer);
        if (btn2 && attempt === 0) { btn2.click(); }
        else pressEnter(composer);
        setTimeout(function () {}, 0);
        if (attempt === 0) trySendCheck(composer, text);
      }
    }, 1200);
  }
  function trySendCheck(composer, text) {
    setTimeout(function () {
      if (composerText(composer).indexOf(text) !== -1) pressEnter(composer);
    }, 1200);
  }

  function waitAndInsert(text, id, mode) {
    var started = Date.now();
    var timer = setInterval(function () {
      var composer = findComposer();
      if (composer) {
        clearInterval(timer);
        if (alreadySent(id)) return;
        markSent(id);
        insertText(composer, text);
        composer.focus();
        if (mode === 'prefill') return; // AI Mode: invio manuale di Ricky
        // Piccola pausa perché React registri il testo e abiliti l'invio.
        setTimeout(function () { trySend(composer, text, 0); }, 350);
      } else if (Date.now() - started > WAIT_COMPOSER_MS) {
        clearInterval(timer);
        // Composer mai trovato (es. login): la domanda resta negli appunti,
        // copiata dalla nuova scheda. Niente invii alla cieca.
      }
    }, POLL_MS);
  }

  var urlQuestion = questionFromUrl();
  questionFromStorage().then(function (item) {
    var text = (item && item.text) || urlQuestion.text;
    if (!text) return; // barra vuota: apre Muse e basta
    // Il modo salvato nello storage vince; altrimenti quello nell'URL.
    var mode = (item && item.mode === 'prefill') ? 'prefill'
      : (item && item.mode === 'send') ? 'send'
      : urlQuestion.mode;
    var id = (item && item.id) || ('url-' + text.length + '-' +
      Array.prototype.reduce.call(text, function (a, c) {
        return (a * 31 + c.charCodeAt(0)) >>> 0;
      }, 7));
    if (alreadySent(id)) return;
    waitAndInsert(text, id, mode);
  });
})();
