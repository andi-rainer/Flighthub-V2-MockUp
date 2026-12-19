# 08 · Finanzen

**Das einzige Finanzprogramm des Vereins.** Es erfüllt die Grundanforderungen an ein ERP: Ein- und Ausgangsrechnungen, offene Posten, Zahlungsverkehr, Mahnwesen, Kostenrechnung, Abschluss und Export. Bedient wird es von einem ehrenamtlichen Kassier ohne Buchhaltungskenntnisse.

## Spezifikation

### Grundsätze

- **Doppelte Buchführung im Hintergrund, einfache Vorgänge im Vordergrund.** Der Kassier sieht Zahlung, Rechnung, Auslage; das System bildet Soll und Haben. Der Kontenplan kommt vorbefüllt aus dem Länderprofil und hängt an den Kostenarten.
- **Jeder Geschäftsfall hat eine fortlaufende Buchungsnummer,** Datum, Betrag, Beleg, Person und Zeitpunkt der Erfassung.
- **Offener Monat:** Zuordnung, Text und Belege sind änderbar, jede Änderung steht im Verlauf. **Freigegebener Monat:** Korrektur nur durch Storno und neue Buchung.
- **Keine Buchung ohne Beleg:** Die Belege einer Buchung decken ihren Betrag genau. Kommt ein Beleg später, bleibt die Buchung offen und der Monat lässt sich nicht freigeben.
- **Vorschläge kommen vom System, gebucht wird durch einen Menschen.** Ausnahme: Buchungen, die aus einem bereits bestätigten Vorgang folgen (Verkauf, Check-out, Stripe).

### Konten

| Kontoart | Beispiele | Bedeutung |
|---|---|---|
| **Geldkonten** | Bank, Kassa, Sparbuch, Stripe, Kartenterminal | Geld des Vereins |
| **Betriebskonten** | eines je Mitglied | Guthaben ist Schuld des Vereins, Minus ist Forderung |
| **Kunden und Lieferanten** | Charterkunden, Vereine, Werkstätten | offene Posten |
| **Verbindlichkeiten aus Verkauf** | Gutscheine, Tickets, Sprungkarten | noch zu erbringende Leistung (siehe [Tickets](07-tickets-shop.md)) |

- Die Kassa ist ein Konto wie jedes andere; mehrere Kassen sind möglich. Konten werden archiviert, nicht gelöscht, und nur mit Stand 0.
- **Umbuchung** zwischen eigenen Geldkonten braucht keinen Beleg. Beide Seiten gehören zusammen, auch wenn die Bankzeile später kommt.
- **Stripe und Kartenterminal** sind Zwischenkonten: Jede Kundenzahlung bucht den vollen Betrag. Die Auszahlung auf die Bank wird mit dem Auszahlungsbericht abgeglichen; die Gebühr ist Aufwand.

### Bank

- **Kontoumsätze kommen automatisch** über eine Bankschnittstelle (Anbieter für Kontoinformationen), mindestens täglich und auf Wunsch sofort. Läuft die Freigabe der Bank ab, entsteht rechtzeitig eine Aufgabe zum Erneuern.
- Ersatzweg ist der Import einer Datei (CAMT.053, CSV). Doppelte Umsätze werden erkannt.
- **Arbeitsliste „zu bearbeiten“:** jede Bankzeile, der etwas fehlt (Zuordnung, Beleg, zweite Unterschrift), mit dem nächsten Schritt.
- **Zuordnen** zu: offener Rechnung, Betriebskonto, Beitrag, Ticket oder Gutschein, eigenem Konto, Kostenstelle. Ein Betrag lässt sich **aufteilen**; die Summe muss stimmen.
- **Vorschläge** aus Betrag, Referenz, IBAN, Name, offenen Posten, gespeicherten Regeln und früheren Zuordnungen, jeweils mit Begründung; einzeln oder gesammelt bestätigen. Ein Sprachmodell darf vorschlagen, nie buchen.
- Regeln („Text oder IBAN enthält …“) gelten je Konto oder für alle und entstehen auch direkt aus einer Buchung.

### Belege

