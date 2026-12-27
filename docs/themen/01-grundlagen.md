# 01 · Grundlagen

Rahmen des Produkts und Regeln, die überall gelten.

## Spezifikation

### Rahmen

- **Eine Plattform für alles:** Mitglieder, Flugbetrieb, Sprungbetrieb, Finanzen. Ein zweites Programm für Buchhaltung oder Mitgliederverwaltung ist nicht nötig.
- **Einfach halten.** Benutzer sind Ehrenamtliche, die das Programm selten verwenden, aber verwenden müssen. Jeder Ablauf muss ohne Einschulung verständlich sein.
- Ein Verein betreibt Charter, Sprungbetrieb oder beides gemischt, mit beliebig vielen Flugzeugen; ein Flugzeug kann auf einen Betrieb beschränkt sein.
- **Eine Installation pro Verein**, selbst gehostet, weniger als zehn Vereine, kein Mandantensystem. Währung EUR. Rechtlicher Rahmen: gemeinnützige Vereine in Österreich und Deutschland (Länderprofil, siehe [Vereinseinstellungen](09-vereinseinstellungen.md)).
- **Eine Anwendung für alle Geräte** (PC, Tablet, Handy), keine zweite App. Manifest, Check-in, Bordbuch, AFP und Mein Konto sind zuerst für Tablet und Handy gebaut, alles andere zuerst für den PC. Sie lässt sich vom Browser aus als App auf den Startbildschirm legen.
- **Vollständig internationalisiert** (Deutsch, Englisch): keine festen Texte im Code; Oberfläche, Mails und PDFs in der Sprache des Benutzers oder Empfängers. Frei benannte Vereinsdaten (z. B. Mitgliedschaften) bleiben einsprachig; Formulare und Shop-Texte pflegt der Verein in beiden Sprachen.
- **Echtzeit:** Änderungen anderer erscheinen ohne Neuladen, zwingend bei Manifest, AFP und Kalender.
- Wenig technische Schulden, gute Performance auch bei langen Listen, automatische Tests für jeden Schlüsselablauf.

### Bedienung

- **Ein klarer Weg zum Ziel.** Ausnahmen sind diskret, verlangen Grund und Bestätigung und werden protokolliert.
- **Bestätigung** vor jeder Aktion, die Geld bucht, etwas versendet oder sich nicht einfach zurücknehmen lässt. Sie nennt, was passiert: Betrag, Konto, Empfänger. Alles andere wirkt sofort.
- **Keine Info-Texte**, die nur Regeln wiederholen. Ist etwas nicht möglich, steht der Grund direkt dort.
- **Listen:** schlank, suchbar, filterbar, seitenweise oder nachladend. Klick auf die Zeile öffnet das Detail. Höchstens eine sichtbare Aktion je Zeile (der nächste Schritt), weitere in der Detailansicht oder einem Aktionsmenü.
- **Rückweg:** Jede Detailseite führt in dieselbe Ansicht zurück (Filter, Reiter, Position). Ansichten haben eine eigene Adresse und sind verlinkbar.
- **Einstellungen** als schlanke Zeilen: Name links, Wert rechts, Speichern direkt am Feld.
- **PDFs** lassen sich überall ansehen, herunterladen und drucken.
- **Protokoll:** Fachliche Änderungen stehen mit Person, Zeitpunkt, altem und neuem Wert im Verlauf des Datensatzes.

### Personen-Auswahl

Ein Baustein für jede Stelle, an der ein Mitglied gewählt wird. Die aufrufende Stelle legt fest:

| Vorgabe | Beispiel |
|---|---|
| Wer wählbar ist (Recht, Funktion, Mitgliedschaft, hat Betriebskonto) | Pilot eines Absetzflugs: nur Personen mit dem Recht „Absetzpilot“ |
| Zusatzangabe je Person | Dienste: Anzahl und Stunden; Überweisung zuordnen: Kontostand |
| Reihenfolge | Dienste: wer am wenigsten hatte zuerst; sonst zuletzt gewählte, dann alphabetisch |
| Einzel- oder Mehrfachauswahl | Pilot: eine Person; Springer: mehrere |

