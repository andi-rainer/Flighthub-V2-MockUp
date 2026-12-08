# 02 · Rechte, Anmeldung, Geräte

Wer was darf, und wie man sich sicher anmeldet, auch auf fremden Geräten.

## Im Mock-up

**Funktionen und Rechte**
- Das System ist von Anfang an **berechtigungsbasiert**. Rechte hängen ausschließlich an **Funktionen**; Funktionen sind die einzige Quelle.
- Ein **Katalog** mit Codes (z. B. `billing.periods.release`), Markierung **„sensibel“** und **Voraussetzungen** zwischen Rechten. Menü und Seiten hängen an den Codes.
- Gelöschte oder gesperrte Mitglieder haben keine Rechte.
- Obmann, Schriftführer und Kassier haben alle Rechte.
- **Sperrschutz:** Die letzte Person mit „Berechtigungen verwalten“ kann nicht entfernt werden.
- **Funktionen sind nur vorbefüllt:** elf Funktionen (Pilot, Fluglehrer, Chefpilot, Tandem-Master, Skydive-Instruktor, Sportspringer, Skydive-Pilot, Manifest-Koordinator, Kassier, Obmann, Schriftführer); umbenennen (Name, Gruppe), löschen (nennt vorher alle Inhaber), neu anlegen (optional mit den Rechten einer anderen Funktion). Funktion zuweisen in drei Schritten in der Mitgliederakte.
- **Verhalten hängt an Berechtigungen, nie am Namen einer Funktion** (Funktionen sind umbenennbar und löschbar). Beispiele: „Sprungflüge fliegen“ (als Pilot eintragbar), „Als Sportspringer springen“ (einchecken, einteilbar). Ausnahme: Dienste am Sprungtag fragen bewusst nach Funktionen.

**Anmeldung und Geräte**
- Anmeldung per Passwort mit „Diesem Gerät vertrauen“ (Standard aus) oder per **QR-Code** mit einem vertrauenswürdigen Handy. Die QR-Anmeldung erzeugt immer eine nicht vertrauenswürdige (öffentliche) Sitzung.
- **Öffentliche Geräte:** Abmeldung nach 30 Minuten Inaktivität oder 3 Stunden, Warnung vorher, Restzeit oben rechts. Das Badge für öffentliche Geräte steht oben rechts.
- **Step-up:** Sensible Rechte verlangen auf öffentlichen Geräten eine frische Bestätigung (15 Minuten gültig) per Passwort oder QR. QR: Der Computer zeigt Code und Zahl, das vertrauenswürdige Handy wählt die richtige Zahl unter dreien; eine falsche Wahl verbrennt den Code. 5 falsche Passwörter sperren 5 Minuten.
- **Meine Geräte:** eigene aktive Geräte mit Vertrauensstatus, Abmeldung je Gerät.

## Noch nicht im Mock-up

- Rechteprüfung in der Datenbank (serverseitig) zusätzlich zur Oberfläche.
- Piloten sehen deutlich mehr; welche Bereiche genau, ist nicht festgelegt.
- Einladung neuer Benutzer per Code; das Mock-up zeigt nur „Einladung mit Zugangslink“ beim Anlegen ohne Formular.

## Offen

- `[Offen]` **Zeitlich begrenzte Zuweisung** einer Funktion (gültig von–bis): bisher nie gebraucht; ob nötig.
- `[Vorschlag]` **Teilnahme-Berechtigungen nicht automatisch für Verwaltungsfunktionen:** „Sprungflüge fliegen“ und „Als Sportspringer springen“ sind im Mock-up nur den fachlichen Funktionen zugeordnet. Die Regel „Obmann, Schriftführer und Kassier haben alle Rechte“ gäbe sie sonst jedem Vorstandsmitglied, auch ohne Lizenz.
- `[Vorschlag]` **Pflichten je Funktion** (gültige Dokumente): siehe [Mitglieder](03-mitglieder.md).
- `[Vorschlag]` **Rechte als Katalog im Code plus Datenbank**, mit Prüftests gegen Abweichungen.
- `[Vorschlag]` **Sicherheit als Modul-Schalter:** Fristen für öffentliche Geräte je Verein, QR-Anmeldung ein/aus.
- `[Vorschlag]` Zeitlich begrenzte Freigabe für das Manifest, die zugleich zeigt, wer am Platz ist (siehe [recherche.md](../recherche.md)).
