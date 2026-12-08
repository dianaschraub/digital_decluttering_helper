# Digital Cleaning

Eine mobile Web-App, mit der man Fotos, Screenshots, Downloads, Ordner und E-Mail-Postfächer in kleinen 20-Minuten-Einheiten aufräumt – und dauerhaft in Ordnung hält. Jede Person legt sich ein eigenes Konto an und richtet ihre eigenen Geräte, Postfächer und Ablageorte ein.

## Funktionen

- **Eigenes Konto** für jede Person, Daten strikt getrennt
- **Einrichtung beim ersten Start:** Geräte (Handy, Tablet, Computer oder eigene), was dort aufgeräumt wird, E-Mail-Postfächer und Ablageorte (Google Drive, OneDrive, iCloud, externe Festplatte, eigene …)
- **Einstellungen:** Bereiche hinzufügen, umbenennen, pausieren, entfernen und ihren Rhythmus festlegen; Ablageorte für Dateien und/oder E-Mails pflegen
- **Von alt nach neu:** Pro Bereich lässt sich eintragen, ab welchem Monat es Daten gibt (z. B. seit es das Handy gibt). Dort beginnt das Aufräumen; die App zeigt den ganzen Rückstand schon vor der ersten Einheit und schlägt beim Speichern nie „heute“ vor, sondern den bisherigen Stand bzw. den Startmonat
- Hörbarer Alarm bei Timerende zusätzlich zur Vibration und zum Abschlussdialog; „Alarm testen“ prüft den Ton. Beim Tippen auf Start wird Audio im Browser freigegeben. Gerätelautstärke und Browserbeschränkungen gelten; bei angehaltener Hintergrund-App, gesperrtem Gerät oder nach einem Neuladen kann der Ton verzögert oder blockiert sein.
- 20-Minuten-Timer mit Fortschrittsring, der auch beim Wechsel in die Foto- oder Mail-App und nach einem Neuladen weiterläuft
- Spickkarte mit der Entscheidungsregel und den eigenen Ablageorten – gearbeitet wird direkt in der Foto-, Datei- oder Mail-App, ohne Mitklicken
- Beim Abschließen und nachträglichen Bearbeiten einer Sitzung: freiwillig den gesamten verbleibenden Bestand als Anzahl und/oder belegten Speicher in MB/GB eintragen. Der Verlauf zeigt Zu-/Abnahme gegenüber der vorherigen Sitzung mit einem Wert derselben Art. Zwei Sitzungen am selben Tag bleiben getrennt; eine Korrektur ersetzt nur den Messpunkt dieser Sitzung. Die Werte fließen unabhängig in die automatische Kalenderplanung und die CSV-Sicherung ein.
- nach jeder Einheit zeigt die App den geschafften Zeitraum, z. B. „3 Monate aufgeräumt“; grobe Zahlen sind freiwillig
- **Nächste Handlungen** als Aufgaben mit Wiedervorlage und Anhang (bis 4 MB)
- **Teilen-Knopf** bei Aufgaben – etwa in Google Notizen (Keep); am Computer wird der Text kopiert
- **Kalender-Abo:** persönlicher Link für Google Kalender, Apple Kalender oder Outlook mit geplanten Aufräum-Terminen (Wochentage, Uhrzeit, wöchentlich / alle 2 Wochen / monatlich) und Aufgaben mit Wiedervorlage; erledigte Aufgaben verschwinden beim nächsten Abgleich
- **Fester Serientermin** als einfache Alternative (Google-Kalender-Link oder `.ics`-Datei)
- Verlauf mit „Bearbeiten“ je abgeschlossener Sitzung: Dauer, Zahlen, Notiz und Bearbeitungsstand korrigieren; die letzte Einheit aktualisiert auch den aktuellen Stand, das Abschlussdatum bleibt erhalten
- Wochencheck, CSV-Sicherung
- Konto samt aller Daten jederzeit selbst löschbar
- heller und dunkler Modus, installierbar auf dem Startbildschirm