- **Beleg erfassen** durch Datei, Foto, Scan mit dem Handy oder Mail an die Belegadresse des Vereins. Ein Sprachmodell liest Lieferant, Nummer, Datum, Fälligkeit, Betrag, Steuer und IBAN vor; die Person bestätigt. E-Rechnungen (XRechnung, ZUGFeRD) werden ohne Lesen übernommen. Mögliche Doppelte werden gemeldet.
- **Verknüpfen in beide Richtungen:** eine Buchung mit mehreren Rechnungen (Sammellastschrift), eine Rechnung mit mehreren Zahlungen (Teilzahlung). Gutschriften zählen negativ.
- **Differenzposten** für begründete Abweichungen: Skonto, Bankspesen, Rundung (bis 1 €, einstellbar).
- **Was als Beleg gilt:** Ausgang: Rechnung des Lieferanten, bei Auszahlungen an Mitglieder der Auszahlungsbeleg. Eingang: eigene Rechnung, Vorschreibung oder Einzahlungsbestätigung. Bankzinsen, Bankspesen und Spenden: der Kontoauszug. Umbuchung: die Gegenbuchung.
- **Eigenbeleg**, wenn kein Beleg zu bekommen ist: Grund, Empfänger, Zweck, Betrag, Unterschrift des Erfassers und Gegenzeichnung durch eine zweite berechtigte Person. Er bleibt für die Rechnungsprüfer als eigene Gruppe sichtbar.
- Belege sind durchsuchbar und werden über die gesetzliche Frist aufbewahrt (Standard 7 Jahre AT, 10 Jahre DE, einstellbar).

### Eingangsrechnungen

- Status: erfasst → zur Zahlung → bezahlt; daneben teilweise bezahlt, überfällig, strittig, Gutschrift. Erfassbar vor der Zahlung, mit Kostenstelle und Fälligkeit.
- **Lieferanten** mit IBAN, üblicher Kostenstelle und Kostenart. **Wiederkehrende Rechnungen** je Vertrag (z. B. Versicherung je Flugzeug) mit Intervall; fehlt eine, entsteht ein Hinweis.
- **Sammelrechnungen** von Flugplätzen (Lande- und Anfluggebühren) und Treibstofflieferanten werden gegen die Bordbuch-Einträge geprüft. Abweichungen werden je Zeile gezeigt; die Kosten gehen auf Flugzeug und Betriebsart der Flüge.

### Ausgangsrechnungen

- Rechnungen an Kunden, Gäste und Mitglieder: aus einem Vorgang (Ticket, Beitrag, Monatsabrechnung) oder frei mit Positionen. Kunden sind Mitglieder oder eigene Stammdaten (andere Vereine, Firmen, Charterkunden).
- **Lückenlose Nummernkreise**; Entwurf → ausgestellt → bezahlt. Ausgestellte Rechnungen sind unveränderlich; Korrektur durch Storno oder Gutschrift mit eigener Nummer.
- PDF im Vereinsdesign, optional als E-Rechnung; Versand per Mail mit Protokoll; QR-Code für die Überweisung.

### Betriebskonten der Mitglieder

- **Einzahlen** bar (Kassier bucht bei Übergabe) oder per Überweisung mit der Referenz des Kontos, die den Eingang eindeutig zuordnet; optional online. Mitglieder melden Einzahlungen nicht selbst.
- Eine Einzahlung ist **Guthaben, kein Ertrag**. Vorauszahlen ist der Normalfall. Eine Obergrenze ist optional (Standard aus).
- **Belastet** wird durch verrechnete Flüge, Sprünge, Zusatzkosten und Gebühren. Jede Belastung bucht **im selben Schritt den Ertrag** auf Kostenstelle und Kostenart und verlinkt ihren Ursprung.
- **Guthaben auszahlen** bar (sofort) oder als Zahlungsauftrag (gebucht, wenn die Bankzeile da ist). Jede Auszahlung hat einen Beleg.
- **Grenzen:** Warnung unter einem einstellbaren Stand. Wer tiefer im Minus ist, als der Verein erlaubt, wird bei Reservierung und Check-in angezeigt; gesperrt wird niemand.
- Belege des Betriebskontos (Quittung, Einzahlung, Auszahlung, Abrechnung) nennen den Kassier nicht und brauchen keine Unterschrift.
- **Mein Konto** zeigt dem Mitglied nur das eigene Konto: Stand, Bewegungen mit Ursprung, Rechnungen, offene Beiträge, Auslagen, IBAN und Referenz.

