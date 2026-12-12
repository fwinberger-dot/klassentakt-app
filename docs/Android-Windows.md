# Android und Windows

Stand 12.12.2026 · Rolle Hülle (App-Repo) · Branch `claude/windows` · nichts live, nichts gekauft, keine Konten angelegt

## Kurz

| | Windows | Android |
|---|---|---|
| Weg | Electron-Hülle wie am Mac (gleicher Code, Plattform-Weichen) | Trusted Web Activity (Chrome öffnet klassentakt.ch ohne Adressleiste) |
| Stand | Hülle windowsfähig, **Installer baut lokal** (unsigniert), nicht auf echtem Windows getestet | Android-Projekt, Upload-Schlüssel-Skripte und assetlinks liegen im Web-Repo auf `claude/android-twa` (noch nicht in `main`) |
| Muss Florian tun | Entscheid Signatur (Zertifikat), Entscheid Microsoft Store, Test auf einem Windows-PC | Schlüssel, Build, Play Console, 12 Testpersonen 14 Tage |
| Kosten | unsigniert 0; Zertifikat ca. 200 bis 600 CHF/Jahr; Microsoft Store einmalig ca. 20 USD (Privatperson, Preis vor Kauf prüfen) | 25 USD einmalig (Konto ist laut Arbeitsstand bereits erstellt) |

## Windows

### Mac-Spezifisches, das geprüft wurde
| Stelle | Mac | Windows (neu) |
|---|---|---|
| Menüleiste | App-Menü «Klassentakt» mit Über, Dienste, Ausblenden, Beenden | «Datei → Beenden»; «Nach Updates suchen» und «Über Klassentakt» unter «Hilfe»; «Fenster» einfache Liste statt `windowMenu` (`src/platform.js`) |
| Login-Rückweg | Apple Event `open-url` | `klassentakt://auth?code=…` startet eine zweite Instanz mit dem Link als Argument: `second-instance` leitet ihn weiter (war schon da); **neu:** Kaltstart mit Link im `argv` wird ebenfalls verarbeitet. Der NSIS-Installer trägt das Schema in der Windows-Registrierung ein (`protocols` in `package.json`) |
| Beamer / zweiter Bildschirm | `screen`-API | Läuft unverändert (Electron-API ist plattformgleich). Nur der Menütext «Mac wach halten» heisst auf Windows «Computer wach halten». **Auf echter Hardware zu prüfen:** Beamer anstecken und abziehen, Vollbild, Mehrfach-Bildschirm-Anordnung |
| Mikrofon und Kamera | `systemPreferences.askForMediaAccess` | Nur auf macOS (war schon abgesichert). Windows fragt über seine Datenschutz-Einstellungen und Chromium |
| Update-Fenster | `titleBarStyle: hiddenInset` | normale Titelleiste, Menü ausgeblendet |
| Selbst-Update | zip, `ditto`, Shell-Skript tauscht `.app` | siehe unten |
| Beenden | `window-all-closed` beendet nur ausserhalb von macOS (war schon richtig) | |
| Brücke `window.klassentaktShell` | `platform: 'darwin'` | `platform: 'win32'`; Funktionen `beamer`, `update`, `offline` gleich. Die Web-App sollte bei «Mac» im Text nicht fest «Mac» schreiben (`platform` prüfen) |

Das Mac-Verhalten ist unverändert (Tests prüfen das Mac-Menü gegen die bisherigen Rollen). `npm test`: 20 Tests grün (neu `test/platform.test.js`).

### Build
- `package.json`: `win` (nsis, x64 und arm64, `build/icon.png` wird automatisch zu `.ico`), `nsis` (ein Klick, pro Benutzer, **keine Adminrechte nötig**), Skript `npm run dist:win`.
- Dateinamen: `Klassentakt-<version>-win-x64.exe`, `-win-arm64.exe` und ein gemeinsamer `Klassentakt-<version>-win.exe` (enthält beide, ca. 230 MB). Die Architektur steht im Namen, damit x64 und arm64 sich nicht überschreiben (Abweichung vom Auftrag `-win.${ext}`).
- **Lokaler Versuch auf dem Mac: gelungen.** `npx electron-builder --win --x64 --publish never` lud Electron und NSIS und erzeugte alle Installer (x64 ca. 120 MB, arm64 ca. 115 MB), unsigniert. Ob die Installer auf Windows laufen, ist **nicht getestet**.
- Workflow-Entwurf `.github/workflows/windows.yml`: nur `workflow_dispatch`, `windows-latest`, baut, rechnet SHA-256, lädt als Artefakt hoch, veröffentlicht nichts. Signatur automatisch, sobald die Secrets `WIN_CERT_P12_BASE64` und `WIN_CERT_PASSWORD` gesetzt sind.

