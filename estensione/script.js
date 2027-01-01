const clockEl = document.getElementById('clock');
const greetingEl = document.getElementById('greeting');
const notesEl = document.getElementById('quick-notes');
const shortcutsGrid = document.getElementById('shortcuts-grid');
const settingsBtn = document.getElementById('settings-btn');
const settingsPanel = document.getElementById('settings-panel');
const inputName = document.getElementById('input-name');
const inputTheme = document.getElementById('input-theme');
const inputBgUrl = document.getElementById('input-bg-url');
const inputBgFit = document.getElementById('input-bg-fit');
const bgHistoryEl = document.getElementById('bg-history');
const bgHistoryEmptyEl = document.getElementById('bg-history-empty');
const collageBgEl = document.getElementById('collage-bg');

// Modal Elements
const modal = document.getElementById('shortcut-modal');
const modalName = document.getElementById('modal-name');
const modalUrl = document.getElementById('modal-url');
const btnCancel = document.getElementById('modal-cancel');
const btnSave = document.getElementById('modal-save');

let config = JSON.parse(localStorage.getItem('newtab_config')) || {
  name: '',
  theme: 'aurora',
  bgUrl: '',
  bgFit: 'cover',
  bgHistory: [],
  notes: '',
  shortcuts: [
    { name: 'YouTube', url: 'https://youtube.com' }
  ]
};

function saveConfig() {
  localStorage.setItem('newtab_config', JSON.stringify(config));
  // Syria Search: condividi sfondo e modalità con la pagina risultati
  // Google (content script), aggiornata a ogni cambio qui nella nuova scheda.
  try {
    if (window.chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        syria_search_bg: {
          urls: parseBgUrls(config.bgUrl),
          fit: config.bgFit === 'contain' ? 'contain' : 'cover',
          theme: config.theme
        }
      });
    }
  } catch(e) {}
}

if (!Array.isArray(config.bgHistory)) config.bgHistory = [];
if (config.bgFit !== 'cover' && config.bgFit !== 'contain') config.bgFit = 'cover';

function bgNameFromUrl(url) {
  try {
    const u = new URL(url);
    const file = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '');
    const clean = file.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
    return clean || u.hostname;
  } catch(e) { return 'Sfondo'; }
}

function addBgToHistory(url) {
  url = (url || '').trim();
  if (!url) return;
  try { new URL(url); } catch(e) { return; }
  if (!config.bgHistory.some(item => item.url === url)) {
    config.bgHistory.unshift({ name: bgNameFromUrl(url), url });
  }
}

function renderBgHistory() {
  bgHistoryEl.innerHTML = '';
  bgHistoryEmptyEl.style.display = config.bgHistory.length ? 'none' : 'block';
  config.bgHistory.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'bg-history-item' + (item.url === config.bgUrl ? ' active' : '');

    const thumb = document.createElement('img');
    thumb.src = item.url;
    thumb.alt = item.name;
    thumb.title = 'Usa questo sfondo';
    thumb.onclick = () => {
      config.bgUrl = item.url;
      saveConfig(); applyBackground(); renderBgHistory();
    };

    const name = document.createElement('span');
    name.className = 'bg-history-name';
    name.textContent = item.name;
    name.title = item.url;
    name.onclick = thumb.onclick;

    const renameBtn = document.createElement('button');
    renameBtn.className = 'bg-history-btn';
    renameBtn.innerHTML = SYRIA_ICONS['pencil'];
    renameBtn.title = 'Rinomina';
    renameBtn.onclick = () => {
      const nuovo = prompt('Nome dello sfondo:', item.name);
      if (nuovo && nuovo.trim()) {
        item.name = nuovo.trim();
        saveConfig(); renderBgHistory();
      }
    };

    const delBtn = document.createElement('button');
    delBtn.className = 'bg-history-btn delete';
    delBtn.innerHTML = SYRIA_ICONS['x'];
    delBtn.title = 'Cancella dalla cronologia';
    delBtn.onclick = () => {
      config.bgHistory.splice(index, 1);
      saveConfig(); renderBgHistory();
    };

    row.append(thumb, name, renameBtn, delBtn);
    bgHistoryEl.appendChild(row);
  });
}

function updateTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${hours}:${minutes}:${seconds}`;

  let saluto = 'Buonasera';
  if (now.getHours() < 12) saluto = 'Buongiorno';
  else if (now.getHours() < 18) saluto = 'Buon pomeriggio';
  greetingEl.textContent = config.name ? `${saluto}, ${config.name}!` : `${saluto}!`;
}

function parseBgUrls(value) {
  // Accetta link separati da righe, spazi o virgole; tollera testo intorno
  // e link senza protocollo (www.). I link rotti vengono scartati.
  const text = value || '';
  const found = text.match(/https?:\/\/[^\s,;]+|www\.[^\s,;]+/gi) || [];
  const urls = [];
  found.forEach(raw => {
    let u = raw.replace(/[\])}>"']+$/, '');
    if (/^www\./i.test(u)) u = 'https://' + u;
    try {
      const parsed = new URL(u);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return;
      if (!urls.includes(u)) urls.push(u);
    } catch(e) { /* link rotto: scartato */ }
  });
  return urls;
}

function applyBackground() {
  const urls = parseBgUrls(config.bgUrl);
  if (urls.length >= 1) {
    // 1 link = sfondo singolo, più link = collage. Stessa resa:
    // cover = tutto schermo senza bordi sfumati;
    // contain = immagine intera, colori espansi sfumati dietro.
    const cols = Math.ceil(Math.sqrt(urls.length));
    const rows = Math.ceil(urls.length / cols);
    document.body.style.backgroundImage = '';
    document.body.classList.remove('theme-aurora', 'theme-sunset', 'theme-ocean', 'theme-minimal');
    collageBgEl.className = 'collage-bg on fit-' + config.bgFit;
    collageBgEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    collageBgEl.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    collageBgEl.innerHTML = '';
    urls.forEach(u => {
      const cell = document.createElement('div');
      cell.className = 'collage-cell';
      const fill = document.createElement('div');
      fill.className = 'fill';
      fill.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`;
      const img = document.createElement('div');
      img.className = 'img';
      img.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`;
      cell.append(fill, img);
      collageBgEl.appendChild(cell);
    });
  } else {
    collageBgEl.className = 'collage-bg';
    collageBgEl.innerHTML = '';
    document.body.style.backgroundImage = '';
    document.body.style.backgroundSize = '';
    document.body.style.backgroundPosition = '';
    document.body.classList.remove('theme-aurora', 'theme-sunset', 'theme-ocean', 'theme-minimal');
    document.body.classList.add(`theme-${config.theme}`);
  }
  inputTheme.value = config.theme;
  inputBgFit.value = config.bgFit;
  // NON riscrivere la textarea mentre l'utente scrive/incolla:
  // era questo a cancellare Invio/spazi e impedire il secondo link.
  if (document.activeElement !== inputBgUrl) inputBgUrl.value = config.bgUrl;
}

function renderShortcuts() {
  shortcutsGrid.innerHTML = '';
  
  // Renderizza i link esistenti
  config.shortcuts.forEach((item, index) => {
    const a = document.createElement('a');
    a.href = item.url;
    a.className = 'shortcut-item';

    // 1. Estrae in automatico il dominio per trovare il logo
    let domain = '';
    try {
      domain = new URL(item.url).hostname;
    } catch(e) {}

    // 2. Crea l'immagine del logo (Logo automatico da Google Favicon)
    const img = document.createElement('img');
    img.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    img.alt = item.name;

    // 3. Crea il testo sotto
    const span = document.createElement('span');
    span.className = 'shortcut-text';
    span.textContent = item.name;

    // Tasto elimina
    const delBtn = document.createElement('button');
    delBtn.className = 'delete-shortcut';
    delBtn.innerHTML = SYRIA_ICONS['x'];
    delBtn.onclick = (e) => {
      e.preventDefault();
      config.shortcuts.splice(index, 1);
      saveConfig();
      renderShortcuts();
    };

    a.appendChild(img);
    a.appendChild(span);
    a.appendChild(delBtn);
    shortcutsGrid.appendChild(a);
  });

  // Aggiunge il tasto "+" alla fine
  const addBtn = document.createElement('div');
  addBtn.className = 'add-shortcut-btn';
  
  const iconSpan = document.createElement('span');
  iconSpan.className = 'add-icon';
  iconSpan.innerHTML = SYRIA_ICONS['plus'];
  
  const textSpan = document.createElement('span');
  textSpan.className = 'shortcut-text';
  textSpan.textContent = 'Aggiungi';

  addBtn.appendChild(iconSpan);
  addBtn.appendChild(textSpan);

  addBtn.onclick = () => {
    modal.classList.remove('hidden');
    modalName.focus();
  };
  shortcutsGrid.appendChild(addBtn);
}

// Icone Lucide ufficiali: ingranaggio vero e Lens, stesso stile
settingsBtn.innerHTML = SYRIA_ICONS['settings'];
const lensBtnInit = document.getElementById('lens-search-btn');
if (lensBtnInit) lensBtnInit.innerHTML = SYRIA_ICONS['scan-search'];

// Impostazioni Listeners
settingsBtn.addEventListener('click', () => settingsPanel.classList.toggle('hidden'));

inputName.value = config.name;
inputName.addEventListener('input', (e) => {
  config.name = e.target.value;
  saveConfig(); updateTime();
});

inputTheme.addEventListener('change', (e) => {
  config.theme = e.target.value;
  config.bgUrl = ''; // Tema attivo, ma la cronologia sfondi resta salvata
  saveConfig(); applyBackground();
});

let bgHistoryTimer = null;
inputBgUrl.addEventListener('input', (e) => {
  // Valore grezzo, senza trim: separatori e righe devono restare.
  config.bgUrl = e.target.value;
  saveConfig(); applyBackground();
  clearTimeout(bgHistoryTimer);
  bgHistoryTimer = setTimeout(() => {
    parseBgUrls(config.bgUrl).forEach(addBgToHistory);
    saveConfig(); renderBgHistory();
  }, 600);
});
inputBgUrl.addEventListener('change', (e) => {
  parseBgUrls(e.target.value).forEach(addBgToHistory);
  saveConfig(); renderBgHistory();
});

inputBgFit.addEventListener('change', (e) => {
  config.bgFit = e.target.value === 'contain' ? 'contain' : 'cover';
  saveConfig(); applyBackground();
});

notesEl.value = config.notes;
notesEl.addEventListener('input', (e) => {
  config.notes = e.target.value; saveConfig();
});

// Modal Listeners
btnCancel.onclick = () => {
  modal.classList.add('hidden');
  modalName.value = ''; modalUrl.value = '';
};

btnSave.onclick = () => {
  const name = modalName.value.trim();
  let url = modalUrl.value.trim();
  
  if (name && url) {
    if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
    config.shortcuts.push({ name, url });
    saveConfig(); renderShortcuts();
    btnCancel.onclick(); // Chiude e pulisce
  }
};

// Inizializzazione
parseBgUrls(config.bgUrl).forEach(addBgToHistory);
saveConfig();
applyBackground();
renderBgHistory();
updateTime();
renderShortcuts();
setInterval(updateTime, 1000);

// --- Suggerimenti ricerca tipo Google ---
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const suggestionsEl = document.getElementById('search-suggestions');
let suggestTimer = null;
let activeSuggestion = -1;

function getSearchHistory() {
  try { return JSON.parse(localStorage.getItem('search_history') || '[]'); } catch(e) { return []; }
}
function saveSearchToHistory(q) {
  q = (q || '').trim();
  if (!q) return;
  const list = [q, ...getSearchHistory().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8);
  localStorage.setItem('search_history', JSON.stringify(list));
}
function hideSuggestions() {
  searchForm.classList.remove('open');
  document.body.classList.remove('searching');
  suggestionsEl.classList.add('hidden');
  suggestionsEl.innerHTML = '';
  activeSuggestion = -1;
}
function showSuggestions(items, isHistory) {
  if (!items.length) { hideSuggestions(); return; }
  suggestionsEl.innerHTML = '';
  items.slice(0, 8).forEach(text => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    const icon = document.createElement('span');
    icon.className = 'suggestion-icon';
    icon.innerHTML = isHistory ? SYRIA_ICONS['history'] : SYRIA_ICONS['search'];
    const label = document.createElement('span');
    label.className = 'suggestion-label';
    label.textContent = text;
    div.append(icon, label);
    if (isHistory) {
      // ✕ per cancellare la singola voce di cronologia
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'suggestion-delete';
      del.innerHTML = SYRIA_ICONS['x'];
      del.title = 'Cancella dalla cronologia';
      del.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const list = getSearchHistory().filter(x => x !== text);
        localStorage.setItem('search_history', JSON.stringify(list));
        showSuggestions(list, true);
        searchInput.focus();
      });
      div.appendChild(del);
    }
    div.addEventListener('mousedown', (e) => {
      e.preventDefault();
      searchInput.value = text;
      saveSearchToHistory(text);
      searchForm.submit();
    });
    suggestionsEl.appendChild(div);
  });
  if (isHistory) {
    // Azione chiara in fondo al pannello: svuota tutta la cronologia
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'suggestions-clear';
    clear.textContent = 'Cancella cronologia';
    clear.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      localStorage.removeItem('search_history');
      hideSuggestions();
      searchInput.focus();
    });
    suggestionsEl.appendChild(clear);
  }
  suggestionsEl.classList.remove('hidden');
  searchForm.classList.add('open');
  document.body.classList.add('searching');
  activeSuggestion = -1;
}
async function fetchGoogleSuggestions(q) {
  try {
    const res = await fetch('https://suggestqueries.google.com/complete/search?client=firefox&q=' + encodeURIComponent(q));
    const data = await res.json();
    return Array.isArray(data[1]) ? data[1] : [];
  } catch(e) { return []; }
}
searchInput.addEventListener('focus', () => {
  if (!searchInput.value.trim()) showSuggestions(getSearchHistory(), true);
});
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim();
  clearTimeout(suggestTimer);
  if (!q) { showSuggestions(getSearchHistory(), true); return; }
  suggestTimer = setTimeout(async () => {
    const remote = await fetchGoogleSuggestions(q);
    const local = getSearchHistory().filter(x => x.toLowerCase().includes(q.toLowerCase()));
    const merged = [...new Set([...local, ...remote])];
    if (searchInput.value.trim() === q) showSuggestions(merged, false);
  }, 150);
});
searchInput.addEventListener('keydown', (e) => {
  const items = [...suggestionsEl.querySelectorAll('.suggestion-item')];
  if (!items.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    activeSuggestion = e.key === 'ArrowDown'
      ? Math.min(activeSuggestion + 1, items.length - 1)
      : Math.max(activeSuggestion - 1, -1);
    items.forEach((el, i) => el.classList.toggle('active', i === activeSuggestion));
    if (activeSuggestion >= 0) searchInput.value = items[activeSuggestion].querySelector('.suggestion-label').textContent;
  } else if (e.key === 'Escape') {
    hideSuggestions();
  }
});
document.addEventListener('click', (e) => {
  if (!searchForm.contains(e.target)) hideSuggestions();
});
searchForm.addEventListener('submit', () => saveSearchToHistory(searchInput.value));


// --- Link rapido sopra la barra (es. cerchi youtube -> spunta il link) ---
const linkHintEl = document.getElementById('search-link-hint');
let linkHintUrl = '';
function updateLinkHint() {
  const q = searchInput.value.trim().toLowerCase();
  linkHintUrl = '';
  if (q.length >= 2) {
    const match = (config.shortcuts || []).find(s =>
      s.name.toLowerCase().includes(q) || s.url.toLowerCase().includes(q));
    if (match) {
      linkHintUrl = match.url;
      linkHintEl.innerHTML = SYRIA_ICONS['arrow-up-right'] + '<span></span>';
      linkHintEl.querySelector('span').textContent = match.name + ' · ' + match.url.replace(/^https?:\/\//, '');
      linkHintEl.href = match.url;
    } else if (/^[\w-]+\.[a-z]{2,}(\/.*)?$/i.test(q)) {
      linkHintUrl = 'https://' + q;
      linkHintEl.innerHTML = SYRIA_ICONS['arrow-up-right'] + '<span></span>';
      linkHintEl.querySelector('span').textContent = q;
      linkHintEl.href = linkHintUrl;
    }
  }
  linkHintEl.classList.toggle('hidden', !linkHintUrl);
  linkHintEl.classList.remove('active');
  // Larghezza linguetta: serve al CSS per ridisegnare il bordo superiore
  // della barra solo dal raccordo concavo in poi (niente linea sotto la linguetta)
  if (linkHintUrl) searchForm.style.setProperty('--hint-w', linkHintEl.offsetWidth + 'px');
}
searchInput.addEventListener('input', updateLinkHint);
window.addEventListener('resize', () => {
  if (linkHintUrl) searchForm.style.setProperty('--hint-w', linkHintEl.offsetWidth + 'px');
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && linkHintUrl && activeSuggestion <= 0) {
    e.preventDefault();
    linkHintEl.classList.add('active');
    linkHintEl.focus();
  }
});
linkHintEl.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); searchInput.focus(); }
});


// --- Chiedi a Muse: pulsante Syria, M nella barra, freccia destra+Invio ---
// Se nella barra c'è una domanda, la passa all'estensione (chrome.storage +
// parametro muse_q): il content script su muse.ai la incolla e la invia
// da solo in chat. Copia negli appunti come fallback. Barra vuota = apre
// Muse e basta, senza inviare nulla.
const museSearchBtn = document.getElementById('muse-search-btn');
async function askMuseFromSearch() {
  const q = searchInput.value.trim();
  if (!q) {
    window.location.href = 'https://muse.ai';
    return;
  }
  try { await navigator.clipboard.writeText(q); } catch(e) {}
  saveSearchToHistory(q);
  const item = {
    text: q,
    ts: Date.now(),
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  };
  try {
    if (window.chrome && chrome.storage && chrome.storage.local) {
      await Promise.race([
        chrome.storage.local.set({ muse_pending_question: item }),
        new Promise(r => setTimeout(r, 800))
      ]);
    }
  } catch(e) {}
  window.location.href = 'https://muse.ai/?muse_q=' + encodeURIComponent(q);
}
museSearchBtn.addEventListener('click', askMuseFromSearch);
const museBtn = document.querySelector('.muse-btn');
if (museBtn) {
  museBtn.addEventListener('click', (e) => {
    e.preventDefault();
    askMuseFromSearch();
  });
}
let museArmed = false;
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && searchInput.selectionStart === searchInput.value.length) {
    museArmed = true;
    museSearchBtn.classList.add('active');
  } else if (e.key === 'Enter' && museArmed) {
    e.preventDefault();
    askMuseFromSearch();
  } else if (e.key !== 'ArrowRight') {
    museArmed = false;
    museSearchBtn.classList.remove('active');
  }
});


// --- Syria Lens: pulsante scan-search Lucide e Ctrl+V con immagine negli appunti ---
function syriaToast(msg) {
  let t = document.getElementById('syria-toast');
  if (!t) { t = document.createElement('div'); t.id = 'syria-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 4200);
}
function searchByImage(file) {
  if (!file || !/^image\//.test(file.type || '')) { syriaToast('Quello non è un\u2019immagine'); return; }
  syriaToast('Cerco questa immagine con Lens…');
  const fd = new FormData();
  fd.append('encoded_image', file, file.name || 'immagine.png');
  fetch('https://lens.google.com/v3/upload?stcs=' + Date.now(), {
    method: 'POST', body: fd, credentials: 'include', redirect: 'follow'
  }).then(r => {
    if (r && r.url && /lens\.google\.com|google\.[^/]+\/search/.test(r.url) && !r.url.includes('/v3/upload')) {
      window.location.href = r.url;
    } else {
      syriaToast('Upload diretto non riuscito: ti apro Lens, incolla lì con Ctrl+V');
      setTimeout(() => window.open('https://lens.google.com/', '_blank'), 900);
    }
  }).catch(() => {
    syriaToast('Upload diretto non riuscito: ti apro Lens, incolla lì con Ctrl+V');
    setTimeout(() => window.open('https://lens.google.com/', '_blank'), 900);
  });
}
const lensFileInput = document.createElement('input');
lensFileInput.type = 'file'; lensFileInput.accept = 'image/*'; lensFileInput.style.display = 'none';
lensFileInput.addEventListener('change', () => {
  if (lensFileInput.files && lensFileInput.files[0]) searchByImage(lensFileInput.files[0]);
  lensFileInput.value = '';
});
document.body.appendChild(lensFileInput);
const lensBtn = document.getElementById('lens-search-btn');
if (lensBtn) lensBtn.addEventListener('click', () => lensFileInput.click());
// Ctrl+V: intercetta solo le immagini, il testo si incolla normale.
document.addEventListener('paste', (e) => {
  const items = (e.clipboardData && e.clipboardData.items) || [];
  for (const item of items) {
    if (item.kind === 'file' && /^image\//.test(item.type || '')) {
      const f = item.getAsFile();
      if (f) { e.preventDefault(); searchByImage(f); return; }
    }
  }
}, true);
