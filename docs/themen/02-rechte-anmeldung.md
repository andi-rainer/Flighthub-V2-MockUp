# 02 · Rechte, Anmeldung, Geräte

## Spezifikation

### Funktionen und Rechte

- **Rechte hängen nur an Funktionen**, nie direkt an Personen. Eine Person kann mehrere Funktionen haben; ihre Rechte ergeben sich aus der Summe. Gesperrte und ausgetretene Mitglieder haben keine Rechte.
- **Verhalten hängt am Recht, nie am Namen der Funktion.** Auch fachliche Fähigkeiten sind normale Rechte, z. B. Pilot, Absetzpilot, Sportspringer, Tandem-Master. Einzige Ausnahme: Dienste am Sprungtag verlangen bestimmte Funktionen.
- **Funktionen sind Vereinsdaten:** vorbefüllt (Obmann, Schriftführer, Kassier, Rechnungsprüfer, Chefpilot, Pilot, Fluglehrer, Absetzpilot, Tandem-Master, Skydive-Instruktor, Sportspringer, Manifest-Koordinator), umbenennbar, löschbar (mit Anzeige der betroffenen Personen), neu anlegbar, auch als Kopie.
- **Obmann, Schriftführer und Kassier haben standardmäßig alle Rechte.** Der Verein kann das ändern.
- Die letzte Person, die Rechte verwalten darf, kann dieses Recht nicht verlieren.
- Keine zeitlich begrenzten Zuweisungen.

**Katalog der Rechte**
- Die **Liste der Rechte ist Teil des Programms**: je Recht ein fester Code, Bereich, Bezeichnung, „sensibel“ ja/nein, vorausgesetzte Rechte und Standard-Funktionen. Ein neues Recht kommt nur mit einer neuen Programmfunktion dazu; der Verein kann keines erfinden.
- Die **Zuordnung Funktion → Rechte liegt in der Datenbank** des Vereins und ist dort änderbar.
- Jeder Zugriff wird **auf dem Server geprüft**; die Oberfläche blendet nur aus. Automatische Tests stellen sicher, dass Katalog, Datenbank und Prüfungen zusammenpassen.

### Einladung

- Ein neues Mitglied bekommt einen persönlichen, einmaligen Link, um Passwort und Profil einzurichten. Er wird **per E-Mail gesendet oder kopiert** (z. B. für einen Messenger).
- Der Link läuft ab (Standard 7 Tage), lässt sich erneuern und widerrufen. Der Stand (eingeladen, aktiv, abgelaufen) ist in der Mitgliederakte sichtbar.

### Anmeldung und Geräte

- Anmeldung mit E-Mail und Passwort oder per **QR-Code** mit einem bereits vertrauten Handy. Passwort zurücksetzen per Mail.
- Ein Gerät ist **öffentlich**, bis der Benutzer ihm ausdrücklich vertraut. Anmeldung per QR ist immer öffentlich.
- **Öffentliche Geräte** melden nach Inaktivität (Standard 30 Minuten) und spätestens nach einer Höchstdauer (Standard 3 Stunden) ab, mit Warnung und sichtbarer Restzeit.
- **Sensible Rechte** verlangen auf öffentlichen Geräten eine frische Bestätigung per Passwort oder QR (Standard 15 Minuten gültig). Bei QR zeigt der Bildschirm eine Zahl, die am Handy aus dreien gewählt wird; eine falsche Wahl macht den Code ungültig.
- Nach 5 falschen Passwörtern 5 Minuten Sperre.
- Jeder sieht seine angemeldeten Geräte und kann sie einzeln abmelden.
- Fristen, Sperre und QR-Anmeldung sind je Verein einstellbar.

## Stand Mock-up

- Der Vorstand hat die fachlichen Rechte (Absetzpilot, Sportspringer, Tandem-Master) noch nicht als Standard; das Recht heißt dort „Sprungflüge fliegen“.
- Zuweisungen lassen sich noch befristen (6 Monate, 1 Jahr, bis Datum).
- Das Gewicht in der Mitgliederakte ist noch nach dem Namen der Funktion Pflicht, nicht nach dem Recht.
- Einladung nur als Hinweis beim Anlegen; Fristen und QR-Anmeldung sind nicht einstellbar.