## Gerätespeicher für Handy und Tablet

Unter **Bereiche → Speicher deiner Geräte** zeigen zwei getrennte Karten den belegten Speicher in GB, den Anteil in Prozent und die freie Kapazität als Ringdiagramm. Je Gerät werden belegte GB und Gesamtspeicher manuell aus den Geräteeinstellungen übernommen, gespeichert und mit Messdatum angezeigt. Beispiel: 64 von 128 GB = 50 %. Ohne Eingabe bleibt der Wert unbekannt. Die Angabe umfasst den gesamten Gerätespeicher inklusive Apps und System; Bereichsmessungen wie Fotos und Screenshots werden dafür nicht summiert. Die Gerätewerte sind unabhängig von den Restbeständen pro Sitzung und der Termin-Automatik.

## Einträge löschen und Entwicklung ansehen

Im **Verlauf** kann eine ganze Sitzung nach Bestätigung gelöscht werden. Ihre verknüpften Bestandsmessungen werden ebenfalls entfernt. War sie die neueste Sitzung des Bereichs, wird der aktuelle Bearbeitungsstand auf die vorherige Sitzung zurückgesetzt; ohne verbleibende Sitzung entfällt der Stand. Andere Bereiche bleiben erhalten.

Unter **Bereiche → Bestand & automatische Termine → Messverlauf** lässt sich auch nur ein einzelner falscher Messwert löschen. Bei einem sitzungsbezogenen Wert wird das entsprechende Restbestandsfeld der Sitzung geleert, die Sitzung und die andere Messgröße bleiben erhalten. Gelöschte Werte beeinflussen weder Grafik noch Termin-Automatik weiter.

Unter **Bereiche → Verlauf ansehen · Anzahl & GB** zeigt jeder Bereich sein eigenes Zeitdiagramm. Anzahl und Speicher sind getrennt wählbar; MB werden in GB umgerechnet. Zeiträume: letzte 3 Monate, letztes Jahr oder gesamter gespeicherter Verlauf. Messpunkte lassen sich per Tippen oder Tastatur auswählen; eine Tabelle enthält die genauen Werte. Angezeigt werden ausschließlich gespeicherte Messungen, keine rekonstruierten Zwischenwerte. Künftig bleiben bis zu 4.000 Messpunkte pro Bereich erhalten statt bisher 100; bereits früher verworfene Daten können nicht rekonstruiert werden.

## Bestandsmessung und automatische Termine

Unter **Bereiche → Bestand & automatische Termine** lassen sich pro Rubrik freiwillig datierte Bestände als Anzahl, MB oder GB eintragen. Möglichst nach dem Aufräumen messen, damit die Werte vergleichbar bleiben. MB/GB werden mit 1 GB = 1.000 MB umgerechnet; Anzahlen bilden eine eigene Messreihe. Pro Tag und Messart ersetzt eine Korrektur den vorhandenen Wert, maximal 4.000 Messungen pro Rubrik bleiben erhalten.

Die Automatik wird pro Rubrik beim Speichern einer Messung eingeschaltet. Ein Anstieg fordert 2 Einheiten pro Woche an, ab 5 % Wachstum 3, zwei aufeinanderfolgende Anstiege 4. Beim Ziel „Bestand halten“ hebt ein stabiler oder sinkender Bestand die Erhöhung wieder auf. Beim Ziel „Bestand verkleinern“ fordert auch ein gleichbleibender Bestand über null zunächst 2 Termine an; ist der Bestand zweimal hintereinander nicht gesunken, steigt der Bedarf auf 4. Ein sinkender oder leerer Bestand hebt die Erhöhung auf. Das Ziel wird pro Rubrik beim Speichern einer Messung übernommen. Über alle Rubriken werden **höchstens vier Aufräumtermine pro Kalenderwoche (Montag–Sonntag)** geplant. Bei mehreren wachsenden Rubriken entscheidet die Dringlichkeit relativ zum angepassten Rhythmus. Die Automatik kann zusätzliche Wochentage zur eingestellten Uhrzeit nutzen und einen zweiwöchentlichen/monatlichen Grundrhythmus vorübergehend auf wöchentlich erhöhen. Pausierte/entfernte Rubriken erzeugen keinen Bedarf.

