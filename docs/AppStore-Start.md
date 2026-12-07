# App Store: Start iPad-App (Stand 2.12.2026)

Ersetzt die Planung in `AppStore-Launch.md` (4.11.). Paket A (Kamera, Scanner, Beamer, Kürzel, Teilen) ist gebaut, ebenso Offline-Betrieb und der Login über Apple, Google und Jobnavigator.

**Entscheid:** Die App ist gratis und hat keine Käufe. Bezahlt wird später nur im Web (Regel 3.1.3(f), siehe `docs/Preise.md` im Web-Repo). In der App erscheinen keine Preise, keine Kaufknöpfe und keine Hinweise aufs Bezahlen.

---

## 1. Für Florian: in App Store Connect eintragen

| Feld | Inhalt |
|---|---|
| Name | Klassentakt |
| Untertitel (30) | Unterricht planen und zeigen |
| Kategorie | Bildung, zweite: Produktivität |
| Sprache | Deutsch |
| Preis | Gratis |
| Verfügbarkeit | Schweiz (später Deutschland und Österreich) |
| Geräte | nur iPad. «iPad-App auf Mac» **ausschalten** |
| Support-URL | https://klassentakt.ch/hilfe |
| Marketing-URL | https://klassentakt.ch |
| Datenschutz-URL | https://klassentakt.ch/datenschutz |
| Copyright | © 2026 Florian Winberger |
| Veröffentlichung | manuell nach der Freigabe |
| Screenshots | iPad 13" (2752 × 2064), 6 Stück aus `shots/appstore-2026-12/` im Web-Repo |

### Werbetext (170)
Wochenplan, Lektionen und Bibliothek an einem Ort. Im Unterricht zeigt der Classroom Screen Ablauf und Timer auf dem Beamer, das iPad bleibt in deiner Hand.

### Beschreibung
Klassentakt ist die Unterrichtsplanung für Lehrpersonen: Wochenplan, Lektionen, Bibliothek und Beamer in einer App.

PLANEN
• Wochenplan mit Stundenplan, Ferien und Terminen
• Lektionen mit Ablauf: Phasen, Minuten, Material
• Bibliothek mit Ordnern, Sequenzen und Dateien, für jede Klasse wiederverwendbar
• Jahresplanung über das ganze Schuljahr
• Gemeinsam planen: Team einladen, alle sehen denselben Stand

ZEIGEN
• Classroom Screen auf dem Beamer: Ablauf, Timer, Ruhe-Ampel, Gruppen, Zufallsname und Zeichnen
• Per Kabel oder AirPlay. Der Beamer zeigt den Screen, das iPad bleibt die Fernbedienung
• Dokumentenkamera: Heft oder Arbeitsblatt live auf den Beamer, mit Zoom, Standbild und Drehen
• Tafelbild und Arbeitsblätter scannen und an die Lektion hängen

FÜR DEN SCHULALLTAG
• Funktioniert auch ohne Internet. Änderungen gehen raus, sobald du wieder online bist
• Tastaturkürzel für Magic Keyboard
• Teilen, Drucken und Dateien-App
• Gleiche Daten im Browser, auf dem iPad und auf dem Mac

DATENSCHUTZ
• Daten liegen in der Schweiz (Infomaniak, Genf)
• Keine Werbung, kein Tracking
• Von Schülerinnen und Schülern nur, was du selbst erfasst, zum Beispiel Vornamen

Anmelden mit Apple, Google, Jobnavigator oder E-Mail.

### Stichwörter (100)
Lehrerin,Schule,Unterricht,Stundenplan,Wochenplan,Beamer,Klasse,Lektion,Timer,Lehrplan21,Lehrer

### Was ist neu (Version 1.0)
Erste Version im App Store.

---

## 2. Hinweise für die Prüfung (App Review Information)

**Kontakt:** Florian Winberger, florian@klassentakt.ch, Telefon (Florian trägt ein).

**Anmeldedaten:** Demo-Konto, siehe Abschnitt 4. E-Mail und Passwort nur hier eintragen, nirgends sonst.

**Notizen (Englisch, so einfügen):**

> Klassentakt is a lesson planner for teachers (week plan, lessons, library) with a "Classroom Screen" for the projector. Teachers use it; students do not have accounts.
>
> Sign in: use the demo account provided, or Sign in with Apple. The demo account contains only fictional data (class "5a").
>
> Native iPad features:
> • External display: connect a display or AirPlay ("Use as separate display"), then open "Screen". The projector shows the Classroom Screen; the iPad stays the remote control.
> • Document camera: open "Screen", toolbox → "iPad-Kamera". Live camera on the projector with pinch zoom, freeze, rotate, torch.
> • Document scanner: in a lesson, tap the camera icon for attachments → "Foto oder Scan" → scan (VisionKit).
> • Keyboard shortcuts: hold ⌘ with a hardware keyboard.
> • Share sheet, AirPrint, Files app import and drag & drop for attachments.
> • Works offline: changes are queued and synced when back online.
>
> Account deletion: tap the profile picture (top right) → "Mein Konto" → "Konto löschen".
>
> Payments: the app is free and has no purchases, prices or links to purchases.
>
> Data: stored in Switzerland (Infomaniak). No ads, no tracking, no analytics.