### Update für Windows (Entwurf, eingebaut)
`latest.json` bekommt einen zusätzlichen Eintrag; die obersten Felder (Mac-zip) bleiben unverändert, Mac-Apps ab 0.4.0 ignorieren `win`:
```json
{ "version": "0.5.0", "url": "Klassentakt-mac.zip", "sha256": "…", "dmg": {…},
  "win": { "x64":   { "url": "Klassentakt-win-x64.exe",   "sha256": "…", "sha512": "…", "size": 123 },
           "arm64": { "url": "Klassentakt-win-arm64.exe", "sha256": "…", "sha512": "…", "size": 123 } } }
```
- `win.version` ist optional (sonst gilt `version`); so kann Windows der Mac-Version hinterherlaufen.
- Die App prüft: nur `.exe`, nur derselbe Server, SHA-256 Pflicht. Ein `latest.json` ohne `win` ergibt «kein Update» (keine Fehlermeldung).
- Ablauf: laden, SHA-256 prüfen, Installer still starten (`/S --updated --force-run`), App beendet sich, Installer ersetzt und startet neu. Pro Benutzer, daher ohne Admin.
- `scripts/latest-json.js` nimmt `dist/Klassentakt-<v>-win-<arch>.exe` automatisch auf, wenn die Dateien da liegen (kopiert sie als `Klassentakt-win-<arch>.exe` nach `dist/download/`).
- **Offen im Web-Repo (nicht angefasst):** `ops/download.sh` hat `DATEIEN="Klassentakt-mac.dmg Klassentakt-mac.zip latest.json"` und prüft nur diese. Vorschlag als Diff-Beschreibung: win-Dateien optional zulassen (`for f in Klassentakt-win-x64.exe Klassentakt-win-arm64.exe; do [[ -s $ORDNER/$f ]] && DATEIEN+=" $f"; done`), den SHA-256-Vergleich auch für sie, und `/download/` auf der Website um «Für Windows laden» ergänzen.
- **Schwäche ohne Signatur:** Die Prüfsumme kommt vom selben Server wie die Datei. Sie schützt vor beschädigtem Download, nicht vor einem gehackten Server. Mit Code-Signing prüft Windows zusätzlich den Herausgeber. Vor dem breiten Einsatz der Selbst-Updates sollte signiert sein.

### Was Florian tun/entscheiden muss
1. **Code-Signing:** Ohne Signatur zeigt SmartScreen «Unbekannter Herausgeber», Schulrechner mit Richtlinien blockieren das oft ganz. Optionen:
   - OV-Zertifikat (Zertifizierungsstelle, ca. 200 bis 400 CHF/Jahr; seit 2023 auf Hardware-Token oder Cloud-Signatur, daher nicht mehr als einfache .pfx-Datei; Preise und Ablauf vor Kauf prüfen).
   - Microsoft «Artifact Signing» (früher Trusted Signing): ca. 10 USD/Monat, Firmen mit Nachweis; für Privatpersonen nur in einigen Ländern, Verfügbarkeit für die Schweiz prüfen.
   - Microsoft Store: Microsoft signiert die Store-Version selbst, ohne eigenes Zertifikat (MSIX).
2. **Microsoft Store ja/nein?** Pro: keine SmartScreen-Warnung, Updates durch den Store, Schul-IT kann Apps verteilen. Contra: Konto (Privatperson einmalig ca. 20 USD), MSIX statt NSIS (eigenes Ziel in electron-builder, `appx`/`msix`), Prüfung durch Microsoft, Selbst-Update muss im Store-Build aus sein. Empfehlung: erst NSIS + Signatur testen; Store als zweiter Schritt, wenn Schulen danach fragen.
3. **Test auf einem echten Windows-PC** (x64 und wenn möglich arm64): Installieren, Start, Login über Browser und Rückweg, Beamer, Update-Kette (zwei Versionen auf einem Teststandort `KLASSENTAKT_UPDATE_BASE`).
4. Freigabe für Web-Repo-Änderungen (`ops/download.sh`, Download-Seite) und später das Hochladen auf `/download/`.

