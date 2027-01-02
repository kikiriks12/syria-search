// Syria Search: veste la pagina risultati Google a tema nuova scheda.
// Sfondo = foto scelta da Ricky nella nuova scheda (chrome.storage.local,
// chiave syria_search_bg, aggiornata a ogni cambio), schede trasparenti
// sfumate glass/blur, M blu per chiedere a Muse la stessa query.
(function () {
  'use strict';
  if (!/\/search/.test(window.location.pathname)) return;
  if (document.getElementById('syria-search-style')) return;
  var IS_IMAGES = /(?:[?&](?:udm=2|tbm=isch))(?:&|$)/.test(window.location.search);
  if (IS_IMAGES) document.documentElement.classList.add('syria-images');

  var CSS = [
    'html{background:#0b1620!important}',
    'body{background:transparent!important;color:#e8eaed!important;padding-left:0!important;margin-left:0!important}',
    '#syria-search-bg{position:fixed;inset:0;z-index:-2;pointer-events:none;contain:strict;transform:translateZ(0);display:grid;overflow:hidden;background:linear-gradient(135deg,#0f2027,#203a43,#2c5364)}',
    '#syria-search-bg .cell{position:relative;overflow:hidden}',
    '#syria-search-bg .fill{position:absolute;inset:-40px;background-size:cover;background-position:center;opacity:.55}',
    '#syria-search-bg .img{position:absolute;inset:0;background-position:center;background-repeat:no-repeat}',
    '#syria-search-bg.fit-cover .img{background-size:cover}',
    '#syria-search-bg.fit-cover .fill{display:none}',
    '#syria-search-bg.fit-contain .img{background-size:contain}',
    '#syria-search-overlay{position:fixed;inset:0;z-index:-1;contain:strict;background:rgba(6,10,16,.34);pointer-events:none}',
    // Via la barra nera verticale a sinistra (rail AI Mode di Google) e il suo spazio
    '[data-below-delight]{display:none!important}',
    // Barra sezioni ORIGINARIA Google visibile (Ricky): vetro, ma abbastanza
    // opaca da vedersi bene sulla foto (prima troppo trasparente, Ricky).
    '#appbar,.sfbg{display:none!important}',
    '#hdtb,#top_nav,.MUFPAc,#hdtb-msb{background:rgba(10,18,28,.56)!important;background-color:rgba(10,18,28,.56)!important;border:none!important;box-shadow:0 6px 18px rgba(0,0,0,.28)!important}',
    '#hdtb a,#top_nav a,.MUFPAc a,#hdtb-msb a,#hdtb [role="tab"],#top_nav [role="tab"]{color:#eef4fb!important;text-decoration:none!important;background:transparent!important;border:none!important;text-shadow:0 1px 6px rgba(0,0,0,.45)}',
    '#hdtb a:hover,#top_nav a:hover,.MUFPAc a:hover,#hdtb-msb a:hover{color:#fff!important}',
    '#hdtb .hdtb-msel,#top_nav .hdtb-msel,.MUFPAc .hdtb-msel,#hdtb [aria-selected="true"],#top_nav [aria-selected="true"]{color:#fff!important;border-bottom:3px solid #2f9bff!important}',
    '#hdtb div,#top_nav div,.MUFPAc div,#hdtb-msb div{background:transparent!important;background-color:transparent!important;box-shadow:none!important}',
    '#cnt,#rcnt,#searchform,.minidiv,header{border:none!important;border-bottom:none!important}',
    // Struttura Google: via i fondi bianchi/neri pieni. Header e barra sezioni
    // restano vetro scuro abbastanza opaco da leggersi sulla foto.
    '#main,#cnt,#rcnt,#center_col,#rhs,#botstuff,#search,#fbar,#footcnt,.sfbg,#gb,header{background:transparent!important;box-shadow:none!important;border:none!important}',
    '#searchform,.minidiv{background:rgba(10,18,28,.46)!important;box-shadow:none!important;border:none!important}',
    // Header sticky che sparisce scorrendo giu e ricompare scorrendo su (Ricky),
    // M blu e logo compresi. Solo transform/opacity: niente salti di layout.
    '#searchform,.minidiv{position:sticky!important;top:0!important;z-index:9995!important;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s!important;will-change:transform,opacity}',
    '#hdtb,#top_nav,.MUFPAc{position:sticky!important;top:var(--syria-header-h,64px)!important;z-index:9994!important;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s!important;will-change:transform,opacity}',
    'html.syria-chrome-hidden #searchform,html.syria-chrome-hidden .minidiv,html.syria-chrome-hidden #hdtb,html.syria-chrome-hidden #top_nav,html.syria-chrome-hidden .MUFPAc{transform:translateY(-140%)!important;opacity:0!important;pointer-events:none!important}',
    'html.syria-chrome-hidden #syria-logo,html.syria-chrome-hidden #syria-search-m{transform:translateY(-110px)!important;opacity:0!important;pointer-events:none!important}',
    // Barra di ricerca glass, piu opaca: prima non si vedeva (Ricky)
    '.RNNXgb,form[role="search"] .RNNXgb{background:rgba(13,24,36,.74)!important;border:1px solid rgba(255,255,255,.40)!important;border-radius:28px!important;box-shadow:0 6px 20px rgba(0,0,0,.34)!important}',
    '.RNNXgb:hover,.RNNXgb:focus-within{background:rgba(16,29,43,.84)!important;border-color:rgba(255,255,255,.55)!important}',
    'textarea[name="q"],input[name="q"],.gLFyf{background:transparent!important;color:#fff!important;caret-color:#8ab4f8!important}',
    '.RNNXgb svg{fill:#cfd8e3!important;color:#cfd8e3!important}',
    // Icone barra: lineari minimal, niente emoji/colorate/piene (Ricky)
    '.RNNXgb [data-syria-icon]{display:inline-flex!important;align-items:center;justify-content:center;background:transparent!important}',
    '.RNNXgb [data-syria-icon] svg{width:21px;height:21px;fill:none!important;stroke:rgba(255,255,255,.88);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:stroke .18s,transform .18s}',
    '.RNNXgb [data-syria-icon]:hover svg{stroke:#fff;transform:scale(1.08)}',
    '.RNNXgb [data-syria-icon="clear"] svg{width:18px;height:18px}',
    // Segmento interno barra (X/microfono/Lens): niente scatola nella scatola (Ricky)
    '.RNNXgb>div,.RNNXgb>span,.RNNXgb div,.RNNXgb span{background:transparent!important;border:none!important;box-shadow:none!important;outline:none!important}',
    '.RNNXgb>div::before,.RNNXgb>div::after,.RNNXgb div::before,.RNNXgb div::after{background:transparent!important;border:none!important;box-shadow:none!important}',
    '.RNNXgb button,.RNNXgb [role="button"]{background:transparent!important;border:none!important;box-shadow:none!important}',
    '.RNNXgb button:hover,.RNNXgb [role="button"]:hover{background:rgba(255,255,255,.14)!important;border-radius:50%!important}',
    // Contenitori colonna: trasparenti, le schede sono i singoli risultati
    '#rso>div,#search .MjjYud,#botstuff>div{background:transparent!important;border:none!important;box-shadow:none!important;padding:0!important;margin:0!important;-webkit-}',
    '#rso .g,#rso .hlcw0c,#search .g{background:rgba(16,26,38,.42)!important;border:1px solid rgba(255,255,255,.24)!important;border-radius:18px!important;box-shadow:none;padding:18px 22px!important;margin:0 0 16px!important}',
    '#rso .g .g,#rso .g div,#rso .g span{background:transparent!important}',
    '#rso>div:empty{display:none!important}',
    // Pannello destro / AI Overview: vetro trasparente, blocchi interni senza fondi opachi
    '#rhs>div,.kp-blk,.related-question-pair{background:rgba(16,26,38,.42)!important;border:1px solid rgba(255,255,255,.24)!important;border-radius:18px!important;box-shadow:none;padding:18px 20px!important;margin-bottom:16px!important}',
    '#rhs div,#rhs span,#rhs table,#rhs td,#rhs tr,.kp-blk div,.kp-blk span{background:transparent!important;box-shadow:none!important}',
    '#rhs hr,.kp-blk hr{border-color:rgba(255,255,255,.16)!important}',
    // Chip e pulsanti: vetro, non blocchi pieni
    '#search button,#rhs button,#search [role="button"],#rhs [role="button"]{background:rgba(255,255,255,.12)!important;border:1px solid rgba(255,255,255,.24)!important;color:#eef2f8!important}',
    '#search button:hover,#rhs button:hover{background:rgba(255,255,255,.20)!important}',
    // Tre pallini (menu kebab): SOLO i pallini, niente riquadro attorno (Ricky)
    '.syria-kebab,#search .syria-kebab,#rhs .syria-kebab,html.syria-images .syria-kebab,#search button[aria-label*="altre azioni" i],#rhs button[aria-label*="altre azioni" i],#search button[aria-label*="more actions" i],#rhs button[aria-label*="more actions" i],#search button[aria-label*="informazioni su questo" i],#rhs button[aria-label*="informazioni su" i]{background:transparent!important;border:none!important;box-shadow:none!important;outline:none!important;border-radius:50%!important;width:32px!important;height:32px!important;min-width:32px!important;padding:0!important;margin:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;color:rgba(255,255,255,.72)!important;cursor:pointer!important;flex:none!important}',
    '.syria-kebab:hover,#search .syria-kebab:hover,#rhs .syria-kebab:hover,html.syria-images .syria-kebab:hover{background:rgba(255,255,255,.14)!important;border:none!important;box-shadow:none!important;color:#fff!important}',
    '#search .syria-kebab:focus-visible,#rhs .syria-kebab:focus-visible,html.syria-images .syria-kebab:focus-visible{background:rgba(255,255,255,.14)!important;outline:2px solid rgba(138,180,248,.85)!important;outline-offset:1px!important}',
    '.syria-kebab *, .syria-kebab span,.syria-kebab div{background:transparent!important;border:none!important;box-shadow:none!important}',
    '.syria-kebab svg{width:18px!important;height:18px!important;fill:none!important;stroke:currentColor!important;stroke-width:2!important;pointer-events:none!important}',
    // Testo evidenziato AI Overview: niente fondo nero/blu pieno
    '#rhs mark,#search mark{background:rgba(47,155,255,.32)!important;color:#fff!important;border-radius:4px;padding:0 2px}',
    // Testi leggibili sul vetro
    '#search,#rhs,#botstuff{color:#d7dde6!important}',
    '#search h3,#rhs h3,#search .LC20lb{color:#cfe3ff!important}',
    '#search a,#rhs a{color:#8ab4f8}',
    '#search a:visited h3{color:#c9b8ff!important}',
    '#search cite,#search .VuuXrf,#search .byrV5b,#rhs cite{color:#a8d8b9!important}',
    '#rhs p,#rhs b,#rhs strong,#search b,#search strong{color:#eef2f8!important}',
    '#result-stats{color:#c3ccd8!important}',
    '#fbar,#footcnt{color:#c3ccd8!important;border-top:1px solid rgba(255,255,255,.14)!important}',
    '#fbar a,#footcnt a{color:#d7dde6!important}',
    '#botstuff td a,#pnnext,#pnprev{color:#8ab4f8!important}',
    '#search img{border-radius:12px}',
    // Miniature video: niente riquadro/bordo/sfondo attorno (Ricky)
    '.syria-thumb-wrap,.syria-thumb-wrap>div,.syria-thumb-wrap>a{background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important;outline:none!important;padding:0!important}',
    '.syria-thumb-wrap img,.syria-thumb-wrap video{border:none!important;box-shadow:none!important;border-radius:14px!important;display:block}',
    '#search .g img,#search .g video{border:none!important;box-shadow:none!important}',
    '.aajZCb,.erkvQe{background:rgba(20,28,38,.88)!important;border:1px solid rgba(255,255,255,.2)!important;border-radius:0 0 24px 24px!important;-webkit-}',
    '.aajZCb li,.erkvQe li{color:#e8eaed!important}',
    '.aajZCb li:hover,.erkvQe li:hover{background:rgba(255,255,255,.12)!important}',
    // Respiro layout: colonne allineate, niente incollato ai bordi
    '#cnt{margin-top:10px!important}',
    '#rcnt{gap:28px!important}',
    // M blu pulita: niente cerchio, posizionata via JS accanto alla barra
    '#syria-search-m{position:fixed;top:20px;right:190px;z-index:9999;width:46px;height:46px;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;opacity:1;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s}',
    '#syria-search-m:hover{transform:scale(1.10)}',
    'html.syria-chrome-hidden #syria-search-m:hover{transform:translateY(-110px)!important}',
    '#syria-search-m img{width:40px;height:auto;display:block;pointer-events:none;filter:drop-shadow(0 4px 14px rgba(0,0,0,.6))}',
    // Logo Google originale: via del tutto, resta solo Syria Search
    '#logo,.logo,a[aria-label="Google"],a[title="Google"],img[alt="Google"],img[src*="googlelogo"]{display:none!important}',
    '#syria-logo{position:fixed;top:18px;left:14px;z-index:10000;display:flex;align-items:center;gap:7px;text-decoration:none;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1;background:rgba(10,18,28,.58);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:6px 12px 6px 10px;opacity:1;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s}',
    '#syria-logo img{width:24px;height:auto;display:block}',
    '#syria-logo .syria{font-size:19px;font-weight:700;letter-spacing:-.5px;color:#fff}',
    '#syria-logo .search{font-size:19px;font-weight:300;letter-spacing:-.5px;color:rgba(255,255,255,.82);margin-left:-4px}',
    '#syria-logo .dot{width:7px;height:7px;border-radius:50%;background:#2f9bff;margin-left:-3px;align-self:flex-end;margin-bottom:4px}',
    // Schede destre come la scheda conoscenza (Ricky): titolo, contenuto principale,
    // freccina per allargare. Niente pillole icona.
    '#syria-side{position:fixed;top:150px;right:18px;z-index:9997;width:342px;max-height:calc(100vh - 190px);overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:16px;scrollbar-width:none;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}',
    '#syria-side::-webkit-scrollbar{display:none}',
    '.syria-card{width:100%;background:rgba(16,26,38,.42);border:1px solid rgba(255,255,255,.24);border-radius:18px;box-shadow:none;padding:18px 20px;color:#d7dde6;box-sizing:border-box}',
    '.syria-card-head{display:flex;align-items:center;gap:10px;margin-bottom:10px}',
    '.syria-card-head svg{width:19px;height:19px;fill:none;stroke:#bfe0ff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}',
    '.syria-card-title{font-size:19px;font-weight:650;color:#fff;flex:1;line-height:1.2}',
    '.syria-card-toggle{appearance:none;border:none;background:transparent;color:rgba(255,255,255,.75);width:32px;height:32px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:background .18s,color .18s,transform .3s}',
    '.syria-card-toggle:hover{background:rgba(255,255,255,.14);color:#fff}',
    '.syria-card-toggle svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.syria-card.open .syria-card-toggle{transform:rotate(180deg)}',
    '.syria-card a{color:#cfe3ff;text-decoration:none}',
    '.syria-card a:hover{text-decoration:underline}',
    '.syria-news-main{display:block;font-size:15.5px;font-weight:600;line-height:1.4;color:#eef2f8!important}',
    '.syria-card-meta{font-size:12.5px;color:#a8d8b9;margin-top:5px}',
    '.syria-card-note{font-size:13.5px;line-height:1.5;color:#c3ccd8}',
    '.syria-card-more{max-height:0;overflow:hidden;opacity:0;transition:max-height .38s cubic-bezier(.22,1,.36,1),opacity .28s}',
    '.syria-card.open .syria-card-more{max-height:460px;opacity:1}',
    '.syria-news-item{display:block;padding:10px 0;border-top:1px solid rgba(255,255,255,.14)}',
    '.syria-news-item .t{display:block;font-size:14px;font-weight:550;line-height:1.4;color:#eef2f8}',
    '.syria-card-link{display:inline-flex;align-items:center;gap:7px;margin-top:12px;font-size:13.5px;font-weight:600;color:#8ab4f8!important}',
    '.syria-card-link svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.syria-shop-main{display:block}',
    '.syria-shop-main .t{display:block;font-size:15.5px;font-weight:600;line-height:1.4;color:#eef2f8}',
    '.syria-shop-price{font-size:17px;font-weight:700;color:#fff;margin-top:5px}',
    '.syria-shop-item{display:flex;justify-content:space-between;gap:14px;padding:10px 0;border-top:1px solid rgba(255,255,255,.14)}',
    '.syria-shop-item .t{font-size:14px;line-height:1.4;color:#eef2f8}',
    '.syria-shop-item .p{font-size:14px;font-weight:700;color:#fff;white-space:nowrap}',
    '.syria-map{position:relative;height:142px;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);transition:height .38s cubic-bezier(.22,1,.36,1)}',
    '.syria-card.open .syria-map{height:258px}',
    '.syria-map-tiles{position:absolute;width:512px;height:512px;left:50%;top:50%}',
    '.syria-map-tiles img{position:absolute;width:256px;height:256px;display:block;border-radius:0!important}',
    '.syria-map-pin{position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);color:#2f9bff;filter:drop-shadow(0 3px 8px rgba(0,0,0,.55));pointer-events:none}',
    '.syria-map-pin svg{width:30px;height:30px;fill:rgba(47,155,255,.35);stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '.syria-map-attr{position:absolute;right:6px;bottom:4px;font-size:10px;color:rgba(255,255,255,.85);background:rgba(10,16,24,.55);padding:1px 6px;border-radius:6px}',
    '.syria-map-name{font-size:13.5px;line-height:1.45;color:#c3ccd8;margin-top:10px}',
    '#syria-lens-btn{appearance:none;align-self:stretch;justify-content:center;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:10px;background:rgba(16,26,38,.42);border:1px solid rgba(255,255,255,.24);border-radius:18px;box-shadow:none;color:#dbe6f2;font-size:14px;font-weight:550;padding:12px 18px;cursor:pointer;font-family:inherit;transition:background .18s,color .18s}',
    '#syria-lens-btn:hover{background:rgba(16,26,38,.62);color:#fff}',
    '#syria-lens-btn svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '@media(max-width:1500px){#syria-side{width:306px;right:12px}}',
    '@media(max-width:1240px){#syria-side{width:264px;top:158px}}',
    '@media(max-width:900px){#syria-side{display:none}#syria-logo{left:14px}}',
    'html.syria-images #syria-side{display:none}',
    // --- Pagina Immagini (udm=2 / tbm=isch): niente chip bianchi, niente griglia opaca ---
    'html.syria-images #cnt{margin-top:10px!important}',
    'html.syria-images #islrg,html.syria-images #islrc,html.syria-images .islrc,html.syria-images #search,html.syria-images #rso,html.syria-images #cnt,html.syria-images #rcnt,html.syria-images #center_col{background:transparent!important;border:none!important;box-shadow:none!important}',
    // Qualunque contenitore interno della griglia: via fondi pieni Google (neri/bianchi).
    // Le schede vetro le rimette la regola .syria-img-card qui sotto, piu specifica.
    'html.syria-images #cnt div,html.syria-images #cnt span,html.syria-images #cnt a,html.syria-images #islrg div,html.syria-images #islrg span,html.syria-images #islrg a{background-color:transparent!important;box-shadow:none!important}',
    'html.syria-images #islrg,html.syria-images #islrg div,html.syria-images #islrg span,html.syria-images #islrg a{color:#dbe6f2!important;text-decoration:none!important}',
    // chip correlati in alto: contenitore trasparente, chip vetro sfumati, testo chiaro.
    // Marcati da JS (.syria-chip) + selettori noti come rete di sicurezza.
    'html.syria-images .syria-chips,html.syria-images #kO001e,html.syria-images .KZ8p5e,html.syria-images .syria-chips>div,html.syria-images .syria-chips>span{background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important;scrollbar-width:none}',
    'html.syria-images .syria-chips::-webkit-scrollbar{display:none}',
    'html.syria-images #cnt a.syria-chip,html.syria-images .syria-chip,html.syria-images a.syria-chip,html.syria-images #kO001e a,html.syria-images .fKDwNb{background:rgba(255,255,255,.14)!important;background-color:rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.26)!important;border-radius:999px!important;color:#eef2f8!important;box-shadow:none!important;overflow:hidden!important;text-decoration:none!important}',
    'html.syria-images .syria-chip:hover,html.syria-images a.syria-chip:hover{background:rgba(255,255,255,.23)!important;background-color:rgba(255,255,255,.23)!important}',
    'html.syria-images .syria-chip img{border-radius:50%!important}',
    'html.syria-images .syria-chip div,html.syria-images .syria-chip span{color:#eef2f8!important;background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important}',
    'html.syria-images .syria-chip-wrap{background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important}',
    'html.syria-images a.syria-chip.syria-chip,html.syria-images .syria-chip.syria-chip{background:rgba(255,255,255,.16)!important;background-color:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.30)!important;border-radius:999px!important}',
    // griglia immagini: schede vetro leggero, bordi morbidi, titoli/fonti leggibili
    'html.syria-images #cnt .syria-img-card,html.syria-images .syria-img-card,html.syria-images #islrg .isv-r{background:rgba(255,255,255,.10)!important;background-color:rgba(255,255,255,.10)!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:16px!important;box-shadow:none!important;padding:8px!important}',
    'html.syria-images .syria-img-card div,html.syria-images .syria-img-card span,html.syria-images .isv-r div,html.syria-images .isv-r span{background:transparent!important;background-color:transparent!important;box-shadow:none!important;border:none!important}',
    'html.syria-images .syria-img-card img,html.syria-images .isv-r img,html.syria-images img.rg_i{border-radius:12px!important}',
    'html.syria-images .syria-img-card a,html.syria-images .isv-r a{color:#e6eef8!important;text-decoration:none!important}',
    'html.syria-images .syria-img-card span,html.syria-images .isv-r span{color:#c3ccd8!important}',
    'html.syria-images .bRMDJf,html.syria-images .islrc .bRMDJf{background:transparent!important;background-color:transparent!important;border-radius:12px!important}',
    // "Mostra altre immagini": pillola vetro pulita, NIENTE riquadro rettangolare attorno (Ricky)
    '.syria-more-wrap,html.syria-images .syria-more-wrap{background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important;outline:none!important}',
    '.syria-more-btn,html.syria-images .syria-more-btn,html.syria-images #islrg .syria-more-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:9px!important;background:rgba(16,26,38,.55)!important;background-color:rgba(16,26,38,.55)!important;border:1px solid rgba(255,255,255,.28)!important;border-radius:999px!important;box-shadow:0 4px 14px rgba(0,0,0,.24)!important;color:#eef2f8!important;font-weight:600!important;padding:13px 30px!important;cursor:pointer!important}',
    '.syria-more-btn:hover,html.syria-images .syria-more-btn:hover{background:rgba(255,255,255,.20)!important;background-color:rgba(255,255,255,.20)!important}',
    '.syria-more-btn div,.syria-more-btn span{background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important;color:#eef2f8!important}',
    '.syria-more-btn svg{width:18px!important;height:18px!important;fill:none!important;stroke:currentColor!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important;flex:none!important}',
    '#syria-toast{position:fixed;left:50%;bottom:34px;transform:translateX(-50%) translateY(16px);z-index:10001;background:rgba(16,24,34,.92);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:11px 20px;font:500 14px Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}',
    '#syria-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}'
  ].join('\n');


  var style = document.createElement('style');
  style.id = 'syria-search-style';
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  function buildBackground(cfg) {
    var old = document.getElementById('syria-search-bg');
    if (old) old.remove();
    var oldOv = document.getElementById('syria-search-overlay');
    if (oldOv) oldOv.remove();

    var urls = (cfg && Array.isArray(cfg.urls)) ? cfg.urls.filter(Boolean) : [];
    var fit = cfg && cfg.fit === 'contain' ? 'contain' : 'cover';
    var bg = document.createElement('div');
    bg.id = 'syria-search-bg';
    bg.className = 'fit-' + fit;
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
    overlay.id = 'syria-search-overlay';
    var host = document.body || document.documentElement;
    host.prepend(overlay);
    host.prepend(bg);
  }

  function readAndBuild() {
    try {
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get('syria_search_bg', function (data) {
          buildBackground(data && data.syria_search_bg);
        });
        return;
      }
    } catch (e) {}
    buildBackground(null); // fallback aurora scuro
  }

  if (document.body) readAndBuild();
  else document.addEventListener('DOMContentLoaded', readAndBuild);

  try {
    if (window.chrome && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'local' && changes.syria_search_bg) {
          buildBackground(changes.syria_search_bg.newValue);
        }
      });
    }
  } catch (e) {}

  // M blu: chiede a Muse la stessa query (riusa autosend).
  function currentQuery() {
    var input = document.querySelector('textarea[name="q"], input[name="q"]');
    var q = input && input.value ? input.value.trim() : '';
    if (!q) {
      try { q = (new URLSearchParams(window.location.search).get('q') || '').trim(); } catch (e) {}
    }
    return q;
  }
  // mode 'send' (M blu): Muse invia da solo. mode 'prefill' (AI Mode):
  // domanda già scritta nel composer, l'invio lo fa Ricky manualmente.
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
    // Appunti come rete di sicurezza: se la copia fallisce, si va lo stesso.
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
      // La domanda viaggia anche nell'URL: anche se lo storage fallisce,
      // Muse si apre comunque con la domanda gia scritta. Mai click morto.
      window.location.assign(url);
    };
    try {
      if (window.chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ muse_pending_question: item }, function () {
          try { void chrome.runtime.lastError; } catch (e) {}
          go();
        });
        setTimeout(go, 350); // se il callback non torna, vai comunque
        return;
      }
    } catch (e) {}
    go();
  }
  function addMuseButton() {
    if (document.getElementById('syria-search-m')) return;
    var btn = document.createElement('button');
    btn.id = 'syria-search-m';
    btn.type = 'button';
    btn.title = 'Chiedi a Muse';
    var img = document.createElement('img');
    try { img.src = chrome.runtime.getURL('muse-m.png'); } catch (e) { img.alt = 'M'; }
    img.alt = 'Muse';
    btn.appendChild(img);
    btn.addEventListener('click', function () { askMuse('send'); });
    document.body.appendChild(btn);
  }
  if (document.body) addMuseButton();
  else document.addEventListener('DOMContentLoaded', addMuseButton);

  // --- Logo Syria Search minimal (niente copia Google) ---
  function addLogo() {
    if (document.getElementById('syria-logo')) return;
    var a = document.createElement('a');
    a.id = 'syria-logo';
    a.title = 'Syria Search';
    try { a.href = chrome.runtime.getURL('newtab.html'); } catch (e) { a.href = 'https://www.google.com/'; }
    var img = document.createElement('img');
    try { img.src = chrome.runtime.getURL('muse-m.png'); } catch (e) {}
    img.alt = '';
    var w1 = document.createElement('span'); w1.className = 'syria'; w1.textContent = 'Syria';
    var w2 = document.createElement('span'); w2.className = 'search'; w2.textContent = 'Search';
    var dot = document.createElement('span'); dot.className = 'dot';
    a.append(img, w1, w2, dot);
    document.body.appendChild(a);
  }

  function toast(msg) {
    var t = document.getElementById('syria-toast');
    if (!t) { t = document.createElement('div'); t.id = 'syria-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 4200);
  }

  // --- Sezioni: Tutti, AI Mode, Immagini, Video, Notizie, Shopping, Maps, Lens ---
  function sectionUrl(kind) {
    var q = encodeURIComponent(currentQuery());
    var base = window.location.origin + '/search?q=' + q;
    if (kind === 'immagini') return base + '&udm=2';
    if (kind === 'video') return base + '&udm=7';
    if (kind === 'notizie') return base + '&tbm=nws';
    if (kind === 'shopping') return base + '&udm=28';
    if (kind === 'maps') return 'https://www.google.com/maps/search/' + q;
    return base;
  }
  function activeSection() {
    var p = new URLSearchParams(window.location.search);
    var udm = p.get('udm'), tbm = p.get('tbm');
    if (udm === '2' || tbm === 'isch') return 'immagini';
    if (udm === '7' || tbm === 'vid') return 'video';
    if (tbm === 'nws') return 'notizie';
    if (udm === '28' || tbm === 'shop') return 'shopping';
    return 'tutti';
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) {
    try {
      var url = new URL(u, window.location.href);
      return /^https?:$/.test(url.protocol) ? url.href : '';
    } catch (e) { return ''; }
  }
  function cardShell(kind, title, icon) {
    var card = el('section', 'syria-card');
    card.id = 'syria-card-' + kind;
    var head = el('div', 'syria-card-head');
    head.innerHTML = icon || '';
    head.appendChild(el('div', 'syria-card-title', title));
    var toggle = el('button', 'syria-card-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Allarga ' + title);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = L['chevron-down'] || '';
    toggle.addEventListener('click', function () {
      var open = card.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', (open ? 'Chiudi ' : 'Allarga ') + title);
    });
    head.appendChild(toggle);
    card.appendChild(head);
    return card;
  }
  function cardLink(href, text) {
    var a = el('a', 'syria-card-link');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.appendChild(el('span', '', text));
    a.insertAdjacentHTML('beforeend', L['arrow-up-right'] || '');
    return a;
  }
  function askBackground(type, query, done) {
    try {
      if (window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: type, query: query }, function (resp) {
          if (chrome.runtime.lastError) { done(null); return; }
          done(resp || null);
        });
        return;
      }
    } catch (e) {}
    done(null);
  }
  function timeAgo(date) {
    var mins = Math.round((Date.now() - date.getTime()) / 60000);
    if (!isFinite(mins) || mins < 0) return '';
    if (mins < 60) return mins <= 1 ? 'ora' : mins + ' min fa';
    var h = Math.round(mins / 60);
    if (h < 24) return h === 1 ? '1 ora fa' : h + ' ore fa';
    var d = Math.round(h / 24);
    return d === 1 ? 'ieri' : d + ' giorni fa';
  }
  // Scheda Notizie: titolo + notizia principale, freccina = altre notizie (RSS Google News vero)
  function buildNewsCard() {
    var card = cardShell('notizie', 'Notizie', BAR_ICONS.newspaper);
    var body = el('div', 'syria-card-body');
    body.appendChild(el('div', 'syria-card-note', 'Carico le notizie…'));
    card.appendChild(body);
    var more = el('div', 'syria-card-more');
    card.appendChild(more);
    var fallback = function () {
      body.textContent = '';
      body.appendChild(el('div', 'syria-card-note', 'Notizie non caricate qui.'));
      more.textContent = '';
      more.appendChild(cardLink(sectionUrl('notizie'), 'Vedi notizie su Google'));
    };
    var startNews = function () { askBackground('syria-news', currentQuery(), function (resp) {
      if (!resp || !resp.ok || !resp.xml) { fallback(); return; }
      var items = [];
      try {
        var doc = new DOMParser().parseFromString(resp.xml, 'text/xml');
        doc.querySelectorAll('item').forEach(function (item) {
          if (items.length >= 6) return;
          var title = (item.querySelector('title') || {}).textContent || '';
          var link = safeUrl((item.querySelector('link') || {}).textContent || '');
          var source = (item.querySelector('source') || {}).textContent || '';
          var pub = (item.querySelector('pubDate') || {}).textContent || '';
          title = title.replace(/\s+-\s+[^-]+$/, '').trim();
          if (title && link) items.push({ title: title, link: link, source: source.trim(), when: pub ? timeAgo(new Date(pub)) : '' });
        });
      } catch (e) {}
      if (!items.length) { fallback(); return; }
      body.textContent = '';
      var main = el('a', 'syria-news-main', items[0].title);
      main.href = items[0].link; main.target = '_blank'; main.rel = 'noopener';
      body.appendChild(main);
      var meta = [items[0].source, items[0].when].filter(Boolean).join(' · ');
      if (meta) body.appendChild(el('div', 'syria-card-meta', meta));
      more.textContent = '';
      items.slice(1).forEach(function (item) {
        var a = el('a', 'syria-news-item');
        a.href = item.link; a.target = '_blank'; a.rel = 'noopener';
        a.appendChild(el('span', 't', item.title));
        var m = [item.source, item.when].filter(Boolean).join(' · ');
        if (m) a.appendChild(el('div', 'syria-card-meta', m));
        more.appendChild(a);
      });
      more.appendChild(cardLink(sectionUrl('notizie'), 'Tutte le notizie'));
    }); };
    if (window.requestIdleCallback) requestIdleCallback(startNews, { timeout: 4000 }); else setTimeout(startNews, 2500);
    return card;
  }
  // Scheda Shopping: offerte già presenti nei risultati, mai prezzi inventati
  function domOffers() {
    var offers = [], seen = {};
    var blocks = Array.prototype.slice.call(document.querySelectorAll('#search .commercial-unit-desktop-top, #search .pla-unit, #search [data-text-ad], #rhs > div, #search .g'), 0, 14);
    blocks.forEach(function (block) {
      if (offers.length >= 6) return;
      var text = (block.textContent || '').slice(0, 600).replace(/\s+/g, ' ');
      var price = text.match(/€\s?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?|\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?\s?€/);
      if (!price) return;
      var a = block.querySelector('a[href]');
      var href = a ? safeUrl(a.href) : '';
      var titleEl = block.querySelector('h3, [role="heading"]');
      var title = titleEl ? titleEl.textContent.trim() : (a ? a.textContent.trim() : '');
      title = title.replace(/\s+/g, ' ').slice(0, 110);
      if (!title || !href || seen[title]) return;
      seen[title] = 1;
      offers.push({ title: title, href: href, price: price[0].replace(/\s+/g, ' ') });
    });
    return offers;
  }
  function buildShoppingCard() {
    var card = cardShell('shopping', 'Shopping', BAR_ICONS['shopping-bag']);
    var body = el('div', 'syria-card-body');
    var more = el('div', 'syria-card-more');
    card.appendChild(body); card.appendChild(more);
    var render = function () {
      var offers = domOffers();
      body.textContent = ''; more.textContent = '';
      if (!offers.length) {
        body.appendChild(el('div', 'syria-card-note',
          'Nessuna offerta in questa pagina per «' + currentQuery() + '».'));
        more.appendChild(cardLink(sectionUrl('shopping'), 'Cerca su Shopping'));
        return false;
      }
      var main = el('a', 'syria-shop-main');
      main.href = offers[0].href; main.target = '_blank'; main.rel = 'noopener';
      main.appendChild(el('span', 't', offers[0].title));
      main.appendChild(el('div', 'syria-shop-price', offers[0].price));
      body.appendChild(main);
      offers.slice(1).forEach(function (offer) {
        var a = el('a', 'syria-shop-item');
        a.href = offer.href; a.target = '_blank'; a.rel = 'noopener';
        a.appendChild(el('span', 't', offer.title));
        a.appendChild(el('span', 'p', offer.price));
        more.appendChild(a);
      });
      more.appendChild(cardLink(sectionUrl('shopping'), 'Tutte le offerte'));
      return true;
    };
    if (!render()) setTimeout(render, 2000); // offerte caricate tardi: solo se prima nessuna
    return card;
  }
  // Scheda Maps: anteprima OpenStreetMap del luogo, freccina = mappa più grande
  function tileUrl(lat, lon, zoom, dx, dy) {
    var n = Math.pow(2, zoom);
    var x = Math.floor((lon + 180) / 360 * n) + dx;
    var latRad = lat * Math.PI / 180;
    var y = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n) + dy;
    x = ((x % n) + n) % n;
    y = Math.max(0, Math.min(n - 1, y));
    return 'https://tile.openstreetmap.org/' + zoom + '/' + x + '/' + y + '.png';
  }
  function buildMapsCard() {
    var card = cardShell('maps', 'Maps', BAR_ICONS['map-pin']);
    var map = el('div', 'syria-map');
    var tiles = el('div', 'syria-map-tiles');
    map.appendChild(tiles);
    var pin = el('div', 'syria-map-pin');
    pin.innerHTML = BAR_ICONS['map-pin'] || '';
    pin.style.display = 'none';
    map.appendChild(pin);
    map.appendChild(el('div', 'syria-map-attr', '© OpenStreetMap'));
    card.appendChild(map);
    var name = el('div', 'syria-map-name', 'Cerco il luogo…');
    card.appendChild(name);
    var more = el('div', 'syria-card-more');
    more.appendChild(cardLink(sectionUrl('maps'), 'Apri in Maps'));
    card.appendChild(more);
    var paint = function (lat, lon, zoom) {
      // Mosaico 2x2 centrato sul luogo esatto: niente cuciture a croce
      var n = Math.pow(2, zoom);
      var fx = (lon + 180) / 360 * n;
      var latRad = lat * Math.PI / 180;
      var fy = (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n;
      tiles.style.marginLeft = (-256 - (fx - Math.floor(fx)) * 256) + 'px';
      tiles.style.marginTop = (-256 - (fy - Math.floor(fy)) * 256) + 'px';
      tiles.textContent = '';
      [[-1, -1], [0, -1], [-1, 0], [0, 0]].forEach(function (d) {
        var img = document.createElement('img');
        img.src = tileUrl(lat, lon, zoom, d[0], d[1]);
        img.alt = '';
        img.loading = 'lazy';
        img.style.left = ((d[0] + 1) * 256) + 'px';
        img.style.top = ((d[1] + 1) * 256) + 'px';
        img.addEventListener('error', function () { img.style.display = 'none'; });
        tiles.appendChild(img);
      });
    };
    var startGeo = function () { askBackground('syria-geocode', currentQuery(), function (resp) {
      var place = resp && resp.ok ? resp.place : null;
      if (place && isFinite(place.lat) && isFinite(place.lon)) {
        paint(place.lat, place.lon, 13);
        pin.style.display = '';
        name.textContent = place.name;
      } else {
        paint(42.5, 12.5, 6); // Italia generica: la query potrebbe non essere un luogo
        name.textContent = 'Nessun luogo preciso per «' + currentQuery() + '»: apri Maps per cercare lì.';
      }
    }); };
    if (window.requestIdleCallback) requestIdleCallback(startGeo, { timeout: 5000 }); else setTimeout(startGeo, 3000);
    return card;
  }
  function addSideCards() {
    if (document.getElementById('syria-side')) return;
    // Destra, zona vuota: schede conoscenza Notizie, Shopping, Maps + Lens semplice.
    // Caricamento lazy: non blocca i risultati.
    var side = document.createElement('aside');
    side.id = 'syria-side';
    side.setAttribute('aria-label', 'Schede Syria Search');
    document.body.appendChild(side);
    var build = function () {
      if (side.childNodes.length) return;
      side.appendChild(buildNewsCard());
      side.appendChild(buildShoppingCard());
      side.appendChild(buildMapsCard());
      var lens = document.createElement('button');
      lens.id = 'syria-lens-btn';
      lens.type = 'button';
      lens.innerHTML = BAR_ICONS.lens + '<span>Lens</span>';
      lens.title = 'Cerca con un\u2019immagine (o premi Ctrl+V con un\u2019immagine negli appunti)';
      lens.addEventListener('click', function () { fileInput.click(); });
      side.appendChild(lens);
    };
    if (window.requestIdleCallback) requestIdleCallback(build, { timeout: 1200 });
    else setTimeout(build, 900);
  }
  // --- Syria Lens: upload immagine a Google Lens ---
  var fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) searchByImage(fileInput.files[0]);
    fileInput.value = '';
  });
  function lensFallback(file) {
    // L'immagine resta negli appunti se c'era: apri Lens e incolla lì.
    toast('Upload diretto non riuscito: ti apro Lens, incolla lì con Ctrl+V');
    setTimeout(function () { window.open('https://lens.google.com/', '_blank'); }, 900);
  }
  function searchByImage(file) {
    if (!file || !/^image\//.test(file.type || '')) { toast('Quello non è un\u2019immagine'); return; }
    toast('Cerco questa immagine con Lens…');
    var fd = new FormData();
    fd.append('encoded_image', file, file.name || 'immagine.png');
    fetch('https://lens.google.com/v3/upload?stcs=' + Date.now(), {
      method: 'POST', body: fd, credentials: 'include', redirect: 'follow'
    }).then(function (r) {
      if (r && r.url && /lens\.google\.com|google\.[^/]+\/search/.test(r.url) && r.url.indexOf('/v3/upload') === -1) {
        window.location.href = r.url;
      } else { lensFallback(file); }
    }).catch(function () { lensFallback(file); });
  }
  // Ctrl+V: intercetta solo se negli appunti c'è un'immagine, il testo passa normale.
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === 'file' && /^image\//.test(items[i].type || '')) {
        var f = items[i].getAsFile();
        if (f) { e.preventDefault(); searchByImage(f); return; }
      }
    }
  }, true);


  // --- Icone Lucide ufficiali (lucide.dev, ISC): stesso stile ovunque ---
  var L = (typeof SYRIA_ICONS !== 'undefined') ? SYRIA_ICONS : {};
  var BAR_ICONS = {
    mic: L['mic'] || '', lens: L['scan-search'] || '', clear: L['x'] || '',
    search: L['search'] || '', spark: L['sparkles'] || '',
    'layout-grid': L['layout-grid'] || '', image: L['image'] || '', video: L['video'] || '',
    newspaper: L['newspaper'] || '', 'shopping-bag': L['shopping-bag'] || '', 'map-pin': L['map-pin'] || ''
  };
  function barIconKind(el) {
    var label = ((el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '').toLowerCase();
    if (/vocal|voice|microfon|mic\b|parla|dictat/.test(label)) return 'mic';
    if (/lens|immagin|image|camera|fotocamera|foto|visual/.test(label)) return 'lens';
    if (/cancell|clear|rimuovi|chiudi|elimina/.test(label)) return 'clear';
    if (/^cerca$|search|invia ricerca/.test(label)) return 'search';
    return '';
  }
  var barIconsDone = false;
  function restyleBarIcons() {
    if (barIconsDone) return;
    var bar = document.querySelector('.RNNXgb');
    if (!bar) return;
    var controls = Array.prototype.slice.call(
      bar.querySelectorAll('button, [role="button"], div[jsaction], span[jsaction], div[aria-label], span[aria-label]'));
    // Solo controlli veri della barra, non contenitori grandi
    controls = controls.filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.width <= 64 && r.height > 0 && r.height <= 64;
    });
    var unlabelled = [];
    controls.forEach(function (el) {
      var kind = barIconKind(el);
      if (kind) applyBarIcon(el, kind);
      else if (!el.dataset.syriaIcon) unlabelled.push(el);
    });
    // Fallback posizionale (ordine Google: X, microfono, Lens, cerca):
    // solo se contiene un'immagine/svg, per non toccare altro.
    var order = ['clear', 'mic', 'lens', 'search'];
    var candidates = unlabelled.filter(function (el) {
      return el.querySelector('svg, img') && !el.querySelector('textarea, input');
    });
    if (candidates.length >= 2 && candidates.length <= 4) {
      var kinds = order.slice(order.length - candidates.length);
      // Con 3 controlli di solito sono X, microfono, Lens
      if (candidates.length === 3) kinds = ['clear', 'mic', 'lens'];
      candidates.forEach(function (el, i) { applyBarIcon(el, kinds[i]); });
    }
    if (bar.querySelectorAll('[data-syria-icon]').length >= 3) barIconsDone = true;
  }
  function applyBarIcon(el, kind) {
    if (!BAR_ICONS[kind]) return;
    if (el.dataset.syriaIcon === kind && el.querySelector('svg')) return;
    el.dataset.syriaIcon = kind;
    el.innerHTML = BAR_ICONS[kind]; // elemento e handler Google restano: click vocale intatto
    if (kind === 'lens' && !el.dataset.syriaLensBound) {
      el.dataset.syriaLensBound = '1';
      el.setAttribute('aria-label', 'Syria Lens: cerca con un\u2019immagine');
      el.title = 'Syria Lens: cerca con un\u2019immagine (o Ctrl+V)';
      el.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        fileInput.click();
      }, true);
    }
    if (kind === 'mic') el.title = 'Ricerca vocale';
  }

  // Tre pallini risultati/pannello/Immagini: icona Lucide pulita, niente scatola.
  // Elemento e handler Google restano, cambia solo il contenuto.
  function isKebab(el) {
    if (el.closest('#syria-side, .RNNXgb, #syria-search-m')) return false;
    var label = ((el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '').toLowerCase();
    if (/altre azioni|more actions|informazioni su questo|informazioni su|about this result|about this|opzioni aggiuntive|more options|azioni aggiuntive/.test(label)) return true;
    var t = (el.textContent || '').trim();
    if (t === '\u22ee' || t === '\u22ef') return true;
    var circles = el.querySelectorAll('svg circle');
    if (circles.length >= 3) {
      var xs = {}, ys = {};
      circles.forEach(function (c) { xs[c.getAttribute('cx')] = 1; ys[c.getAttribute('cy')] = 1; });
      if (Object.keys(xs).length === 1 && Object.keys(ys).length >= 3) return true;
    }
    return false;
  }
  function restyleKebabs() {
    var icon = L['ellipsis-vertical'] || '';
    if (!icon) return;
    var els = document.querySelectorAll('#search button, #search [role="button"], #rhs button, #rhs [role="button"], #islrg button, #islrg [role="button"]');
    els.forEach(function (el) {
      if (el.dataset.syriaKebab) return;
      if (!isKebab(el)) return;
      el.dataset.syriaKebab = '1';
      el.classList.add('syria-kebab');
      el.innerHTML = icon;
    });
  }

  // --- Barra Google originaria ripulita + pulizia, LEGGERO ---
  // Prima: MutationObserver su tutto il body che ogni 120ms rescansionava l'intero DOM,
  // leggeva textContent di antenati enormi e faceva getBoundingClientRect a raffica.
  // Ora: poche passate mirate all'inizio + osservatore solo sui nodi aggiunti in alto,
  // debounced, che si spegne da solo. Niente scansioni continue.
  // Barra originaria Google: restano Tutti, AI Mode, Immagini, Video e voci principali.
  // Via solo Notizie, Shopping, Maps, Lens, Strumenti e piccoline spostate a destra.
  var REMOVE_TAB_LABELS = ['Notizie','Shopping','Maps','Lens','Strumenti','Altro','Web','Video brevi','Libri','Finanza'];
  var tabsPruned = false;
  function hideEl(el) {
    if (el && el.style && !el.dataset.syriaHidden) {
      el.dataset.syriaHidden = '1';
      el.style.setProperty('display', 'none', 'important');
    }
  }
  function labelOf(el) {
    var t = (el.getAttribute && (el.getAttribute('aria-label') || '')) || '';
    if (!t) {
      for (var i = 0; i < el.childNodes.length && t.length < 40; i++) {
        if (el.childNodes[i].nodeType === 3) t += el.childNodes[i].textContent;
      }
    }
    t = t.trim();
    if (!t && el.children.length <= 3) t = (el.textContent || '').trim();
    t = t.replace(/\s+/g, ' ').replace(/[▾▼▸>✨]/g, '').trim();
    return t.length <= 24 ? t : '';
  }
  // AI Mode nativo: il click Google aprirebbe il suo pannello, che noi
  // nascondiamo, quindi sembrava morto. Ora la voce punta davvero a Muse:
  // href riscritto (funziona anche con click centrale) + click intercettato
  // in delega su tutto il documento, qualunque sia il markup Google.
  function isAiModeEl(el) {
    if (!el || el.closest('#syria-side')) return false;
    var href = (el.getAttribute && el.getAttribute('href')) || '';
    if (/[?&]udm=50(?:&|$)/.test(href)) return true;
    var label = labelOf(el).toLowerCase();
    return label === 'ai mode' || label.indexOf('ai mode') === 0;
  }
  function bindAiMode(el) {
    el.dataset.syriaAiBound = '1';
    el.title = 'Apre Muse con la domanda già scritta: invii tu';
    if (el.tagName === 'A') el.setAttribute('href', museUrl('prefill'));
  }
  var aiDelegateBound = false;
  function bindAiDelegate() {
    if (aiDelegateBound) return;
    aiDelegateBound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      var el = t && t.closest
        ? t.closest('a, button, [role="tab"], [role="button"]')
        : null;
      if (!el || !isAiModeEl(el)) return;
      var r = el.getBoundingClientRect();
      if (!(r.top < 460 && r.width > 0 && r.width < 340 && r.height < 90)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      askMuse('prefill');
    }, true);
    // Se Ricky cambia la domanda nella barra, l'href AI Mode resta aggiornato.
    document.addEventListener('input', function (e) {
      if (e.target && (e.target.name === 'q')) pruneGoogleTabs();
    }, true);
  }
  function pruneGoogleTabs() {
    bindAiDelegate();
    var removed = false;
    var seen = new Set();
    document.querySelectorAll('#hdtb a, #hdtb button, #top_nav a, #top_nav button, .MUFPAc a, .MUFPAc button, #hdtb-msb a, #hdtb [role="tab"], #top_nav [role="tab"], header a[href*="udm="], header a[href*="tbm="], header button, #cnt a[href*="tbm=nws"], #cnt a[href*="udm=28"]').forEach(function (el) {
      if (seen.has(el) || el.closest('#syria-side') || el.dataset.syriaHidden) return;
      seen.add(el);
      if (isAiModeEl(el)) { bindAiMode(el); return; }
      var label = labelOf(el);
      if (REMOVE_TAB_LABELS.indexOf(label) === -1) return;
      var r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.width < 260 && r.top >= 0 && r.top < 420 && r.height > 0 && r.height < 70)) return;
      var wrap = el.closest('li') || el;
      if (wrap === el && el.parentElement) {
        var pr = el.parentElement.getBoundingClientRect();
        // Solo wrapper piccolo della singola voce: mai la barra intera
        if (pr.height < 80 && pr.width < 220 && !el.parentElement.querySelector('textarea[name="q"], #rso, #islrg')) {
          var siblings = el.parentElement.querySelectorAll('a, [role="tab"]');
          if (siblings.length <= 1) wrap = el.parentElement;
        }
      }
      hideEl(wrap);
      removed = true;
    });
    if (removed) tabsPruned = true;
    return removed;
  }
  var chromeCleaned = false;
  var thumbsDone = false;
  function tagVideoThumbs() {
    if (thumbsDone) return;
    thumbsDone = true;
    document.querySelectorAll('#search img, #search video, #rso img, #rso video').forEach(function (m) {
      var n = m.parentElement;
      for (var up = 0; n && up < 3; up++, n = n.parentElement) {
        if (n.classList && n.classList.contains('g')) break;
        if (!n.closest('#syria-side')) n.classList.add('syria-thumb-wrap');
      }
    });
  }
  function cleanupGoogleChrome() {
    restyleBarIcons();
    restyleKebabs();
    tagVideoThumbs();
    if (!chromeCleaned) {
      chromeCleaned = true;
      document.querySelectorAll('[data-below-delight], div[jsaction*="aimOpenThreadsView"]').forEach(function (el) {
        hideEl(el.closest('body > div') || el); hideEl(el);
      });
      document.querySelectorAll('img[alt="Google"], img[src*="googlelogo"], a[aria-label="Google"], a[title="Google"], #logo, .logo').forEach(function (el) {
        hideEl(el.closest('a') || el);
      });
      // Rail nero a sinistra: solo figli diretti del body, una volta sola
      document.querySelectorAll('body > div, body > nav, body > aside').forEach(function (el) {
        if (el.id && el.id.indexOf('syria') === 0) return;
        var r = el.getBoundingClientRect();
        var pos = window.getComputedStyle(el).position;
        if ((pos === 'fixed' || pos === 'absolute' || pos === 'sticky') &&
            r.left <= 4 && r.width >= 34 && r.width <= 100 && r.height > window.innerHeight * 0.55) hideEl(el);
      });
      document.body.style.setProperty('padding-left', '0', 'important');
      document.body.style.setProperty('margin-left', '0', 'important');
    }
    pruneGoogleTabs();
    if (IS_IMAGES) tagImagePage();
  }
  // Pagina Immagini: marca chip, schede e pulsante "Mostra altre immagini".
  // Ripetibile a passate mirate (nuove immagini caricate tardi), senza scansioni continue:
  // ogni elemento gia marcato viene saltato subito.
  var imagesTagged = false;
  var chipsTagged = false;
  function tagImageCards() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll('#islrg img, img.rg_i'), 0, 80);
    var found = 0;
    imgs.forEach(function (img) {
      if (img.dataset.syriaCardDone) { found++; return; }
      // Scheda = antenato che contiene immagine + titolo/fonte, non troppo grande.
      // Salgo finche l'altezza resta da scheda; mi fermo prima della colonna/griglia.
      var card = img.closest('.isv-r') || img.closest('div[data-id]');
      if (!card) {
        var n = img.parentElement;
        for (var up = 0; n && up < 4; up++, n = n.parentElement) {
          if (n.id === 'islrg' || n.id === 'cnt') break;
          var text = (n.textContent || '').slice(0, 200).trim();
          if (text.length >= 4 && n.querySelectorAll('img').length <= 2) { card = n; break; }
          if (!card) card = n;
        }
      }
      if (card && card !== document.body && !card.closest('#syria-side')) {
        card.classList.add('syria-img-card');
        img.dataset.syriaCardDone = '1';
        found++;
      }
    });
    if (found) imagesTagged = true;
    return found;
  }
  function tagImageChips() {
    if (chipsTagged) return true;
    // Chip correlati veri: fila orizzontale in alto di link piccoli con miniatura + testo.
    // Prima il metodo vecchio falliva (figli diretti troppo grandi / niente scroll):
    // ora cerco i link stessi e li raggruppo per riga (stessa Y).
    var links = Array.prototype.slice.call(document.querySelectorAll('#cnt a, #kO001e a'), 0, 120);
    var rows = {};
    links.forEach(function (a) {
      if (a.closest('#syria-side, .syria-img-card')) return;
      var r = a.getBoundingClientRect();
      if (r.width < 60 || r.width > 340 || r.height < 30 || r.height > 84) return;
      if (r.top < 40 || r.top > 460) return;
      var text = (a.textContent || '').trim();
      if (!text || text.length > 42) return;
      if (!a.querySelector('img')) return;
      var key = Math.round(r.top / 24);
      (rows[key] = rows[key] || []).push(a);
    });
    var best = null;
    Object.keys(rows).forEach(function (k) {
      if (!best || rows[k].length > best.length) best = rows[k];
    });
    if (best && best.length >= 4) {
      best.forEach(function (a) {
        a.classList.add('syria-chip');
        // Anche il wrapper immediato, se e piccolo come il chip: via fondo bianco suo
        var p = a.parentElement;
        if (p) {
          var pr = p.getBoundingClientRect();
          if (pr.height <= 92 && pr.width <= 360) p.classList.add('syria-chip-wrap');
        }
      });
      var strip = best[0].parentElement;
      for (var up = 0; strip && up < 4; up++, strip = strip.parentElement) {
        var sr = strip.getBoundingClientRect();
        if (sr.width > 500 && sr.height >= 34 && sr.height <= 120) {
          strip.classList.add('syria-chips');
          break;
        }
      }
      chipsTagged = true;
      return true;
    }
    // Rete di sicurezza: contenitore orizzontale scorrevole in alto (metodo precedente)
    var candidates = document.querySelectorAll('#cnt div, #search div, #kO001e, .KZ8p5e');
    for (var i = 0; i < candidates.length && i < 400; i++) {
      var el = candidates[i];
      if (el.closest('#syria-side')) continue;
      var r = el.getBoundingClientRect();
      if (r.top < 40 || r.top > 460 || r.height < 34 || r.height > 110) continue;
      if (el.scrollWidth <= el.clientWidth + 40) continue;
      var kids = Array.prototype.filter.call(el.querySelectorAll(':scope > *, :scope > * > *'), function (k) {
        var kr = k.getBoundingClientRect();
        return kr.width > 50 && kr.width < 340 && kr.height > 28 && kr.height < 92 && (k.textContent || '').trim();
      });
      if (kids.length >= 5) {
        el.classList.add('syria-chips');
        kids.forEach(function (k) { k.classList.add('syria-chip'); });
        chipsTagged = true;
        return true;
      }
    }
    return false;
  }
  // "Mostra altre immagini": pillola vetro, via il riquadro rettangolare attorno.
  var moreDone = false;
  function restyleMoreImages() {
    if (moreDone) return;
    var els = document.querySelectorAll('button, a, [role="button"], div[jsaction]');
    els.forEach(function (el) {
      if (el.dataset.syriaMore) return;
      if (el.closest('#syria-side')) return;
      var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!/^(mostra altre immagini|show more images|altre immagini)$/i.test(text)) return;
      var r = el.getBoundingClientRect();
      if (r.width < 110 || r.width > 760 || r.height < 18 || r.height > 90) return;
      el.dataset.syriaMore = '1';
      moreDone = true;
      el.classList.add('syria-more-btn');
      // Antenati vicini: niente scatola rettangolare attorno al pulsante
      var p = el.parentElement;
      for (var up = 0; p && up < 3; up++, p = p.parentElement) {
        var pr = p.getBoundingClientRect();
        if (pr.height > 170 || pr.width > window.innerWidth) break;
        p.classList.add('syria-more-wrap');
      }
      // Freccina Lucide pulita al posto di quella Google, se c'e un svg da sostituire
      var svg = el.querySelector('svg');
      if (svg && L['chevron-down']) {
        var holder = document.createElement('span');
        holder.innerHTML = L['chevron-down'];
        if (holder.firstChild) svg.replaceWith(holder.firstChild);
      }
    });
  }
  function tagImagePage() {
    tagImageCards();
    tagImageChips();
    restyleMoreImages();
    restyleKebabs();
  }

  // Header/barra/logo/M: spariscono scorrendo giu, ricompaiono appena
  // riscorri su anche una volta (Ricky). Listener passivo + rAF, leggero.
  var scrollBound = false;
  function bindScrollHide() {
    if (scrollBound) return;
    scrollBound = true;
    var lastY = window.scrollY || 0;
    var ticking = false;
    function apply() {
      ticking = false;
      var y = window.scrollY || 0;
      var delta = y - lastY;
      if (y < 70) document.documentElement.classList.remove('syria-chrome-hidden');
      else if (delta > 6 && y > 90) document.documentElement.classList.add('syria-chrome-hidden');
      else if (delta < -4) document.documentElement.classList.remove('syria-chrome-hidden');
      lastY = y;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    }, { passive: true });
    document.addEventListener('focusin', function (e) {
      if (e.target && e.target.name === 'q') {
        document.documentElement.classList.remove('syria-chrome-hidden');
      }
    }, true);
  }

  // M e schede allineate alla barra vera (solo a init/resize, debounced)
  function positionChrome() {
    var head = document.querySelector('#searchform, .minidiv');
    if (head) {
      var hh = head.getBoundingClientRect().height;
      if (hh > 30 && hh < 220) {
        document.documentElement.style.setProperty('--syria-header-h', Math.round(hh) + 'px');
      }
    }
    var bar = document.querySelector('.RNNXgb');
    var m = document.getElementById('syria-search-m');
    if (!bar || !m) return;
    var r = bar.getBoundingClientRect();
    if (r.width < 120) return;
    m.style.left = (r.right + 14) + 'px';
    m.style.right = 'auto';
    m.style.top = (r.top + Math.max(0, (r.height - 46) / 2)) + 'px';
    var side = document.getElementById('syria-side');
    if (side) {
      var cnt = document.getElementById('cnt');
      var top = cnt ? cnt.getBoundingClientRect().top + window.scrollY : 0;
      side.style.top = Math.max(r.bottom + 72, Math.min(top + 8, 210)) + 'px';
    }
  }
  var resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(positionChrome, 160);
  }
  // Osservatore mirato: guarda solo aggiunte dirette al body e all'header,
  // debounced 350ms, si spegne dopo 12s o quando la doppia barra e' sparita.
  function watchLateTabs() {
    var done = false;
    var timer = null;
    var observer = null;
    function stop() { if (observer) observer.disconnect(); clearTimeout(timer); }
    var cleanChecks=0;
    function check() {
      if (done) return;
      restyleKebabs();
      var hadTabs = pruneGoogleTabs();
      if (!hadTabs) cleanChecks++; else cleanChecks=0;
      if (IS_IMAGES) tagImagePage();
      if (cleanChecks>=3 && (!IS_IMAGES || (imagesTagged && chipsTagged))) { done = true; stop(); return; }
    }
    try {
      observer = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(check, 350);
      });
      observer.observe(document.body, { childList: true, subtree: false });

    } catch (e) {}
    setTimeout(stop, 4000);
    // Immagini caricate dopo con "Mostra altre immagini": osservatore solo sulla
    // griglia, debounced, marca solo le schede nuove (le vecchie sono gia segnate).
    if (IS_IMAGES) {
      var gridTimer = null;
      var gridObserver = null;
      var attachGrid = function () {
        var grid = document.querySelector('#islrg');
        if (!grid || gridObserver) return;
        try {
          gridObserver = new MutationObserver(function () {
            clearTimeout(gridTimer);
            gridTimer = setTimeout(tagImagePage, 300);
          });
          gridObserver.observe(grid, { childList: true, subtree: true });
        } catch (e) {}
      };
      attachGrid();
      setTimeout(attachGrid, 1500);
      setTimeout(attachGrid, 4000);
    }
  }

  function initSyriaChrome() {
    document.body.appendChild(fileInput);
    addLogo();
    addSideCards();
    bindAiDelegate();
    bindScrollHide();
    positionChrome();
    window.addEventListener('resize', onResize);
    var clean = function () { cleanupGoogleChrome(); positionChrome(); };
    if (window.requestIdleCallback) requestIdleCallback(clean, { timeout: 900 });
    else setTimeout(clean, 300);
    setTimeout(clean, 1600); // una sola passata tardiva per markup popolato dopo
    watchLateTabs();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSyriaChrome);
  else initSyriaChrome();
})();
