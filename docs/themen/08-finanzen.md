# 08 · Finanzen

**Finanzen ist das einzige, eigenständige Finanztool des Vereins** (kein zweites Buchhaltungsprogramm) und muss grundlegende ERP-Anforderungen erfüllen. Im Vordergrund: Bankbuchungen und Belege; die Betriebskonten der Mitglieder treten stark hervor.

## Pflichtanforderungen auf einen Blick

| Anforderung | Stand im Mock-up |
|---|---|
| Rechnung **Einkauf** anlegen mit Datei oder Scan | ✔ „Beleg erstellen“ mit Datei, Foto oder Handy-Scan, Daten gelesen |
| Rechnung **Verkauf** anlegen | teilweise: nur „Ausgangsbeleg erfassen“ an einer eingegangenen Zahlung; Ausgangsrechnungen schreiben fehlt |
| Rechnung und Buchung verknüpfen | ✔ in beide Richtungen |
| Eine Buchung mit zwei oder mehr Rechnungen | ✔ exakte Deckung, Sammellastschrift, Differenzposten |
| Bar-Auslagen, Gutschrift aufs Betriebskonto, Auszahlung bar oder per Überweisung | ✔ Auslagen mit Prüfung; Auszahlung bar sofort, per Überweisung als Zahlungsauftrag `[Entwurf]` |
| Kostenstelle als Auswertung über einen Zeitraum | ✔ Ergebnis je Jahr; ✔ `[Entwurf]` beliebiger Zeitraum über die Buchungsliste mit Kostenstellen-Filter; Ergebnis je Zeitraum fehlt |
| Verrechnung von Flugkosten (Piloten) und Sprüngen | ✔ Flüge im Bordbuch, Sprünge am Manifest; Erträge daraus fehlen im Ergebnis |
| Monatsabschluss der Betriebskonten, Mail mit Kontostand | teilweise: Monatsrechnung und Kontoauszug gezeigt, nicht an die Monatsfreigabe gekoppelt |
| Mahnung bei Nicht-Einzahlung | teilweise: Zahlungserinnerung von Hand ab einer Grenze; Mahnstufen fehlen |
| SEPA-Lastschrift | nicht gebaut, offen |

## Im Mock-up