### Signatur-Plan (eingeplant 12.12.2026, Kauf durch Florian)
- **Microsoft Artifact Signing fällt für Florian als Privatperson weg:** Einzelpersonen nur in USA/Kanada. Nur mit einer eingetragenen Firma (UID, Handelsregister) wäre es möglich, Schweiz laut Quickstart dabei, aber Quellen widersprüchlich, vor Antrag prüfen. Kosten ca. 10 USD/Monat.
- **Empfehlung: Zertifikat für eine Privatperson (IV/OV) mit Cloud-Signatur**, damit GitHub Actions ohne USB-Token signieren kann:
  - SSL.com IV Code Signing + eSigner (Cloud-Signatur, Werkzeug CodeSignTool läuft in CI). Preis vor Kauf prüfen.
  - Alternative Certum «Standard Code Signing in the cloud» (SimplySign): günstiger, aber die Freigabe läuft über die Handy-App und eignet sich schlecht für automatische Builds. Das Open-Source-Angebot von Certum gilt nicht, weil Klassentakt nicht quelloffen ist.
- **Laufzeit:** seit 2026 höchstens ca. 459 Tage pro Zertifikat, also jährlich erneuern (im Release-Board vermerkt).
- **Ablauf, sobald gekauft:** Florian macht die Identitätsprüfung und legt die Zugangsdaten selbst als GitHub-Secrets an (Claude sieht sie nie). Dann baut die Leitung den Signierschritt in `windows.yml` (electron-builder `win.sign` mit CodeSignTool), prüft die Signatur mit `signtool verify` im Lauf, und erst danach kommen Windows-Installer und `win` in `latest.json` auf `/download/`.
- Der bestehende `.pfx`-Weg im Workflow bleibt nur als Rückfall, da neue Zertifikate nicht mehr als Datei ausgeliefert werden.

## Android

### Stand der PWA (Web-Repo `main`, geprüft)
| Punkt | Befund |
|---|---|
| Manifest | vollständig: `id`, `start_url`, `scope`, `display: standalone`, Farben, `lang de-CH`, Kategorien |
| Icons | 192 und 512 `any` plus 192 und 512 `maskable`; Logo liegt in der sicheren Zone (Sicht geprüft: 6 Balken zentriert, genug Rand) |
| Service Worker | zurückhaltend: Offline-Seite, Hülle und `/vendor/`; `/api`, `/auth`, `/konto`, `/download` nie. Genügt für Installierbarkeit |
| Installieren | `beforeinstallprompt` wird abgefangen, Knopf «Als App installieren» im Profil-Menü, `appinstalled` räumt auf. **Lücke:** Kommt das Ereignis nicht (Samsung Internet, Firefox, Chrome nach abgelehntem Dialog, schon installiert), erscheint gar nichts, `ktPwaInst()` liefert dann `""` |
| Kamera/Dateien | `<input type=file accept="image/*,application/pdf">` öffnet auf Android Kamera oder Dateiauswahl, kein `capture` nötig. `getUserMedia` (Ruhe-Timer, Dokumentenkamera) funktioniert in Chrome und in der TWA mit der üblichen Berechtigungsabfrage |
| Login | Google/Microsoft/Apple laufen in der TWA im Chrome des Geräts, Cookies geteilt: unproblematisch (anders als in Electron) |
| Schwach | `window.open` für «Classroom in eigenem Fenster» öffnet in der TWA einen Tab; auf Android Standard «Im selben Tab» lassen. Kein Zweitbildschirm-Konzept wie am Mac |

### Vorschläge als Diff-Beschreibung (Web-Repo, nicht committet)
1. `web/pwa/manifest.webmanifest`: `"screenshots"` (mind. 1 schmal, 1 breit; die Chrome-Installieren-Karte wird grösser und Play nutzt sie), `"shortcuts"` (z. B. Woche, Classroom Screen; steht teils schon in `android/.../shortcuts.xml`), optional `"display_override": ["standalone"]`.
2. `web/index.html` (`ktPwaInst`/`ktPwaInstall`): auf Android ohne `beforeinstallprompt` ein Hinweis-Popup «Chrome-Menü ⋮ → Zum Startbildschirm hinzufügen / App installieren», analog zum iOS-Popup. Dazu «Im Play Store» (`KT_PLAY_URL`) wie `KT_APPSTORE_URL`, sobald die App öffentlich ist.
3. `ktStandalone()`: in der TWA ist `display-mode: standalone` wahr, passt. Zusätzlich `document.referrer.startsWith("android-app://")` nur falls nötig (z. B. um «Play-App» von «Chrome-installiert» zu unterscheiden).
4. `sw.js`: keine Änderung nötig. Bei Änderungen am Manifest `VERSION` und `KT_APPVER` gemeinsam erhöhen (Test t132).

