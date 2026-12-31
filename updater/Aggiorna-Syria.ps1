# Aggiorna Syria Search dal repository GitHub di Ricky.
# Prima esecuzione: chiede la cartella dell'estensione e la salva in config.txt.
# Esecuzioni successive: doppio click e basta, poi ricarica in chrome://extensions.

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$RepoZipUrl = 'https://codeload.github.com/kikiriks12/syria-search/zip/refs/heads/main'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ConfigFile = Join-Path $ScriptDir 'config.txt'

function Scegli-Cartella {
    Add-Type -AssemblyName System.Windows.Forms
    while ($true) {
        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        $dialog.Description = "Scegli la cartella dove hai caricato l'estensione Syria Search in Chrome (quella con manifest.json dentro)"
        $dialog.ShowNewFolderButton = $false
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
            Write-Host 'Nessuna cartella scelta. Aggiornamento annullato.' -ForegroundColor Yellow
            exit 1
        }
        $scelta = $dialog.SelectedPath
        if (Test-Path (Join-Path $scelta 'manifest.json')) {
            return $scelta
        }
        $risposta = [System.Windows.Forms.MessageBox]::Show(
            "In questa cartella non c'e' manifest.json, quindi non sembra la cartella dell'estensione.`n`nVuoi sceglierne un'altra?",
            'Syria Search', 'YesNo', 'Warning')
        if ($risposta -ne 'Yes') { exit 1 }
    }
}

try {
    Write-Host '=== Aggiornamento Syria Search ===' -ForegroundColor Cyan

    # 1. Cartella dell'estensione: da config.txt o scelta la prima volta.
    $TargetDir = $null
    if (Test-Path $ConfigFile) {
        $salvata = (Get-Content $ConfigFile -Raw).Trim()
        if ($salvata -and (Test-Path (Join-Path $salvata 'manifest.json'))) {
            $TargetDir = $salvata
        }
    }
    if (-not $TargetDir) {
        $TargetDir = Scegli-Cartella
        Set-Content -Path $ConfigFile -Value $TargetDir -Encoding UTF8
        Write-Host "Cartella salvata: $TargetDir"
    }

    $oldVersion = 'sconosciuta'
    try {
        $oldManifest = Get-Content (Join-Path $TargetDir 'manifest.json') -Raw | ConvertFrom-Json
        if ($oldManifest.version) { $oldVersion = $oldManifest.version }
    } catch { }

    # 2. Scarica l'ultima versione da GitHub.
    $tempRoot = Join-Path ([IO.Path]::GetTempPath()) ('syria-search-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tempRoot | Out-Null
    $zipPath = Join-Path $tempRoot 'syria-search.zip'
    Write-Host 'Scarico l''ultima versione da GitHub...'
    Invoke-WebRequest -Uri $RepoZipUrl -OutFile $zipPath -UseBasicParsing

    $extractDir = Join-Path $tempRoot 'estratto'
    Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force
    $repoRoot = Get-ChildItem $extractDir -Directory | Select-Object -First 1
    if (-not $repoRoot) { throw 'Il pacchetto scaricato da GitHub sembra vuoto.' }
    $sourceDir = Join-Path $repoRoot.FullName 'estensione'
    if (-not (Test-Path (Join-Path $sourceDir 'manifest.json'))) {
        throw 'Nel pacchetto scaricato manca manifest.json. Aggiornamento annullato, non ho toccato niente.'
    }

    $newVersion = 'sconosciuta'
    $versionFile = Join-Path $repoRoot.FullName 'version.json'
    if (Test-Path $versionFile) {
        try {
            $v = Get-Content $versionFile -Raw | ConvertFrom-Json
            if ($v.version) { $newVersion = $v.version }
        } catch { }
    }

    # 3. Copia i file nuovi sopra i vecchi. Non cancella niente:
    #    eventuali file tuoi nella cartella restano dove sono.
    Write-Host "Versione attuale: $oldVersion"
    Write-Host "Versione nuova:   $newVersion"
    Get-ChildItem $sourceDir -File | ForEach-Object {
        Copy-Item $_.FullName -Destination (Join-Path $TargetDir $_.Name) -Force
    }

    # Le immagini nel repo sono codificate in testo (.b64): qui tornano PNG veri.
    $assetsDir = Join-Path $sourceDir 'assets-b64'
    if (Test-Path $assetsDir) {
        Get-ChildItem $assetsDir -Filter '*.b64' | ForEach-Object {
            $nomePng = $_.Name -replace '\.b64$', ''
            $base64 = (Get-Content $_.FullName -Raw) -replace '\s', ''
            [IO.File]::WriteAllBytes((Join-Path $TargetDir $nomePng), [Convert]::FromBase64String($base64))
        }
    }

    Remove-Item $tempRoot -Recurse -Force -ErrorAction SilentlyContinue

    Write-Host ''
    Write-Host "Fatto! Syria Search aggiornata: $oldVersion -> $newVersion" -ForegroundColor Green
    Write-Host ''
    Write-Host 'Ultimo passo, in Chrome:' -ForegroundColor Yellow
    Write-Host '  1. Apri chrome://extensions'
    Write-Host '  2. Premi il pulsante di ricarica sulla scheda dell''estensione'
    Write-Host ''
} catch {
    Write-Host ''
    Write-Host 'Qualcosa e'' andato storto, aggiornamento non completato.' -ForegroundColor Red
    Write-Host ('Dettaglio: ' + $_.Exception.Message)
    Write-Host 'Controlla la connessione internet e riprova. Se continua, manda questo messaggio a Syria.'
    Write-Host ''
}

Read-Host 'Premi Invio per chiudere'