- Suche ab dem ersten Zeichen nach Vor- und Nachname in beliebiger Reihenfolge und nach Funktion, ohne Rücksicht auf Groß-/Kleinschreibung und Umlaute.
- Wer nicht wählbar ist, erscheint nur, wenn der Grund hilft (z. B. „Medical abgelaufen“), dann grau mit Grund. Ablaufende Pflichtdokumente zeigen eine Warnung.
- Mit Tastatur und Touch bedienbar; am Handy bildschirmfüllend.
- Gesperrte und ausgetretene Mitglieder sind nie wählbar. Ausnahme: Beim Ausgleich eines bestehenden Betriebskontos (Zahlung zuordnen, Guthaben auszahlen) sind auch ausgetretene wählbar.

### Übersicht (Dashboard)

Die Startseite setzt sich aus Bausteinen zusammen, die an Rechten hängen. Reihenfolge: **was jetzt zu tun ist**, dann **was als Nächstes ansteht**, dann **Zahlen**. Höchstens sechs Bausteine sind sofort sichtbar, der Rest ist eingeklappt. Wer mehrere Funktionen hat, sieht die Bausteine zusammengeführt, ohne Doppelungen. Jeder Baustein führt an die Stelle, wo die Sache erledigt wird; Aufgaben ohne offene Punkte erscheinen nicht.

| Rolle | Zu tun | Als Nächstes | Zahlen |
|---|---|---|---|
| Mitglied | eigene Dokumente laufen ab, offene Rechnung | eigene Reservierungen, Dienste, Sprungtage; Springer am laufenden Sprungtag: eigener Check-in | Stand des Betriebskontos |
| Pilot | AFP starten, Tankbelege fehlen | nächster Flug | eigene Flugstunden (Monat, Jahr) |
| Manifest-Koordinator | Tag starten, Pflichtdienst fehlt, Tag abschließen | laufender oder nächster Sprungtag mit Flügen, Springern, Tandems und eigenem Check-in | |
| Chefpilot | Wartung und Dokumente fällig, Flüge prüfen | geplante Wartung | Auslastung je Flugzeug |
| Schriftführer | Anträge entscheiden, gemeldete Dokumente prüfen | Austritte, ablaufende Dokumente | Mitglieder, Zu- und Abgänge |
| Kassier | Buchungen zuordnen, Auslagen prüfen, Tage prüfen, Flüge verrechnen, Monat abschließen | fällige Rechnungen und Forderungen | Kontostände, frei verfügbar (siehe [Finanzen](08-finanzen.md)) |
| Obmann | Tage prüfen, Anträge entscheiden | Sprungtage, Fälligkeiten | Ergebnis des Jahres mit Vorjahr, frei verfügbar, Mitglieder |

### Benachrichtigungen

- Ein Katalog aller Mails in den Vereinseinstellungen, nach Themen gruppiert (Konto, Mitgliedschaft, Reservierung und Flug, Flugzeug, Sprungtag, Verkauf). Je Mail: ein/aus, Text in beiden Sprachen mit Vorschau, Empfänger (bei internen Mails eine Funktion), Zeitpunkt, wo sinnvoll.
- Pflichtmails (z. B. Kaufbestätigung, unterschriebener Vertrag) sind nicht abschaltbar. Es gibt keinen Hauptschalter für alle Mails.
- Mails eines ausgeschalteten Moduls sind ausgeblendet. Jede gesendete Mail steht mit Zustellstatus im Protokoll und beim betroffenen Datensatz.

## Stand Mock-up

- Oberfläche nur auf Deutsch; die Texte der Mails, Formulare und öffentlichen Seiten gibt es in beiden Sprachen.
- Keine Echtzeit, keine Installation auf dem Startbildschirm. Handy und Tablet sind nur im Browser nachgestellt geprüft, nicht auf Geräten.
- Mails werden nicht gesendet. Das Protokoll mit Zustellstatus zeigt feste Beispiele; beim betroffenen Datensatz steht die Mail nur zum Teil.
