# FlightHub: Spezifikation

FlightHub ist eine Vereinsverwaltung für Flug- und Fallschirmclubs: Flugzeuge, Reservierungen, Bordbuch, AFP, Manifest, Tickets und Gutscheine, Mitglieder, Formulare und Finanzen in einem Programm.

Diese Dokumentation ist die **Spezifikation des Produkts**. Sie beschreibt, was die Software können muss, nicht wie ein Knopf heißt. Das Mock-up in diesem Repository veranschaulicht die Abläufe; wo es abweicht, gilt die Spezifikation.

## Aufbau der Themen

| Abschnitt | Inhalt |
|---|---|
| **Spezifikation** | Verbindliche Anforderungen. |
| **Stand Mock-up** | Was im Mock-up fehlt oder noch anders ist. Was hier nicht steht, ist dort durchklickbar. |
| **Offen** | Entscheidungen, die noch fehlen, jeweils mit Empfehlung. Fehlt der Abschnitt, ist nichts offen. |

## Themen

| Thema | Inhalt |
|---|---|
| [01 Grundlagen](themen/01-grundlagen.md) | Rahmen, Bedienregeln, Personen-Auswahl, Übersicht, Benachrichtigungen |
| [02 Rechte, Anmeldung, Geräte](themen/02-rechte-anmeldung.md) | Funktionen und Rechte, Einladung, öffentliche Geräte |
| [03 Mitglieder, Anträge, Formulare](themen/03-mitglieder.md) | Akte, Anträge, Formulare, Beiträge, Dokumente und Pflichten |
| [04 Flugzeuge, Reservierungen, Bordbuch](themen/04-flugzeuge-bordbuch.md) | Wartung, Dokumente, Kalender, Flüge, Treibstoff |
| [05 AFP und Betriebsarten](themen/05-afp.md) | Flugvorbereitung und Echtzeiterfassung, Preise und Verbuchung |
| [06 Manifest und Sprungtag](themen/06-manifest.md) | Tage, Flüge, Tandem, Check-in, Abrechnung, Tagesabschluss |
| [07 Tickets, Gutscheine, Shop](themen/07-tickets-shop.md) | Verkauf, Gültigkeit, Verbindlichkeiten, Shop, Kundenmails |
| [08 Finanzen](themen/08-finanzen.md) | Hauptbuch, Belege, Rechnungen, offene Posten, Zahlungsverkehr, Abschluss |
| [09 Vereinseinstellungen](themen/09-vereinseinstellungen.md) | Vereinsdaten, Länderprofil, Module |

Dazu: [recherche.md](recherche.md) (Vergleichsprodukte, Recht und Steuern mit Quellen), [mockup.md](mockup.md) (Technik und Seiten des Mock-ups), [arbeitsregeln.md](arbeitsregeln.md).

## Weg zum Produkt

1. Spezifikation fertigstellen und das Mock-up dort anpassen, wo es einen Ablauf klären hilft.
2. Schlüsselabläufe als Szenarien beschreiben; sie werden später zu automatischen Tests und zum Benutzerhandbuch.
3. Erst dann Technik wählen und bauen.