### Play Store über Trusted Web Activity (Bubblewrap): Bewertung
- **Geeignet.** Die App ist eine reine Web-App ohne native Funktion. Eine TWA ist klein, bekommt Updates über die Web-App und braucht keinen eigenen Code. Zahlung, Benachrichtigungen und Standort sind nicht im Spiel.
- **Schon vorbereitet** auf Web-Repo-Branch `claude/android-twa` (114 Commits vor `main`, nicht gemergt): `android/` (Bubblewrap-Projekt `ch.klassentakt.app`), `ops/android-schluessel.sh`, `ops/android-build.sh`, `web/pwa/assetlinks.json` (mit Platzhaltern), `server/pwa.php` + `.htaccess`-Regel für `/.well-known/assetlinks.json`, `docs/PlayStore.md` mit allen Schritten, Smoke-Test. **Nichts davon neu gebaut; ich habe es gelesen, nicht ausgeführt.**
- **assetlinks.json:** Ohne gültigen Eintrag öffnet die TWA mit Adressleiste. Zwei SHA-256 hinein: der des Play-App-Signaturschlüssels (aus der Play Console nach dem ersten Upload) und der des Upload-Schlüssels (für Test-APKs). Ablage `/.well-known/assetlinks.json`, `application/json`, ohne Weiterleitung. `ops/deploy.sh` schützt `.well-known/` auf dem Server, die Datei kommt über `pwa.php`.
- **Hürde für Privatkonten:** geschlossener Test mit mindestens 12 Personen über 14 Tage, erst dann Produktion. Das ist der längste Posten (Wochen, nicht Stunden); früh starten, Testpersonen aus dem Kollegium.
- **Alternativen:** Chrome «Installieren» (kostenlos, sofort, aber kein Store-Auftritt); Chromebooks bekommen die TWA aus dem Play Store; Schulen mit Android-Tablets verteilen die Play-App per Verwaltung.

### Was Florian tun muss (Android)
Alles in `docs/PlayStore.md` (Web-Repo-Branch): Schlüssel erzeugen und offline sichern, Android-SDK-Lizenz bestätigen und bauen, Play Console (App, geschlossener Test, App-Inhalte, Datensicherheit), SHA-256 eintragen und deployen, 12 Testpersonen, danach Produktion beantragen. Konto 25 USD: laut Arbeitsstand erstellt (Ausweisprüfung lief).

## Empfohlene Reihenfolge
1. **Android-Test starten** (wegen der 14 Tage Wartezeit): `claude/android-twa` nach `main` bringen lassen (Florians Entscheid, 114 Commits Abstand), Schlüssel, Build, Testtrack, 12 Personen werben. Parallel läuft alles andere.
2. **Windows testen:** Installer aus dem Workflow (von Hand gestartet) oder lokal bauen, auf einem Windows-PC ausprobieren (unsigniert: SmartScreen-Warnung über «Weitere Informationen → Trotzdem ausführen» übergehen).
3. **Signatur entscheiden** (Zertifikat/Artifact Signing/Store) vor jedem Verteilen an Kollegen.
4. **Web-Repo:** `ops/download.sh` und Download-Seite um Windows erweitern, Installieren-Hinweis für Android.
5. **Windows-Selbst-Update** erst aktivieren, wenn signiert; bis dahin `win` nicht in `latest.json` aufnehmen (die App zeigt dann nichts an).
6. Microsoft Store nur bei Nachfrage von Schulen.

## Kosten (Überblick, vor Kauf prüfen)
| Posten | Betrag | Pflicht |
|---|---|---|
| Google Play Konto | 25 USD einmalig | ja für Play |
| Windows Code-Signing | ca. 200 bis 600 CHF/Jahr | praktisch ja für Schulen |
| Microsoft Store Konto | ca. 20 USD einmalig (Privat) | nein |
| GitHub Actions Windows-Lauf | Minuten, ca. doppelt so teuer wie Linux; 1 Lauf ca. 10 Minuten | gering |