**Geldkonten und Buchungen**
- **Finanzen > Buchungen** zeigt alle Buchungen aller Geldkonten. Darüber eine **Konten-Leiste:** „Alle Konten“ (Summe), je Konto Name, Art, Stand und „n zu bearbeiten“; Klick filtert auf das Konto. Konten anlegen, umbenennen, archivieren (nur bei Stand 0). Die Kassa ist ein Konto wie jedes andere. **Betriebskonten der Mitglieder sind davon getrennt** (keine Vereinsgelder).
- **Umbuchung** zwischen eigenen Konten: zwei Buchungen, sofort gebucht, **kein Beleg nötig**. `[Entwurf]` Eine Bankzeile, die eine Umbuchung ist (Bankomat in die Kassa, Sparbuch), wird über Zuordnen > „Eigenes Konto“ mit der Gegenbuchung verknüpft (gleicher Betrag, ±7 Tage) oder legt sie an.
- **Eine Buchung ist ein Fakt** und braucht keine Bestätigung; sie lässt sich korrigieren, solange ihr Monat nicht freigegeben ist. Sie braucht ihre **Verbindungen**: eine **Zuordnung** (Kostenstelle, Betriebskonto, Gutschein/Ticket, Umbuchung …) und **Belege, die den Betrag decken**.
- **Zeile:** Datum, Text mit Konto, Rechnung(en) als Chips, Kostenstelle · Kostenart, Betrag, Status. **Schmaler Rand links:** amber, solange etwas fehlt (der Status nennt es: „Fehlt: Zuordnung · Rechnung“, „Rechnung über € …“, „zweite Unterschrift“), grün mit „Fertig“, grau mit Schloss im freigegebenen Monat. Kein Knopf in der Zeile; Klick öffnet die Buchung, eine nicht zugeordnete direkt das Zuordnen.
- **„Zu bearbeiten“** ist die Standardansicht, solange etwas fehlt, sonst „Alle“. Filter: Konto, Kostenstelle, Kostenart, Datum, Betrag, Freitext (auch Lieferant und Rechnungsnummer), Belegstatus. Unten Anzahl und Summen. `[Entwurf]` Mit Kostenstellen- oder Kostenarten-Filter heißen die Summen Erträge, Kosten, Ergebnis und zählen nur den Anteil der Auswahl (60/40 geteilte Versicherung mit 60 %), samt Auslagen und Umlage aus Flügen; so ergibt „Was hat X im Zeitraum gekostet?“ dieselbe Zahl wie das Ergebnis.
- **Zuordnen** (Seitenleiste): ein Ziel für den ganzen Betrag oder **„Betrag aufteilen“** in Teile mit Betrag und eigenem Ziel (Betriebskonto, Kostenstellen mit Prozenten, Gutschein/Ticket); die Teile müssen die Zeile genau ausgleichen („Noch zu verteilen“ / „Alles verteilt“). Gutschein- oder Ticket-Teile übernehmen deren Betrag und markieren sie bezahlt. **„Nach Belegen aufteilen“** legt je Beleg einen Teil an. `[Entwurf]` Ohne Vorschlag ist nichts vorgewählt; hat die Rechnung schon eine Kostenstelle, wird sie übernommen.
- **Vorschläge** gesammelt übernehmen („n Vorschläge übernehmen“: Liste mit Kontrollkästchen und „Ändern“ je Zeile; zugeordnet werden nur angehakte). `[Entwurf]` **Regeln** („Bank-Text oder IBAN enthält X, Richtung“ → Kostenstelle, eigenes Konto oder Betriebskonto, optional Lieferant): schlagen nur vor, buchen nie selbst; Trefferzahl, Schalter, „Regel aus dieser Buchung erstellen“.
- **Gebuchtes ändern** solange der Monat offen ist: Kostenstelle, Kostenart, Buchungstext (der Bank-Text bleibt) und Rechnungen; jede Änderung mit Person und Tag im Verlauf (`billing.bank.manage`). Zahlungen auf Betriebskonten, Gutscheine und Tickets werden über Storno korrigiert.
- „Buchung erfassen“ von Hand (Kassa, Sparbuch, Zinsen). `[Entwurf]` Splitbutton mit Umbuchung und **Kontoauszug importieren** (Vorschau „neu / schon vorhanden“); Zeit des letzten Bankabgleichs mit „Jetzt abgleichen“.

**Belege und Rechnungen**
- **Belegprinzip: Die Belege einer Buchung decken ihren Betrag exakt**, keine Über- oder Unterdeckung. Eine Buchung kann mehrere Rechnungen begleichen; eine Gutschrift zählt negativ. Was als Beleg zählt:
  - *Ausgang:* Lieferantenrechnung(en) und Gutschriften; ohne Fremdbeleg ein **Eigenbeleg mit zwei Unterschriften**. Bei Auszahlung von einem Betriebskonto der Auszahlungsbeleg.
  - *Eingang:* der **eigene Ausgangsbeleg**, und der kommt mit der Zuordnung: der verkaufte Gutschein oder das Ticket, die Einzahlungsbestätigung eines Betriebskontos. Sonst ein hochgeladener Ausgangsbeleg (Ausgangsrechnung, Beitragsvorschreibung, Auszahlungsbericht des Shops).
  - *Bankzinsen, Bankspesen, Spenden:* „Kontoauszug genügt“, ohne Eigenbeleg.
  - *Umbuchung:* die Gegenbuchung.
  - **Differenzposten**, wenn Zahlung und Belege begründet abweichen: **Skonto**, **Bankspesen** (eigene Kostenstelle und Kostenart, Standard „Verein allgemein · Bankspesen“), **Rundung** (`[Entwurf]` bis 1 €). Je Posten Art, Begründung, Person und Tag.