### Auslagen

- Mitglieder reichen Auslagen selbst ein: Beleg, Zweck, bei Treibstoff das Flugzeug. Privat bezahlter Treibstoff aus Bordbuch und AFP kommt automatisch dazu.
- Der Kassier prüft, korrigiert bei Bedarf, fragt zurück oder lehnt mit Grund ab. Mit der Freigabe wird auf Kostenstelle und Kostenart gebucht, als hätte der Verein selbst bezahlt.
- **Erstattung nach Wahl:** Gutschrift aufs Betriebskonto (Standard), bar oder Überweisung. Ohne Betriebskonto nur bar oder Überweisung.
- Das Mitglied sieht den Stand und wird über Entscheidung und Rückfrage benachrichtigt. Falsche Auslagen werden storniert.

### Flüge und Sprünge verrechnen

- **Flüge** werden im Bordbuch je Flugzeug geprüft und gesammelt verrechnet: Flugzeit × Preis der [Betriebsart](05-afp.md) am Flugtag, Aufteilung änderbar. Vor dem Buchen zeigt eine Liste je Betriebskonto alten und neuen Stand. Nichts wird automatisch gebucht; danach ist der Flug gesperrt.
- **Anteil des Piloten:** Belastung des Betriebskontos, Ertrag auf der Kostenstelle des **Flugzeugs**.
- **Anteil des Vereins** (z. B. Sprungbetrieb): **interne Umlage** ohne Geld. Kosten auf der zahlenden Kostenstelle, gleicher Betrag als Ertrag des Flugzeugs. So trägt jede Sparte ihre Flüge, und das Vereinsergebnis bleibt gleich.
- **Sprünge** bucht das [Manifest](06-manifest.md) auf die Sparte Sportspringen, **Tandems** werden mit dem Flug Ertrag der Sparte Tandem.

### Offene Posten und Mahnwesen

- **Eine Liste für beide Richtungen:** Forderungen (Mitglieder, Kunden, Gäste) und Verbindlichkeiten (Lieferanten, Auszahlungen), mit Fälligkeit, Alter und Teilzahlungen.
- Zahlungsziel Standard 14 Tage. Ein Betriebskonto im Minus wird mit der Monatsabrechnung fällig.
- **Mahnlauf:** Das System schlägt vor, der Kassier gibt frei. **Vollständig konfigurierbar:** ein/aus, Anzahl der Stufen, Fristen, Texte, Spesen, Mindestbetrag, für welche Forderungen (Betriebskonten, Beiträge, Rechnungen). Vorbefüllt:

| Stufe | Frist | Inhalt |
|---|---|---|
| Zahlungserinnerung | 7 Tage nach Fälligkeit | freundlich, ohne Kosten |
| 1. Mahnung | 14 Tage später | neue Frist |
| Letzte Mahnung | 14 Tage später | letzte Frist, danach entscheidet der Vorstand |

- Spesen sind mit 0 € vorbefüllt. Einzelne Personen oder Posten lassen sich mit Grund aussetzen. Nach der letzten Stufe folgt eine Aufgabe für den Vorstand, kein Automatismus.

### Zahlungsverkehr

- **Überweisungen:** Fällige Rechnungen, Auszahlungen und Erstattungen werden gesammelt und als SEPA-Datei (pain.001) ausgegeben; freigegeben wird im Online-Banking. Der Posten gilt erst als bezahlt, wenn die Bankzeile da ist.
- **Lastschrift** (Modul, **nicht in der ersten Version**; das Datenmodell sieht sie vor): Mandat mit Referenz aus dem Aufnahmeantrag oder in Mein Konto, Vorabinformation mit der Rechnung, Einzugsdatei (pain.008) für Beiträge und Betriebskonten im Minus. Rücklastschriften öffnen den Posten wieder und buchen die Spesen.

### Kassa

- Das **Kassabuch** entsteht laufend aus Bareinzahlungen, Verkäufen, Abrechnungen, Auslagen und Umbuchungen, mit fortlaufender Nummer und Stand. Der Stand kann nie negativ werden.
- **Zählen** jederzeit, spätestens vor jeder Monatsfreigabe: nach Scheinen und Münzen oder als Summe. Eine Differenz wird mit Grund sofort auf „Kassendifferenz“ gebucht; das Zählprotokoll ist der Beleg.
- Buchungen eines nicht festgeschriebenen Sprungtags sind als vorläufig markiert.

