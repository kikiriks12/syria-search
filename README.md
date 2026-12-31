# Syria Search

Estensione Chrome di Ricky: nuova scheda personalizzata e motore di ricerca
Syria Search, con risultati Google vestiti a tema, AI Mode, Lens e schede
Notizie, Shopping e Maps.

## Aggiornare sul PC

Nella cartella `updater/` c'è `Aggiorna-Syria.bat`: la prima volta chiede la
cartella dell'estensione, poi basta un doppio click e la ricarica in
`chrome://extensions`.

## Struttura

- `estensione/` — file dell'estensione. Le immagini PNG sono in
  `estensione/assets-b64/` codificate in testo; lo script di aggiornamento
  le ricostruisce sul PC.
- `version.json` — versione corrente.
- `updater/` — script Windows di aggiornamento.
- `AGGIORNAMENTI.md` — procedura per pubblicare una nuova versione.