- **Belege werden nur als Ganzes geändert:** „Belege zuordnen“ / „Belege ändern“ öffnet eine Mehrfachauswahl mit „Noch offen / Zu viel / Betrag gedeckt“; gespeichert wird nur bei exakter Summe (oder alle lösen, mit Bestätigung). Ein neuer Beleg wird in derselben Auswahl erfasst. Jede Änderung im Verlauf der Buchung.
- **Sammellastschrift:** 2.000 € für zwei Rechnungen zu je 1.000 € an einer Zeile; „Belege 1.000 € von 2.000 €“, solange es nicht passt.
- **Ein Beleg hat immer Datei und Daten** (Lieferant, Belegnummer, Datum, Betrag), unabhängig von der Datei durchsuchbar. Daher **„Beleg erstellen“**: Datei wählen, fotografieren oder per Handy scannen, Daten prüfen (das Sprachmodell liest sie vor). `[Entwurf]` Pflichtwahl „Wie wird bezahlt?“ (Abbuchung folgt, bar aus der Kassa, privat ausgelegt als Auslage); Warnung bei möglichem Duplikat.
- **Buchung ohne Beleg ist eine Ausnahme, nie still:** Grund wählen, danach folgt direkt der **Eigenbeleg** (EB-JJJJ-NNN: Grund, Empfänger, Zweck) mit der ersten Unterschrift. Die zweite gibt Kassier oder Obmann in der App (`billing.receipts.countersign`), nie der Erstunterzeichner. Nur „Beleg kommt später“ speichert eine Erinnerung; die Buchung bleibt offen. Durch Eigenbeleg gedeckte Buchungen bleiben für den Rechnungsprüfer als eigene Gruppe sichtbar.
- **Finanzen > Rechnungen** (eigene Ansicht, weil Rechnungen vor der Abbuchung kommen): Datum, Lieferant · Nr., Kostenstelle · Kostenart, Betrag, Buchung oder „Abbuchung offen“, Datei. Kostenstelle schon an der Rechnung vermerkbar. Filter, Schnellfilter, **Auswertung nach Kostenstelle und Jahr** (Klick führt zu den Rechnungen dahinter), **CSV-Export**. Von jeder Buchung zur Rechnung und zurück. Eigene Ausgangsbelege stehen bei ihrer Buchung, nicht in dieser Liste.
- `[Entwurf]` Rechnungsstatus (Bezahlt, Abbuchung offen, Überfällig, Gutschrift); Ansichten Lieferanten (IBAN, Rechnungs-Mail, übliche Kostenstelle, wiederkehrend mit „Rechnung fehlt“), **Belegeingang** (Vereinsadresse für Rechnungen per Mail, Upload, Handy-Scan; „Daten prüfen“ macht daraus eine Rechnung) und „Ohne Beleg“ mit CSV.

**Auslagen**
- Mitglieder reichen Bar-Auslagen **ganz leicht selbst ein** (Übersicht und Mein Konto, „Auslage einreichen“): was war es (Treibstoff oder anderes), Beleg scannen oder hochladen (wird gelesen), kurze Beschreibung, bei Treibstoff das Flugzeug. Privat vorgestreckter Treibstoff aus Bordbuch oder AFP wird ebenso zur Auslage.
- **Jede Auslage braucht die Prüfung des Kassiers.** Erst dann wird sie **auf Kostenstelle und Kostenart gebucht, als hätte der Verein selbst bezahlt**, und dem **Betriebskonto gutgeschrieben** (mit Link zum Beleg); vorher ändert sich der Kontostand nicht.
- Eigener Reiter **Finanzen > Auslagen:** „Zur Prüfung“, „Gebucht“, „Abgelehnt“. Prüfen: Zahlen korrigieren, Mitglied ändern („statt …“), Buchungstext ändern, Kostenstelle und Kostenart wählen (bei Treibstoff vorgeschlagen), **Gutschreiben** oder **Ablehnen mit Grund**. Die Rechnung steht unter Rechnungen wie jede andere.
- Das Mitglied sieht den Stand unter „Meine Auslagen“.
- Der Kassier erfasst eine Auslage auch direkt (Auslagen, Betriebskonto, an einer Rechnung „Privat bezahlt (Auslage)“); gebucht wird sofort.