Vorschau und persönliches Kalender-Abo verwenden dieselbe Planung. Zum Übernehmen muss das Abo einmal in Google Kalender abonniert sein; Änderungen erscheinen beim nächsten Abgleich, häufig erst nach einigen Stunden. Aufräumtermine enthalten einen Erinnerungshinweis 10 Minuten vorher; die tatsächliche Benachrichtigung hängt von der Kalender-App ab. Kein direkter Schreibzugriff auf Google Kalender, keine zusätzlichen Push-Benachrichtigungen und kein automatisches Auslesen des Gerätespeichers.

## Wo die Daten liegen

| Bestandteil | Speicherort |
|---|---|
| Einstellungen, Stände, Einheiten, Aufgaben, Wochenchecks | Netlify Blobs, Store `user-data`, ein Dokument pro Person (`users/<Identity-ID>`) |
| Anhänge | Netlify Blobs, Store `task-attachments` (`<Identity-ID>/<Aufgaben-ID>`) |
| Kalender-Abo-Links | Netlify Blobs, Store `user-data` (`calendar/<geheimer Schlüssel>`) |
| Konten | Netlify Identity |

Eine Google-Cloud-Einrichtung ist nicht mehr nötig.

## Einrichtung bei Netlify

1. Bei Netlify **Add new project → Import an existing project** wählen und dieses Repository verbinden. Build-Einstellungen stehen in `netlify.toml`.
2. **Identity → Enable Identity** öffnen.
3. Unter **Registration preferences** festlegen, wer Konten anlegen darf:
   - **Open** – jede Person kann sich in der App selbst registrieren (empfohlen, wenn andere die App nutzen sollen)
   - **Invite only** – nur eingeladene Personen (**Identity → Invite users**)
4. Optional unter **Project configuration → Environment variables**:

| Variable | Zweck |
|---|---|
| `ALLOWED_EMAILS` | Kommagetrennte Liste von Adressen, die die App nutzen dürfen. Leer lassen = alle registrierten Konten. |
| `LEGACY_IMPORT_EMAIL` | Nur für den Umstieg von der früheren Google-Sheet-Version, siehe unten. |

Bei offener Registrierung verschickt Netlify eine Bestätigungs-E-Mail; erst danach ist das Konto aktiv.

## Umstieg von der früheren Google-Sheet-Version

Die erste Version speicherte alles in einem Google Sheet. Beim ersten Login übernimmt die App diese Daten **einmalig** in den neuen Speicher – samt der ursprünglichen acht Bereiche und Ablageorte –, wenn:

- `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` und `GOOGLE_PRIVATE_KEY` noch gesetzt sind und
- die angemeldete Adresse `LEGACY_IMPORT_EMAIL` entspricht (ersatzweise der alten Variable `ALLOWED_EMAIL`).

Der Import liest das Sheet nur, er verändert es nicht. Er läuft genau einmal. Danach können die Google-Variablen und `ALLOWED_EMAIL` gelöscht werden. **Wichtig:** `ALLOWED_EMAIL` beschränkt den Zugang nicht mehr – dafür gibt es jetzt `ALLOWED_EMAILS` (mit „S“).

## Lokal testen

Node.js 20 oder neuer wird benötigt. Netlify Dev stellt Identity, Functions und Blobs lokal bereit:

```bash
npm install
npm run dev
```

## Datenschutz und Sicherheit

