# Pubblicare una nuova versione di Syria Search

Da ora in poi ogni nuova versione dell'estensione va pubblicata anche nel
repository GitHub **kikiriks12/syria-search**, così Ricky aggiorna dal PC
con `Aggiorna-Syria.bat` senza scaricare zip dalla chat.

## Procedura

1. Finisci e testa la nuova versione in `~/workspace/estensione-nuova-scheda/`
   e aggiorna `version` in `manifest.json`.
2. Copia i file testuali aggiornati in
   `~/workspace/syria-search-repo/estensione/`:
   `manifest.json`, `newtab.html`, `style.css`, `script.js`, `background.js`,
   `lucide-icons.js`, `muse-autosend.js`, `muse-theme.js`, `syria-search-theme.js`,
   `ICONS-LICENSE.txt`.
3. Se le immagini PNG cambiano, ricodificale in
   `~/workspace/syria-search-repo/estensione/assets-b64/<nome>.png.b64`
   con `base64 -w 76`. Il push GitHub via connettore accetta solo testo
   UTF-8: i PNG binari non passano, per questo sono codificati e lo script
   sul PC li ricostruisce.
4. Aggiorna `~/workspace/syria-search-repo/version.json` con la stessa
   versione del manifest.
5. Pubblica lo snapshot sul branch `main` del repo con il connettore GitHub
   (`github push-files`), seguendo
   `/opt/hatch/connectors/github/references/snapshot-push.md`: controllo
   branch/head, confronto con l'ultimo sync, record di sync accanto alla
   cartella sorgente. Non includere `anteprime/` né record di sync.
6. Di' a Ricky: doppio click su `Aggiorna-Syria.bat`, poi ricarica in
   `chrome://extensions`. Se la versione aggiunge permessi, Chrome li
   chiederà alla ricarica: avvisalo prima.

## Note

- Lo script sul PC scarica lo zip del branch `main` da codeload.github.com,
  copia i file sopra quelli vecchi senza cancellare file utente e
  ricostruisce i PNG dai `.b64`.
- La cartella dell'estensione sul PC di Ricky è salvata in `config.txt`
  accanto allo script; se la sposta, deve cancellare `config.txt` e
  risceglierla.