**Betriebskonten der Mitglieder**
- Betriebskonto je Mitgliedschaftsart wählbar (siehe [Mitglieder](03-mitglieder.md)). Mein Konto zeigt Mitgliedern nur den eigenen Stand; alle sieht nur, wer das Recht hat (z. B. Kassier).
- **Einzahlung:** Bargeld bucht der Kassier bei der Übergabe (Datum wählbar), eine Überweisung wird in Finanzen einem Betriebskonto zugewiesen. **Keine Einzahlungsmeldung durch Mitglieder**; Mein Konto zeigt IBAN und Verwendungszweck. In der Akte ist „Bar einzahlen“ dezent; eine Überweisung wird dort nur bei einer Vermutung (gleicher Name) zugewiesen.
- **Mehr einzahlen als das Minus ist der Normalfall** (Vorauszahlung). Eine Einzahlung ist keine Einnahme, sondern ein Guthaben des Mitglieds (Verbindlichkeit); Einnahme wird erst die Belastung. `[Entwurf]` Aufteilung „Ausgleich Minus“ und „Guthaben“ vor dem Buchen; Einzahlungsbestätigung (EZ-…) bzw. Quittung (QU-…); Obergrenze Guthaben (Standard 2.000 €, je Mitglied abweichend), darüber nur mit Grund.
- `[Entwurf]` **Guthaben auszahlen** (Grund, Bestätigung): **bar** bucht sofort die Kassa mit Auszahlungsbeleg (AB-…); **per Überweisung** entsteht nur ein **Zahlungsauftrag** (IBAN, Betrag, Verwendungszweck; im Konto gelb „Wartet auf die Abbuchung im Kontoauszug“, unter „Außerdem offen“ gezählt, Betrag reserviert). Die Abbuchung im Kontoauszug wird dem Auftrag vorgeschlagen und bucht dann das Betriebskonto samt Auszahlungsbeleg.
- **Jede Einnahme braucht eine Rechnung:** `[Entwurf]` **Monatsrechnung** MR-JJJJ-MM-NNNN je Betriebskonto (Leistungen, Zahlungen, Gutschriften, Stand; Entwurf, Zur Freigabe, Versendet); jede Belastung verlinkt sie. „Rechnung bis heute anfordern“ in Mein Konto erzeugt eine Zwischenrechnung (ZR-…). **Kontoauszug** als PDF; Mein Konto zeigt ihn erst nach Freigabe.
- Belege des Betriebskontos (Quittung, Einzahlungsbestätigung, Auszahlungsbeleg, Monatsrechnung) tragen weder Namen noch Unterschrift des Kassiers.
- `[Entwurf]` **Offene Posten** ab einer einstellbaren Grenze, **Zahlungserinnerung** mit Vorschau (Status „erinnert am“), Warnung an das Mitglied unter einer Grenze; jede Buchung im Konto verlinkt ihre Quelle; Storno einer Bar-Einzahlung bucht die Kassa gegen (Grund Pflicht). Filter: Saldo ungleich 0, im Minus, nur aktive, braucht Aufmerksamkeit.
- **Mitgliedsbeitrag:** „Zahlung erfassen“ bar (Kassa) oder per Bankzeile, gebucht als Ertrag.

**Flüge und Sprünge verrechnen**
- **Flüge verrechnen gehört ins Bordbuch** (Prüfung von Zeiten, Pilot, Aufteilung). Status „zu verrechnen“ und „verrechnet“; wer `billing.flights.charge` hat, wählt ein Flugzeug oder „Alle Flugzeuge“, hakt Flüge an und gibt sie in einer **Liste zur Prüfung** frei, oder verrechnet einen einzelnen Flug. Im Flug: Minuten × Preis der Betriebsart, **wer wie viel zahlt** (Betriebskonto oder Kostenstelle, Prozent, Summe 100), änderbar, erst nach dem Speichern verrechenbar. Je Betriebskonto „Stand → neuer Stand“. **Nichts wird automatisch gebucht**; Piloten sehen nur den Status.
- `[Entwurf]` **Umlage:** Kostenstellen-Teile werden ohne Geld gebucht: „Flugkosten (Umlage)“ als Kosten auf der gewählten Kostenstelle (z. B. Sportspringen), derselbe Betrag als „Flugleistung (Umlage)“ Ertrag auf dem Flugzeug. Die Sparte trägt ihre Flüge, das Flugzeug behält seine vollen Kosten, die Gesamtsumme ändert sich nicht. Die Umlage-Arten werden beim Zuordnen nicht angeboten.
- **Sprünge** werden am Manifest abgerechnet (Check-out und Tagesabschluss, siehe [Manifest](06-manifest.md)).