- Jede Anfrage wird über Netlify Identity geprüft; jede Person sieht und ändert ausschließlich ihr eigenes Datendokument und ihre eigenen Anhänge.
- Gleichzeitige Änderungen (z. B. Handy und Tablet) werden sicher zusammengeführt, statt sich zu überschreiben.
- Der Kalender-Abo-Link enthält einen zufälligen, geheimen Schlüssel. Kalender-Apps können sich nicht anmelden, daher ersetzt dieser Schlüssel das Passwort. In den Einstellungen lässt er sich jederzeit erneuern; der alte Link funktioniert dann nicht mehr.
- „Konto und alle Daten löschen“ entfernt Datendokument, Anhänge, Kalender-Link und das Identity-Konto.
- Anhänge werden mit `Content-Disposition: attachment` und `nosniff` ausgeliefert, höchstens 4 MB.
- Schriften werden mit der App ausgeliefert; es gibt keine Verbindung zu Google Fonts.

- Ein kurzer Datenschutzhinweis in einfachen Worten ist auf der Anmeldeseite und in den Einstellungen verlinkt (`src/components/PrivacyNotice.tsx`). Er ist für einen privaten Kreis gedacht und ersetzt keine vollständige Datenschutzerklärung.
- Suchmaschinen werden gebeten, die App nicht aufzunehmen (`robots.txt`, `noindex`).

**Wenn andere die App nutzen:** Wer in Deutschland eine Website für andere betreibt, braucht in der Regel ein Impressum und eine Datenschutzerklärung (u. a. zu Netlify als Hoster und Auftragsverarbeiter). Das ist keine technische, sondern eine rechtliche Frage und sollte vor dem Teilen des Links geklärt werden.

## Funktionsgrenzen

- Eine Website darf aus Sicherheitsgründen nicht selbstständig Fotos, Dateien oder Postfächer durchsuchen und löschen. Digital Cleaning begleitet den Ablauf und speichert den Stand; gearbeitet wird in der jeweiligen App.
- Google Kalender aktualisiert abonnierte Kalender nur alle paar Stunden. Abonnieren lässt sich ein Kalender per Link nur im Browser (calendar.google.com), nicht in der Handy-App.
- Google Notizen bietet für private Konten keine Schnittstelle; der Teilen-Knopf übergibt die Aufgabe über das Teilen-Menü des Geräts.

## Projektstruktur

```text
src/
  App.tsx                      Anmeldeprüfung
  components/                  Ansichten, Einrichtung (Onboarding), Einstellungen, Login, Bausteine
  hooks/useCleaningSession.ts  Timer, im Browser zwischengespeichert
  data.ts                      Vorlagen für die Einrichtung, Vorschlag, Merkmemos
  types.ts                     gemeinsame Datentypen
  lib/settingsSchema.ts        Regeln für Bereiche, Ablageorte, Erinnerungen (App + Server)
  lib/schedule.ts              Terminplanung für Erinnerungen (App + Server)
  lib/ics.ts                   Kalenderdateien (iCalendar)
  lib/settingsContext.tsx      Zugriff auf die Einstellungen in allen Ansichten
  lib/calendar.ts              Google-Kalender-Links, Serientermin, Abo-Link
  lib/share.ts                 Teilen von Aufgaben
  lib/dates.ts                 Datumsfunktionen in lokaler Zeit
  lib/api.ts                   Aufrufe der geschützten Netlify-Funktion
netlify/functions/
  app-data.ts                  geschützte API
  calendar.ts                  Kalender-Abo (über geheimen Link)
  _shared/store.ts             Speicher pro Person, Kalender-Links, Löschen
  _shared/feed.ts              Inhalt des Kalender-Abos
  _shared/legacySheet.ts       einmaliger Import aus der früheren Google-Sheet-Version
netlify.toml                   Build, Weiterleitungen und Sicherheitsheader
```

## Build prüfen

```bash
npm test
npm run build
npm audit --omit=dev
```
