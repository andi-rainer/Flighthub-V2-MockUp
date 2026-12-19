# 07 · Tickets, Gutscheine, Shop

## Spezifikation

### Grundbegriffe

| | Ticket | Gutschein |
|---|---|---|
| Was | Tandemsprung an einem **bestimmten Tag** | Tandemsprung **ohne Termin** |
| Ende | geflogen, verschoben, nicht erschienen, storniert | eingelöst, storniert, ausgebucht |
| Gültigkeit | nur der gebuchte Tag | „gültig bis“, danach Kulanz (siehe unten) |

- Wird ein Gutschein eingelöst, entsteht eine Buchung für einen Tag; ab dann gelten die Regeln des Tickets.
- Beide haben Code, Käufer, Gast (kann eine andere Person sein), Preis, Zahlungsstand und einen Verlauf mit Kommentaren.
- **Lebenslauf:** ausgestellt → bezahlt → Termin gebucht → geflogen; daneben verschoben, abgelaufen, nicht erschienen, storniert, erstattet, ausgebucht. Verlauf und Status sind in Liste und Detail sichtbar; Export als CSV.
- Außerhalb von FlightHub verkaufte Gutscheine lassen sich mit eigenem Code und Kaufdatum übernehmen; sie zählen als Verbindlichkeit, ohne Zahlung in Finanzen.

### Katalog

- Arten mit Name und Beschreibung (Deutsch, Englisch), Preis, Gültigkeit, Code-Präfix, PDF-Vorlage, sichtbar im Shop ja/nein.
- Preise und Gültigkeit sind versioniert, auch mit Startdatum in der Zukunft; Verkauftes behält seine Bedingungen. Aktionen mit abweichendem Preis oder abweichender Gültigkeit sind eigene Versionen mit Ende. Verkaufte Arten werden abgeschaltet, nicht gelöscht.
- Auch **Sprungkarten** für Sportspringer sind eine Art.

### Zahlung

- **Vorverkauf** im Shop über Stripe oder per Überweisung. **Am Platz** bar oder mit Kartenterminal (z. B. SumUp).
- **Jede Zahlung ist eine Buchung in Finanzen.** Eine Überweisung gilt als bezahlt, wenn die Bankzeile zugeordnet ist, eine Online-Zahlung mit der Bestätigung von Stripe. Teilzahlungen und Sammelüberweisungen für mehrere Gutscheine sind möglich.
- **Barzahlung erfassen** verlangt eine Bestätigung mit Betrag, Kassa, Datum und der Wirkung („Ticket ist bezahlt, Kassa steigt auf …“):
  - Personal am Manifest: nur für den **heutigen Tag**.
  - Kassier und Obmann: auch **rückwirkend**, solange der Monat offen ist.
- **Beleg für jede Zahlungsart von FlightHub:** Rechnung mit Zahlungsvermerk aus dem eigenen Nummernkreis, sofort per Mail, am Platz auch als QR-Code oder Druck. Stripe liefert nur Zahlung und Auszahlungsbericht.

### Verschieben, nicht erschienen, storno

- **Verschieben durch den Gast** bis zu einer Frist vor dem Termin (Standard 7 Tage, einstellbar). **Durch den Verein** (Wetter, Technik) jederzeit kostenlos.
- **Nicht erschienen oder Frist versäumt:** Die Leistung verfällt, der Preis bleibt geschuldet.
- **Tickets** können nach den Stornobedingungen storniert und erstattet werden.
- **Gutscheine werden nicht in Geld abgelöst.** Ausnahmen: Widerruf, der Verein kann die Leistung nicht mehr erbringen, oder Kulanz mit Grund.
- Eine Erstattung geht auf dem Zahlungsweg zurück oder als Überweisung, mit Gutschrift zur Rechnung.
- **Widerruf:** Gutscheine aus dem Shop können 14 Tage widerrufen werden (Funktion im Shop, Erstattung automatisch vorbereitet). Tickets mit festem Termin sind davon ausgenommen; der Shop weist vor dem Kauf darauf hin.

### Gültigkeit von Gutscheinen: Kulanz

**Gutscheine verfallen nie automatisch.** Jeder Gutschein hat ein „gültig bis“ (Standard 3 Jahre ab Kauf, je Art einstellbar). Danach entscheidet ein Mensch im Verein; die Software warnt, schlägt vor und verbucht.

- **Bis zum Ablauf:** Der Gast löst selbst im Shop ein, ohne Aufpreis.
- **Nach dem Ablauf ist die Selbsteinlösung gesperrt.** Shop und Gutscheinabfrage zeigen einen klaren Hinweis, sich beim Verein zu melden, mit Kontaktdaten und Code. Auf Wunsch schickt der Gast seine Anfrage gleich ab; sie erscheint als Aufgabe bei den Gutscheinen.
- **Das Personal sieht überall eine deutliche Warnung** (Liste, Einlösen, Buchung, Check-in): abgelaufen seit, bezahlter Betrag, aktueller Preis, Differenz.
- **Entscheidung mit Grund im Verlauf:**
  - **ohne Aufpreis einlösen**,
  - **mit Aufzahlung einlösen:** vorgeschlagen ist die Differenz zum aktuellen Preis (300 € bezahlt, Sprung kostet 350 €: 50 €), änderbar. Sie wird wie jede Zahlung verbucht und belegt.
  - **verlängern** mit neuem Datum,
  - **ablehnen**.
