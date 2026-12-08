# 07 · Tickets, Gutscheine, Shop und Mails

Verkauf von Tandemsprüngen: Gutscheine und Tickets, ihr Katalog, der Webshop und die Mails an Kunden und Mitglieder.

## Im Mock-up

**Tickets und Gutscheine** (Menü „Tickets und Voucher“; `[Entwurf]` für den Aufbau)
- Drei Reiter: **Gutscheine**, **Tickets**, **Arten und Preise**.
- **Gutscheine und Tickets bleiben getrennt.** Einen Gutschein einlösen bucht den Gast im Manifest, erzeugt aber kein Ticket. Tickets sind für einen Tag gekaufte Tandem-Buchungen.
- **Listen:** ein Suchfeld (Code, Name, E-Mail), Filter (Status, Art, Zahlung, Zeitraum), Kurzfilter mit Zahlen („Laufen bald ab“, „Zahlung offen“, „Reaktivierbar“), CSV-Export (`vouchers.export`). Jede Zeile: Code, Art, Käufer, Status, Gültigkeit oder Sprungtag, Preis mit Zahlungsart, bei Gutscheinen **Termin und Zeitfenster** (oder Wunschtermin).
- **Die Zeile zeigt nur den nächsten Schritt** („Termin buchen“, „Zahlung erfassen“), immer an derselben Stelle. Alle Aktionen in der **Detailansicht** (breite Seitenleiste): Termin buchen oder ändern, Zahlung erfassen, Gültigkeit verlängern (mit Grund), PDF senden, Stornieren, Storno zurücknehmen, bei Tickets Umbuchen und Erstattung. Termin buchen, Umbuchen und Stornieren wirken im Manifest.
- **Verlauf und Kommentare** in einer Liste (Ereignisse und Kommentare des Teams). „Notiz“ heißt Kommentar und ist der erste Eintrag.
- Namen immer getrennt in Vor- und Nachname (Käufer, Gast).
- **Ausstellen** in einer Seitenleiste, auch für einen **übernommenen Gutschein**, der außerhalb von FlightHub verkauft wurde (eigener Code und Kaufdatum, keine Buchung in Finanzen).
- **Jede Zahlung ist in Finanzen gebucht:** *Bar* mit Datum (nicht in der Zukunft) und Bestätigung mit Betrag, erzeugt eine Kassabuchung. *Überweisung:* muss in Finanzen als Bankzeile da sein und wird zugewiesen (im Dialog oder in Finanzen über „Gutschein / Ticket“). *Offen:* beim Ausstellen möglich, Zuweisung später. „Online“ ist von Hand keine Zahlungsart (kommt aus dem Shop). **Erstattungen** (nur bei Tickets) gleich in Gegenrichtung.
- Der Gutschein ist eine **Verbindlichkeit bis zum Flug**; der Ertrag entsteht beim Sprung.
- **Katalog (Arten und Preise):** Name Deutsch und Englisch, Preis, Gültigkeit, Code-Präfix, PDF-Vorlage, „Verfügbar“. **Preise versioniert** (nie rückwirkend, alte archiviert, Verkauftes behält seinen Preis). Eine schon verkaufte Art ist nicht löschbar, nur ausschaltbar; Löschen sonst zweifach bestätigt.
- **Gutscheine reaktivieren** (je Verein einstellbar): abgelaufene bis N Monate nach Ablauf, Gebühr fest oder in Prozent, neue Gültigkeit; verfallene (nicht erschienen) mit eigenem Schalter und eigener Gebühr. Gebühr bar, Überweisung offen oder Online-Link; außerhalb der Regeln nur als Ausnahme mit Grund (`vouchers.catalog.manage`). `[Entwurf]` Standardwerte 12 Monate, 30 €, 6 Monate.

**Shop und Mails** (`[Entwurf]` für den Aufbau)
- Shop und Mails als Reise des Kunden mit den Mails an jeder Station; Mailliste nach Phase mit Schaltern.
- Kommunikation und Shop-Verwaltung sind eng verbunden; die Konfiguration des Webshops ist verständlich.
- Tandem-Zeitfenster aus dem Manifest erscheinen im Shop (frei, ausgebucht, geschlossen).
- Mail-Katalog enthält auch AFP-Nachweis und „Konto im Minus“.

## Noch nicht im Mock-up

- Online-Zahlung im Shop (echter Zahlungsanbieter); Zuordnung der Auszahlungen des Zahlungsanbieters in Finanzen.
- E-Mail-Versand (das Mock-up zeigt nur Vorschauen).
- `[Richtung]` Ein Begriff mit Lebenslauf: gekauft, reserviert, eingelöst oder geflogen, danach No-Show, Storno, Umbuchung, Erstattung; Ablauf-Erinnerungen; Verlängerung als bewusste Aktion mit Grund.

## Offen

- `[Offen]` Tickets haben kein Ablaufdatum; ein verfallenes Ticket reaktivieren hieße neu buchen.
- `[Offen]` Reaktivierung bucht den Ertrag eines verfallenen Gutscheins nicht zurück; eine offene Gebühr steht nur im Verlauf.
- `[Offen]` Gebühr der Reaktivierung fest oder in Prozent, Frist, neue Gültigkeit: Vorschlag des Vereins, einstellbar.
- `[Offen]` **Steuer:** Gutschein als Einzweck- oder Mehrzweckgutschein; ob der Verein umsatzsteuerpflichtig ist; die Steuerlogik soll einstellbar bleiben (siehe [Finanzen](08-finanzen.md)).
- `[Offen]` Beleg bei Online-Zahlungen (welche Rechnung deckt sie?).
- `[Offen]` Mails ohne Skydive-Bezug (Kontoauszug, AFP, Reservierung) brauchen einen anderen Ort als „Shop und Mails“, wenn Skydive ausgeschaltet ist.
- `[Vorschlag]` **Weiter:** Erinnerungsmail vor Ablauf eines Gutscheins (Vorwarnzeit, als Mail-Regel); Preisversion mit Startdatum in der Zukunft; abweichende Gültigkeit für Aktionen; Überweisungen mit abweichendem Betrag (Teilzahlung, Sammelüberweisung für mehrere Gutscheine; im Mock-up nur gleiche Beträge); Erstattung auch für Gutscheine; Sprungkarten als eigene Art; Erinnerung an Gutscheine mit Wunschtermin, wenn der Tag näher rückt.
- `[Vorschlag]` Mails als eigenes Modul mit Hauptschalter und Erinnerungen.
