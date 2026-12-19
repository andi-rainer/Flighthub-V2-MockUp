# 04 · Flugzeuge, Reservierungen, Bordbuch

## Spezifikation

### Flugzeuge

- **Übersicht:** je Flugzeug Zustand, Flugstunden, nächste Fälligkeit, Warnungen und direkter Weg zu Rechner und Bordbuch.
- **Eine Fälligkeitsliste** je Flugzeug fasst Wartung, Komponenten und Dokumente zusammen, das Dringendste zuerst.
- **Wartung** nach Flugstunden, Datum oder beidem. Erledigt buchen schreibt die Historie und setzt die nächste Fälligkeit.
- **Komponenten** (Motor, Propeller …) laufen nach Stunden seit Einbau oder Überholung gegen das TBO und optional gegen ein Kalenderlimit; ausbauen, überholen, verschrotten; ausgebaute bleiben dokumentiert.
- **Dokumente** (z. B. Versicherung, ARC) mit Datei, Dokumentart, Ablaufdatum und (je Verein schaltbar) früheren Versionen; für alle Mitglieder einsehbar. Je Dokument einstellbar, ob es nach Ablauf das Flugzeug sperrt.
- **Gesperrt** (abgelaufenes Sperr-Dokument, in Wartung, von Hand): nicht reservierbar und für keinen Sprungtag wählbar; es erscheint ausgegraut mit Grund. Ausnahme nur mit Recht und Begründung (z. B. Überführungsflug).
- **Warnschwellen** je Verein einstellbar (Standard: Dokumente 45 und 5 Tage, Wartung und Komponenten 80, 90 und 95 %), ebenso die Funktionen, die dazu Mails bekommen.
- **Stundenzähler** (Hobbs, Tach) je Flugzeug zuschaltbar; dann werden sie bei jedem Flug erfasst und gegen die Flugzeit geprüft.
- **Masse und Schwerpunkt:** Leermasse, Leerschwerpunkt, MTOM, Tank, Verbrauch, Schwerpunktgrenzen (Punkte mit Diagramm), Beladestationen, Höchstzahl Springer, maximale Beladung. Ein **Rechner** steht allen Piloten offen; AFP und Rechner nutzen dieselben Daten.
- **Einheiten je Flugzeug** (kg/lb, m/in, L/US gal): gespeichert wird metrisch, angezeigt in der Einheit des Flugzeugs mit metrischem Wert daneben. Personengewichte immer in kg.
- **Preise** je Betriebsart: siehe [AFP und Betriebsarten](05-afp.md).

### Reservierungen

- Kalender als Zeitleiste mit einer Spur je Flugzeug; Reservierungen über mehrere Tage; Konflikte werden sofort angezeigt. Verschieben und Verlängern auch per Drag and Drop.
- **Kein Flug ohne Reservierung.** Für Sprungflüge zählt die Reservierung des Sprungtags. Bei nacherfassten Flügen ohne Reservierung legt das System sie rückwirkend an.
- **Sprungtage haben Vorrang:** Überschneidende Reservierungen kommen auf Standby, der Inhaber wird benachrichtigt und rückt automatisch nach, wenn der Sprungtag entfällt.
- Längste Dauer und Vorlaufzeit je Verein einstellbar.

### Bordbuch

- Ein Bordbuch je Flugzeug. Einträge entstehen **aus einem AFP** (Regel bei Absetzflügen) oder werden **von Hand nacherfasst** (Regel im Charterbetrieb, am Boden oder im Büro).
- Ein Eintrag enthält Pilot, Betriebsart, Start- und Zielort, Zeiten (Off-block, Take-off, Landing, On-block), Landungen und optional Kraftstoff, Öl, Zählerstände, Bemerkungen und Mängel.
- Geprüft wird die lückenlose Folge: keine Überschneidung, Startort gleich letzter Zielort, Zählerstände fortlaufend. Abweichungen warnen.
- **Eigene Einträge** sind änderbar, bis sie geprüft sind. Nach der Verrechnung ist ein Eintrag gesperrt; Korrektur nur über Storno der Verrechnung.
- **Schulung** (zuschaltbar): Eintrag mit Flugschüler und Fluglehrer, Ausbildungsnachweis je Schüler.
- Verrechnung der Flüge: siehe [Finanzen](08-finanzen.md).
- Bestehende Bordbuchdaten werden beim Umstieg einmalig importiert.

### Treibstoff, Öl und Belege

- Der **Tankinhalt ändert sich nur durch Flüge**: Verbrauch, Betankung, Abtanken (mit Kommentar) oder, als Ausnahme mit Grund, eine Korrektur nach Peilstab oder Anzeige.
- Im AFP wird **vor** dem Flug getankt; im Bordbuch lässt sich auch eine Betankung nach dem Flug eintragen.
- Für eine Betankung genügt am Flugzeug die Menge. Beleg, Preis und Zahler können nachgereicht werden; bis dahin zeigt der Eintrag „Beleg fehlt“, und der Pilot wird erinnert.
- **Beleg** als Foto, Scan oder Datei. Ein Sprachmodell liest Lieferant, Datum, Nummer, Menge, Literpreis und Summe vor; die Person bestätigt. Weicht die Menge vom Eintrag ab, muss sie klären, welche stimmt.
- **Wer gezahlt hat** ist wählbar, Standard ist der Pilot: **privat** (wird zur Auslage, siehe [Finanzen](08-finanzen.md)) oder **Verein** (Lieferschein, Rechnung folgt). Auch ein anderes Mitglied ist wählbar.
- **Gibt es keinen Beleg, ist ein Eigenbeleg nötig**, sobald etwas bezahlt wurde. Nur vereinseigener Treibstoff braucht keinen.
- Dichte als optionales Feld beim Betanken. Aus den Belegen entsteht der durchschnittliche Literpreis je Flugzeug und Zeitraum.
- Öl wird nur als Menge erfasst.

## Stand Mock-up

- Drag and Drop, Echtzeit, Warnschwellen, Stundenzähler, Dichte, Schulung, Ausnahmen von einer Sperre und die Prüfung der lückenlosen Folge fehlen.
- Zahler ist nicht vorbelegt; „gekauft, Beleg fehlt“ geht noch ohne Eigenbeleg.
- Entfällt ein Sprungtag, rücken Reservierungen auf Standby nicht automatisch nach.
- Verrechnete Flüge sind noch änderbar.