### Kostenstellen, Kostenarten, Steuerbereich

- **Kostenstelle** sagt wofür: Flugzeuge (automatisch), Sparten (z. B. Tandem, Sportspringen, Charter), Allgemein. **Kostenart** sagt was: z. B. Treibstoff, Wartung, Versicherung; bei Kosten **variabel** (je Flugstunde) oder **fix** (pro Jahr).
- **Steuerbereich** je Kostenstelle, vorbefüllt und änderbar: in Österreich Vereinsbereich, unentbehrlicher, entbehrlicher oder begünstigungsschädlicher Betrieb; in Deutschland ideeller Bereich, Vermögensverwaltung, Zweckbetrieb, wirtschaftlicher Geschäftsbetrieb. **Tandem ist als Hilfsbetrieb geführt** (in Deutschland Zweckbetrieb), nicht als wirtschaftlicher Betrieb: Die Gäste sind Mitglieder, und die Einnahmen finanzieren den Sport. Umsatz und Ergebnis je Bereich stehen den gesetzlichen Grenzen gegenüber (Warnung siehe Steuern).
- Kostenstellen werden archiviert, nicht gelöscht. Zusammenführen wirkt nur auf offene Monate; freigegebene bleiben, wie sie sind.

### Auswertung

- **Ergebnis** für jeden Zeitraum (Monat, Quartal, Jahr, frei) und jede Auswahl von Kostenstellen und Kostenarten, mit Vorjahr und Budget. Jede Zahl führt zu ihren Buchungen und Belegen.
- **Zwei Sichten:**
  - *Geldfluss* (Einnahmen und Ausgaben): für die gesetzliche Einnahmen-Ausgaben-Rechnung.
  - *Ergebnis* (Erträge und Kosten im Zeitraum, in dem sie entstehen): für die Steuerung; offene Rechnungen und Verbindlichkeiten sind enthalten.
- **Flugzeuge:** Flugstunden, Erträge, variable Kosten je Stunde, Fixkosten, Durchschnittspreis Treibstoff.
- **Preis gegen Kosten:** Den Charter-Satz legt der Verein fest, je Flugzeug und [Betriebsart](05-afp.md). Die Auswertung stellt ihm die tatsächlichen Kosten pro Stunde gegenüber; sie ändert keinen Preis.
- **Tatsächliche Kosten pro Stunde:** variable Kosten je Stunde (letzte 12 Monate) + Fixkosten des Jahres ÷ geplante Flugstunden. Vorgabe für die geplanten Stunden ist der Durchschnitt der letzten drei Jahre, änderbar. Ein Preis, der sie nicht deckt, wird markiert.
- **Gemeinsame Kosten** (Hangar, Verwaltung) werden auf Wunsch in der Auswertung verteilt: nach Flugstunden oder festem Prozentsatz. Gebucht wird das nicht.
- **Vermögensübersicht:** Geldkonten, Forderungen, Verbindlichkeiten, Guthaben der Mitglieder, Gutscheine. Dazu **frei verfügbar** (siehe [Tickets](07-tickets-shop.md)).

### Monatsabschluss

Ein geführter Ablauf; jeder offene Punkt verlinkt die Stelle, wo er erledigt wird:

1. Sprungtage festgeschrieben, Flüge verrechnet, Auslagen entschieden.
2. Alle Buchungen zugeordnet und belegt.
3. Geldkonten abgeglichen (Bankstand gleich Buchstand), Kassa gezählt.
4. **Freigeben:** Der Monat ist gesperrt.
5. **Versand:** je Betriebskonto mit Bewegung oder Saldo eine Monatsabrechnung (Anfangsstand, Leistungen, Zahlungen, Endstand) per Mail, bei Minus mit Zahlungsaufforderung und Fälligkeit. Danach Vorschlag für den Mahnlauf.

- Monate werden in Reihenfolge freigegeben. Wieder öffnen kann sie, wer freigeben darf, mit Grund; versendete Abrechnungen bleiben, Korrekturen erscheinen in der nächsten. Für Buchungen mit Datum in einem gesperrten Monat gilt der erste offene.
- Ein Mitglied kann jederzeit eine Zwischenabrechnung anfordern.