- **Nach Nichterscheinen** gilt dasselbe: wieder aktivieren, mit oder ohne Aufzahlung.
- **Alte Gutscheine** (Alter einstellbar) sind in Liste und Auswertung als eigene Gruppe sichtbar. Ausgebucht wird nur von Hand durch den Kassier, mit Grund; davor warnt das System, wenn die gesetzliche Frist des Länderprofils noch läuft.
- Erinnerungsmail vor dem Ablauf und, bei Wunschtermin ohne Buchung, vor diesem Termin.

### Wirkung in Finanzen

| Ereignis | Buchung |
|---|---|
| Verkauf | Geld oder Forderung, Gegenseite **Verbindlichkeit**; kein Ertrag |
| Geflogen | Verbindlichkeit wird Ertrag der Sparte Tandem |
| Aufzahlung | erhöht die Verbindlichkeit; Ertrag mit dem Flug |
| Nicht erschienen | Verbindlichkeit wird Ertrag (verfallene Leistung) |
| Nach Nichterscheinen wieder aktiviert | dieser Ertrag wird zurückgebucht, die Verbindlichkeit lebt wieder auf |
| Abgelaufen | keine Buchung, die Verbindlichkeit bleibt |
| Ausgebucht | Verbindlichkeit wird Ertrag (verfallene Gutscheine) |
| Erstattung | Verbindlichkeit sinkt, Geld geht ab |

**Wie viel Geld muss da sein?** Zwei Zahlen, gezeigt in der Übersicht von Kassier und Obmann, bei den Gutscheinen und in der Vermögensübersicht:
- **Verbindlichkeit:** Summe aller bezahlten, offenen Tickets und Gutscheine. So viel Leistung schuldet der Verein zum Verkaufswert.
- **Durchführungsreserve:** offene Sprünge × aktuelle variable Kosten je Tandem (Flug, Tandem-Master, Packen). So viel kostet es, alle Sprünge durchzuführen. Das muss als Geld da sein, denn abgelöst wird nicht.

**Frei verfügbar** = Geldkonten − Guthaben der Mitglieder − Durchführungsreserve. Wird der Wert negativ, warnt das System.

### Shop

- Öffentliche Seiten: Start, Gutschein kaufen, Termin buchen, Gutschein einlösen, Bezahlen, Bestätigung, Buchung verwalten (verschieben, stornieren). Einbettbar in die Vereinsseite.
- **Ticketverkauf und Gutscheinverkauf sind getrennt schaltbar.** Verfügbarkeit kommt live aus dem Manifest; ein Platz ist während des Bezahlens kurz reserviert.
- Texte, Bilder, AGB und Stornobedingungen pflegt der Verein in beiden Sprachen mit Vorschau. Käufer bestätigen die AGB; die bestätigte Fassung wird zur Buchung gespeichert.

### Kundenmails

Jede Mail nennt Code, Termin (falls gebucht), Kontakt des Vereins und einen Link zur eigenen Buchung.

| Anlass | Inhalt zusätzlich | Pflicht |
|---|---|---|
| Ticket gekauft | Rechnung, Zeitfenster, Anfahrt, Kleidung, Höchstgewicht, Voraussetzungen, Stornobedingungen | ja |
| Gutschein gekauft | Gutschein-PDF, Rechnung, gültig bis, Widerrufsbelehrung, Link zur Terminwahl | ja |
| Überweisung offen | Betrag, IBAN, Referenz, Zahlungsfrist | ja |
| Termin gebucht oder geändert | alter und neuer Termin, Kalenderdatei, Anfahrt | ja |
| Erinnerung vor dem Termin (Standard 3 Tage) | Treffpunkt, Checkliste, Vertrag vorab zum Lesen | nein |
| Sprungtag abgesagt oder Sprung verschoben | Grund, Link zur neuen Terminwahl, Ticket bleibt gültig | ja |
| Vertrag unterschrieben | unterschriebenes PDF | ja |
| Nach dem Sprung | Urkunde, Hinweis auf Fotos oder Video, Bitte um Bewertung | nein |
| Nicht erschienen | Folgen, Kontakt zum Verein | ja |
| Storno oder Erstattung | Gutschrift, Betrag, Weg der Erstattung | ja |
| Gutschein läuft bald ab | Datum, Link zur Terminwahl, danach beim Verein melden | nein |
| Entscheidung zu einem abgelaufenen Gutschein | Ergebnis, Aufzahlung mit Zahlungsweg, Link zur Terminwahl | ja |

Mails ohne Bezug zum Verkauf stehen im Bereich [Benachrichtigungen](01-grundlagen.md).

## Stand Mock-up

- Geänderte Preise und Gültigkeit gelten ab heute, ein Startdatum in der Zukunft fehlt.
- Gutscheine laufen nach der Gültigkeit ihrer Art ab (Vorgabe 12 Monate) und werden gegen eine feste Gebühr oder einen Prozentsatz reaktiviert; Aufzahlung nach Preisdifferenz, Anfrage des Gasts und Ausbuchen fehlen. Reaktivierung bucht keinen Ertrag zurück.
- Barzahlung ist nicht auf den heutigen Tag begrenzt; Kartenzahlung, Teilzahlung, Widerruf und Rechnung je Zahlung fehlen.
- Verbindlichkeit, Durchführungsreserve und „frei verfügbar“ werden nirgends gezeigt.
- Ticket- und Gutscheinverkauf sind nicht getrennt schaltbar; mehrere der Mails oben fehlen.

## Offen

- **Gutscheinbedingungen** („gültig bis“, keine Barablöse, Aufzahlung) vor dem Verkauf rechtlich prüfen lassen; kurze Fristen sind in Österreich und Deutschland angreifbar (siehe [Recherche](../recherche.md)). Empfehlung: Kulanzregel wie oben in die Bedingungen schreiben.