**Kostenstellen, Kostenarten, Ergebnis**
- **Kostenstellen** in Gruppen: Flugzeuge (aus den Flugzeugen, hier nicht änderbar), Sparten, Allgemein. **Kostenarten** getrennt nach Kosten und Erträgen; bei Kosten **„je Flugstunde“** (Treibstoff, Wartung) oder **„pro Jahr“** (Versicherung, Hangar). Jede Zeile zeigt, wie oft sie gebucht ist. **Archivieren / Wiederherstellen** statt Löschen. Neu anlegen verlangt die Wahl von Gruppe bzw. Art, ohne Vorauswahl.
- **Ergebnis** (ein Jahr aus den Buchungen): Erträge, Kosten, Ergebnis, Ø Treibstoffpreis. **Flugzeuge:** Flugstunden laut Bordbuch, Kosten, variable Kosten je Stunde, Fixkosten, **kostendeckender Satz je Stunde** gegen die Preise der Betriebsarten (Warnung, wenn der niedrigste nicht deckt). **Sparten und Allgemein:** je Kostenstelle Erträge, Kosten, Ergebnis, aufklappbar nach Kostenart. Nicht zugeordnete Buchungen werden mit Link gemeldet. Nichts ist fest verdrahtet.
- `[Entwurf]` Plan je Kostenstelle und Jahr (Budget) mit Balken, Vorjahr; Hinweis auf verrechnete Flüge ohne Kostenstelle; Kostenstellen zusammenführen.

**Zeiträume und Abschluss**
- **Monatsfreigabe:** Solange ein Monat offen ist, sind seine Buchungen änderbar. Die **finale Freigabe** (`billing.periods.release`, sensibel) sperrt Buchungen und Rechnungen. Voraussetzung: jede Buchung zugeordnet und mit Rechnung oder unterschriebenem Eigenbeleg gedeckt; „Kein Beleg“ allein genügt nicht. Aufheben mit demselben Recht, mit Person vermerkt. Neue Buchungen mit Datum in einem freigegebenen Monat landen im ersten offenen.
- `[Entwurf]` **Freigabe als Checkliste:** Monat zu Ende, alles zugeordnet, Rechnung oder Ausnahme, Auslagen entschieden, Flüge verrechnet, Kontenabgleich je Geldkonto (Soll gegen Ist). Jeder offene Punkt verlinkt die Liste. Eine Differenz wird gebucht, nie weggeklickt.
- `[Entwurf]` **Kassa zählen:** Soll gegen Ist nach Scheinen und Münzen; eine Differenz braucht einen Grund und wird eine markierte Buchung; das Zählprotokoll bleibt.
- `[Entwurf]` **Jahresabschluss** (Einnahmen-Ausgaben-Rechnung, Vermögensübersicht, Frist, Drucken, CSV); **Prüfung für den Rechnungsprüfer** (Funktion „Rechnungsprüfer“, `billing.periods.audit`: Ohne Beleg, Änderungen, Freigaben, „Als geprüft bestätigen“); **Export für den Steuerberater** (CSV oder DATEV-ähnlich, ZIP mit Rechnungen, nicht freigegebene Monate als „vorläufig“).

**Übersicht des Kassiers** `[Entwurf]`
- Aufgaben mit Zahl und Link an die richtige Stelle (Buchungen zuordnen, Auslagen prüfen, Rechnungen ohne Abbuchung, Mitglieder im Minus, Kassa zählen, Monat freigeben, Kontoauszüge, Flüge verrechnen, Tagesabschlüsse prüfen); erledigte unten. Unter der Buchungsliste „Außerdem offen“ mit gezählten Links (auch Zahlungsaufträge).

## Noch nicht im Mock-up

- **Ein KI-Agent** erarbeitet Zuordnungen vor, der Mensch bestätigt nur.
- **Lande- und Anfluggebühren:** Flugplätze schicken Monats- oder Sammelrechnungen; ein Sprachmodell prüft sie und Tank-Lieferscheine gegen die Bordbuch-Einträge.
- **Monatsrechnung zum Monatsende** als Standard, gekoppelt an den Monatsabschluss (im Mock-up fest für einen Monat, versendbar, obwohl Flüge unverrechnet sind).
- Bankanbindung, echte Zahlungen, Mailversand.
- `[Richtung]` Unveränderliches Hauptbuch, Korrektur nur per Storno (ein Umkehr-Mechanismus); zwei Sichten (Geldfluss mit Einnahmen-Ausgaben-Rechnung, Ergebnis je Kostenstelle und Flugzeug); Jahresabschluss-Export und Rolle „Rechnungsprüfer“; Buchungsnummer je Buchung; Bank zuerst per Kontoauszugsdatei; lernende Zuordnungsregeln; einmaliger Import der Kontostände beim Umstieg.

