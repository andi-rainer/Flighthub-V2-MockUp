# FlightHub: Projektdokumentation

FlightHub ist eine eigenständige Vereinsverwaltung für Flug- und Fallschirmclubs: Flugzeuge, Reservierungen, Bordbuch, AFP, Manifest, Tickets und Gutscheine, Mitglieder, Formulare und Finanzen in einem Programm. Diese Dokumentation beschreibt das Produkt nach Themen: was im Klickdummy (Mock-up) schon gezeigt ist und was offen ist.

## Aufbau jedes Themas

Jede Datei unter [themen/](themen/) hat drei Abschnitte:

| Abschnitt | Inhalt |
|---|---|
| **Im Mock-up** | Im Klickdummy gebaut und durchklickbar. Ohne Marke: beschlossen. `[Entwurf]`: so gebaut, aber nicht bestätigt. |
| **Noch nicht im Mock-up** | Beschlossen, aber nicht oder nur teilweise gebaut. `[Richtung]`: die Richtung gilt, die Details fehlen. |
| **Offen** | `[Offen]`: Frage oder Ablauf, noch zu klären. `[Vorschlag]`: Idee, nicht entschieden. |

`[Recherche]` steht nur in [recherche.md](recherche.md): Funde aus dem Internet, ungeprüft, keine Rechtsberatung.

## Themen

| Thema | Im Mock-up | Schwerpunkt offen |
|---|---|---|
| [Grundlagen und Bedienung](themen/01-grundlagen.md) | Bedienregeln, Personen-Auswahl, Rückweg, PDFs, Übersicht | Technik, mobile Ansicht, Entwürfe bestätigen |
| [Rechte, Anmeldung, Geräte](themen/02-rechte-anmeldung.md) | Funktionen und Rechte, Geräte, Step-up, QR | Rechte in der Datenbank, Pflichten je Funktion |
| [Mitglieder, Anträge, Formulare](themen/03-mitglieder.md) | Akte, Anträge, Formular-Editor, Beiträge, Dokumente | Testpersonen, Dokumentarten, Mitgliedschaft beim Check-in |
| [Flugzeuge, Reservierungen, Bordbuch](themen/04-flugzeuge-bordbuch.md) | Flugzeug-Details, Rechner, Reservierungen, Bordbuch, Treibstoff | Drag and Drop, Warnschwellen, Erinnerungen |
| [AFP und Betriebsarten](themen/05-afp.md) | AFP in Schritten, Freigabe mit PDF, Betriebsarten mit Preisversionen | Echtzeit, Uplift nach Freigabe |
| [Manifest und Sprungtag](themen/06-manifest.md) | Tage, Flüge, Check-in, Tandem, Dienste, Abrechnen, Tagesabschluss | Tandem-Slots, Gerätekopplung, Offline, Boarding-Anzeige |
| [Tickets, Gutscheine, Shop](themen/07-tickets-shop.md) | Listen, Detailansicht, Katalog, Zahlungen über Finanzen, Reaktivieren | Erinnerungen, Teilzahlungen, Steuerlogik |
| [Finanzen](themen/08-finanzen.md) | Buchungen, Belege, Rechnungen, Auslagen, Betriebskonten, Ergebnis, Freigabe | ERP-Grundanforderungen (Ausgangsrechnungen, offene Posten, Mahnwesen, Zahlungsverkehr, Umsatzsteuer) |
| [Vereinseinstellungen und Module](themen/09-vereinseinstellungen.md) | Vereinsdaten, Module, AFP-Schalter | weitere Schalter, Folgen ausgeschalteter Module |

Weitere Dateien:

- [mockup.md](mockup.md): Technik, Betrieb und Seiten des Klickdummys.
- [arbeitsregeln.md](arbeitsregeln.md): Spielregeln für die Weiterarbeit.
- [recherche.md](recherche.md): Recherche zu Vergleichsprodukten, Belegprinzip, Vereinsrecht, SEPA.

## Grundsatz

- Beschlossen ist nur, was in einem Thema ohne Marke unter „Im Mock-up“ oder unter „Noch nicht im Mock-up“ steht. Alles andere ist offen.
- Der Klickdummy zeigt UI, UX und Abläufe mit erfundenen Daten, keine echte Logik. Was „im Mock-up“ steht, ist im Browser durchklickbar; automatische Tests gibt es nicht.

## Pflege

- Neue Entscheidung: im Thema von „Offen“ nach „Im Mock-up“ (wenn gebaut) oder „Noch nicht im Mock-up“ verschieben, Marke entfernen.
- Mock-up geändert: Abschnitt „Im Mock-up“ des Themas anpassen; Neues ohne Beschluss als `[Entwurf]`.
- Neue Idee oder Frage: nur unter „Offen“, mit Marke.