---

## 3. App-Datenschutz (App Privacy)

Grundlage: `ios/Klassentakt/PrivacyInfo.xcprivacy`.

**Tracking:** Nein. Keine Werbung, keine Analytics und keine Datenweitergabe an Dritte.

Erhobene Daten, alle **mit der Identität verknüpft**, alle nur für **App-Funktionalität**, kein Tracking:

| Kategorie (Apple) | Was |
|---|---|
| Kontaktinformationen → Name | Name im Konto, auch über Apple-Login |
| Kontaktinformationen → E-Mail-Adresse | Anmeldung, Einladungen |
| Benutzerinhalte → Fotos oder Videos | Scans und Fotos, die man an Lektionen hängt |
| Benutzerinhalte → Andere Benutzerinhalte | Planungen, Klassenlisten (Vornamen), Dateien der Bibliothek |
| Kennungen → Benutzer-ID | Konto-ID auf dem Server |

Nicht erhoben: Standort, Kontakte, Gesundheit, Finanzen, Browserverlauf, Suchverlauf, Diagnose, Nutzungsdaten. Mikrofon («Ruhe») misst nur die Lautstärke auf dem Gerät und speichert nichts. Die Kamera läuft nur auf dem iPad, bis man ein Bild übernimmt.

**Manifest:** «Benutzer-ID» ist seit 2.12. in `PrivacyInfo.xcprivacy` ergänzt (ab Build 39).

---

## 4. Altersfreigabe

Alle Fragen mit «Keine» bzw. «Nein» beantworten. Bei «Unbeschränkter Webzugriff» gilt Nein: Der WebView zeigt nur klassentakt.ch, und Links nach aussen öffnen in Safari. Bei «Benutzergenerierte Inhalte» oder Austausch ebenfalls Nein: Geteilt wird nur mit eingeladenen Personen, es gibt nichts Öffentliches. Ergebnis: 4+. **Nicht** in die Kategorie «Kinder» (die Zielgruppe sind Lehrpersonen).

---

## 5. Demo-Konto für Apple (Florian, etwa 10 Minuten)

1. Auf klassentakt.ch abmelden und mit **apple-review@klassentakt.ch** «Konto erstellen» wählen (Postfach oder Weiterleitung bei Infomaniak). Neues, langes Passwort aus dem Passwortmanager verwenden.
2. Klasse «5a» anlegen, **nur erfundene Namen** (Lina, Noah, Mia …), Stundenplan aus der Vorlage.
3. Zwei, drei Lektionen mit Ablauf in der aktuellen Woche erfassen, damit der Screen etwas zeigt.
4. E-Mail und Passwort nur in App Store Connect unter «Anmeldeinformationen» eintragen.
5. Dieses Konto wird nie Mitglied einer echten Klasse.

Ich kann das Konto nicht anlegen (Prod und Passwort sind deine Sache).

---

## 6. Reihenfolge bis zur Einreichung

| | Was | Wer | Stand |
|---|---|---|---|
| 1 | Login mit Apple, Google, Jobnavigator auf iPad Build 38 testen | Florian | erledigt 5.12. |
| 2 | iPad am echten Beamer (Kabel und AirPlay) | Florian | Kabel ok (Fix v212), AirPlay und Dokumentenkamera offen |
| 3 | Konto löschen mit einem Wegwerf-Konto in der App | Florian | erledigt 5.12. |
| 4 | Hilfe-Seite /hilfe live (v211) | ich, mit deiner Freigabe | live 4.12. |
| 5 | Screenshots neu | ich | 5 Stück hochgeladen 6.12. |
| 6 | Manifest: Benutzer-ID ergänzt; Build 39 nach deinen Tests | ich | Build 39 in TestFlight, gewählt |
| 7 | Demo-Konto anlegen | Florian | offen |
| 8 | App Store Connect: Eintrag ausfüllen (Abschnitte 1–4), Build wählen, einreichen | ich, Einreichen mit Florians Ja | ausgefüllt 6.12., Datenschutz veröffentlicht; Demo-Anmeldedaten fehlen |
| 9 | Nach der Freigabe manuell veröffentlichen | Florian | – |