## Offen

**ERP-Grundanforderungen, was fehlt** `[Offen]`
- (a) **Ausgangsrechnungen:** schreiben statt nur hochladen, Nummernkreis, Kunden-Stammdaten (andere Vereine, Charterkunden, Firmen), Positionen, PDF, Versand, Storno und Gutschrift; eigene Liste der Ausgangsbelege.
- (b) **Offene Posten** beider Seiten (Lieferanten, Mitglieder, Kunden) mit Fälligkeit, Alter und Teilzahlung.
- (c) **Mahnwesen:** Stufen (Erinnerung, Mahnung, letzte Mahnung), Fristen ab Fälligkeit, Gebühr, Folgen (z. B. Hinweis im Manifest), auch für Beiträge und Rechnungen an Dritte.
- (d) **Zahlungsverkehr:** Überweisungsdatei für Lieferanten und Auszahlungen, Lastschriftdatei (SEPA), Abgleich mit dem Kontoauszug.
- (e) **Doppelte Buchführung:** jede Belastung eines Betriebskontos (Flug, Sprung, Gebühr) braucht ihren Ertrag auf einer Kostenstelle, sonst fehlen diese Erträge im Ergebnis.
- (f) **Buchungsnummer** je Buchung und Export mit Belegnummern.
- (g) **Umsatzsteuer:** netto, Steuersatz, Steuer, brutto, Vorsteuer; abschaltbar, solange der Verein nicht pflichtig ist.
- (h) **Ergebnis je Zeitraum** (von–bis, Monat, Quartal), nicht nur je Jahr.
- (i) **Monatsabschluss als ein Ablauf:** Monatsrechnungen und Kontostand-Mails an die Monatsfreigabe koppeln.
- (j) **Auslagen von Personen ohne Betriebskonto** (Erstattung bar oder per Überweisung).
- (k) **Export im Format des Steuerberaters** (z. B. BMD) statt nur CSV.