### Jahresabschluss und Prüfung

- **Einnahmen-Ausgaben-Rechnung mit Vermögensübersicht** je Rechnungsjahr, mit Frist und Aufgabe. Rechnungsjahr einstellbar.
- **Rechnungsprüfer** haben lesenden Zugriff auf alles und eine eigene Ansicht: Eigenbelege, Differenzposten, Kassendifferenzen, Stornos, wieder geöffnete Monate, Preiskorrekturen, Stichproben. Jeder der beiden Prüfer hält sein Ergebnis fest; danach ist das Jahr gesperrt.
- **Export für die Steuerberatung:** Buchungen mit Nummern, Konten, Steuerbereich und Belegen (ZIP) im Format BMD oder DATEV, dazu CSV. Nicht freigegebene Monate sind als vorläufig markiert.
- **Umstieg:** Anfangsstände aller Konten, offene Posten und offene Gutscheine werden zu einem Stichtag übernommen.

### Steuern

- **Grundannahme:** gemeinnütziger Verein ohne Umsatzsteuer; Rechnungen tragen den passenden Hinweis aus dem Länderprofil.
- **Umsatzsteuer** (Modul): Steuersatz je Kostenart und Katalogart, Netto, Steuer, Brutto, Vorsteuer, Auswertung je Meldezeitraum. Ein Gutschein ist Einzweckgutschein (Steuer beim Verkauf), solange Leistung und Steuersatz feststehen.
- **Keine Registrierkasse:** FlightHub ist keine zertifizierte Kasse.
- **Grenzen überwachen:** Umsatz und Barumsatz (in Österreich einschließlich Karte) je Steuerbereich laufen gegen die gesetzlichen Grenzen. Warnung an Kassier und Obmann, **bevor** eine Grenze erreicht ist (Standard 70 und 90 %, auch als Hochrechnung auf das Jahr), mit der Aufgabe, die Steuerberatung einzubeziehen.

### Kredite

Laufende Kredite des Vereins (Bank oder andere Geldgeber) sind einfach abgebildet: Geldgeber, Betrag, Laufzeit, Zinssatz, Rate, Vertrag als Datei. Der Reststand steht als Schuld in der Vermögensübersicht, jede Rate wird in Tilgung und Zinsen geteilt. Guthaben auf Betriebskonten sind keine Kredite.

## Stand Mock-up

| Bereich | Gezeigt | Fehlt |
|---|---|---|
| Buchungen | Geldkonten, Zuordnen, Aufteilen, Regeln, Vorschläge, Umbuchung | Buchungsnummer, Stripe- und Kartenkonto, Storno als einzige Korrektur nach Freigabe |
| Belege | Erfassen, mehrere Rechnungen je Buchung, Differenzposten, Eigenbeleg mit zwei Unterschriften | Teilzahlung, E-Rechnung |
| Eingangsrechnungen | Liste, Lieferanten, wiederkehrend, Auswertung | teilweise bezahlt, strittig, Prüfung gegen das Bordbuch |
| Ausgangsrechnungen | Beleg an eine Zahlung hängen | schreiben, Nummernkreis, Kunden, Storno |
| Betriebskonten | Einzahlen, Auszahlen, Monatsrechnung, Auszug | Ertrag je Belastung, Referenz je Konto |
| Auslagen | Einreichen, Prüfen, Gutschreiben | Rückfrage, Erstattung ohne Betriebskonto, Storno |
| Verrechnung | Flüge, Sprünge, Umlage | Sperre nach Verrechnung; „Alle Flugzeuge“ entfällt |
| Offene Posten, Mahnwesen | Erinnerung von Hand | alles Weitere |
| Zahlungsverkehr | Zahlungsauftrag je Auszahlung | SEPA-Dateien, Lastschrift |
| Auswertung | Ergebnis je Jahr, Satz je Stunde, Budget | freie Zeiträume, zwei Sichten, Steuerbereich, Warnung vor Grenzen, Verteilung, Kredite, frei verfügbar |
| Abschluss | Checkliste, Freigabe, Kassa zählen, Jahresabschluss, Prüfer, Export | Versand gekoppelt, Reihenfolge, BMD/DATEV |