**Weitere offene Fragen** `[Offen]`
- **Ergebnis:** Erlöse aus Flügen haben keine Kostenstelle (Charter und Schulung gehen auf das Betriebskonto); braucht eine Betriebsart „Ertrag auf Kostenstelle“? Flugzeug-Kostenstellen zeigen außer der Umlage keinen Ertrag. Gemeinsame Kosten (Hangar) werden nur verteilt, wenn die Buchung geteilt wird. Die Auswertung rechnet aus dem Geldfluss: Rechnungen ohne Abbuchung und Gutschein-Verbindlichkeiten fehlen. Flugstunden früherer Jahre brauchen einen Import.
- **Wirtschaftlichkeit je Sparte:** wie Fixkosten auf Sparten und Flugzeuge umgelegt werden und woraus der „angemessene Charter-Satz“ berechnet wird.
- **Umlage der Flugkosten:** ist die Verrechnung ohne Geld der richtige Weg; sollen die Umlage-Arten in der Kostenarten-Liste sichtbar sein?
- **Flugsperre nach der Verrechnung:** ein verrechneter Flug soll im Bordbuch nicht mehr änderbar sein (nur Storno); das Mock-up sperrt nichts.
- **Zu bearbeiten als gemeinsamer Eingang des Kassiers:** Rechnungen ohne Zahlung, Mitglieder im Minus und verrechenbare Flüge stehen nur als Links unter „Außerdem offen“, nicht in der Liste.
- **Zahlungsauftrag:** von Hand im Online-Banking (Mock-up) oder als SEPA-Datei; braucht die Freigabe eine zweite Person?
- **Monatsfreigabe:** nur in Reihenfolge? Zusätzlich eine Jahresfreigabe? Zweite Person beim Aufheben (Vier-Augen-Prinzip)? Reichen zwei Prüfvermerke je Jahr? Darf „Zusammenführen“ von Kostenstellen Buchungen in freigegebenen Monaten umschlüsseln?
- **Eigenbeleg:** ab welchem Betrag eine zweite Unterschrift und von wem. Kassendifferenzen brauchen im Mock-up ebenfalls einen Eigenbeleg; so gewollt? Der Eigenbeleg aus dem Bordbuch ist nur ein Vermerk am Eintrag.
- **Kassa zählen:** Intervall (Mock-up 30 Tage), wer zählt, Vier-Augen-Prinzip; Differenz sofort auf eine Standard-Kostenstelle oder offen bis zur Zuordnung (Mock-up: offen).
- **Regeln:** je Konto gültig? Wer legt sie an? Wie oft und von wem wird mit der Bank abgeglichen?
- **Belegpostfach:** echte Adresse, Aufbewahrung der Mails.
- **Wiederkehrende Rechnungen:** je Zeitraum oder je Vertrag (Versicherung je Flugzeug)? Gutschrift mit einer offenen Rechnung verrechenbar?
- **Betriebskonten:** Referenz je Konto statt Name im Verwendungszweck; Beitrag als Ertrag bei Zahlung oder bei Rechnung; Mahnstufen mit Fristen; Recht für Storno und Grenzen (Mock-up `billing.accounts.manage`). Wohin gehören die Erträge der Belastungen in den Buchungen, damit dort „Rechnung: Monatsrechnung …“ steht?
- **Beiträge** sind noch kein Ziel einer Bankzeile (auch nicht als Teil einer Aufteilung).
- **Auslagen:** falsch erfasste Auslage rückgängig machen (Gegenbuchung auf Kostenstelle und Betriebskonto); Rückfrage an das Mitglied vor Ablehnung; Benachrichtigung bei Gutschrift oder Ablehnung; Sammelprüfung.
- **Ohne Beleg:** Eigenbeleg als Dokument aus der Ausnahme erzeugen, Auswertung der Ausnahmen für den Rechnungsprüfer.
- **Differenzposten:** Grenze für Rundung (Mock-up 1 €), ob sie eine Freigabe braucht; Teilzahlungen (Rechnung bleibt teilweise offen) sind nicht abgebildet.
- **Beleg bei Online-Zahlungen** (Shop): welche Rechnung deckt sie?
- **Steuerberatung klären:** Aufbewahrungsfristen (sieben oder zehn Jahre) und was der Verein nach § 21 Vereinsgesetz liefern muss; Tandem-Gäste mit Barzahlung: unentbehrlicher Hilfsbetrieb oder Beleg- und Registrierkassenpflicht; Einzweck- oder Mehrzweckgutschein und Umsatzsteuerpflicht; Spendenbestätigung nur bei Spendenbegünstigung. Siehe [recherche.md](../recherche.md).
- **Darlehen von Mitgliedern:** ein bewusstes Darlehen mit Laufzeit und Rückzahlung ist etwas anderes als ein Guthaben und braucht Vertrag und eigenen Status; rechtlich mit dem Steuerberater klären (Einlagengeschäft, Gemeinnützigkeit).
- **SEPA-Lastschrift für Beiträge:** denkbar, Folgen jenseits der Programmierung siehe [recherche.md](../recherche.md). Bis dahin Rechnung mit Überweisung und Zahlungsaufforderung.

**Vorschläge** `[Vorschlag]`
- Zuerst Rechnung mit Überweisung und Mahnung, Lastschrift später als zweite Zahlart, ohne dass sich das Hauptbuch ändert.
- **Datenmodell:** doppeltes Hauptbuch mit Kostenstellen; Mitgliederkonten als Unterkonten; Belege als eigenes Objekt (Eingang, Verknüpfung, KI-Vorschlag).
- Kontoauszüge der Betriebskonten gehen am Monatsende erst nach Freigabe des Kassiers hinaus.
- Automatischer Bankabgleich je Konto; erwartete Rechnung als „entfällt“ markieren; Rückfrage und Mahnung an Lieferanten; Beleg-Weiterleitung je Lieferant; Standard-Kostenart je Kostenstelle; Export direkt an den Steuerberater senden; Tagesabschluss-Belege in der Monatsfreigabe prüfen.
- Eine Regel, die ohne Bestätigung bucht (widerspricht „nichts wird automatisch gebucht“, daher nur Vorschlag).
- Modul-Schalter Finanzen: Beitragslauf, Bankanbindung mit KI-Zuordnung, Belege; Kostenstellen je Betrieb vorbelegen.
- Einzahlen vom Handy (siehe [recherche.md](../recherche.md)).
