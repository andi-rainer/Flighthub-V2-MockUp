# 09 · Vereinseinstellungen und Module

## Spezifikation

- Einstellungen des Vereins sind von den persönlichen (Profil, Passwort, Geräte) getrennt und brauchen ein eigenes, sensibles Recht. Jede Änderung wird protokolliert.

### Bereiche

| Bereich | Inhalt |
|---|---|
| Vereinsdaten | Logo, Name, Adresse, Kontakt, ZVR- bzw. Registernummer, IBAN, Akzentfarbe |
| Länderprofil | Österreich oder Deutschland (siehe unten) |
| Module | was der Verein nutzt |
| Betriebsarten | siehe [AFP und Betriebsarten](05-afp.md) |
| Benachrichtigungen | siehe [Grundlagen](01-grundlagen.md) |
| Sicherheit | siehe [Rechte, Anmeldung, Geräte](02-rechte-anmeldung.md) |

Fachliche Einstellungen stehen beim jeweiligen Thema (Manifest, Finanzen, Mitgliedschaften, Katalog, Flugzeug).

### Länderprofil

Setzt passende Vorgaben, die der Verein ändern kann: Steuerbereiche und Kontenplan, gesetzliche Fristen für Gutscheine, Aufbewahrungsfrist, Frist für den Jahresabschluss, Verzugszinsen, Format für die Steuerberatung, Pflichtangaben auf Rechnungen. Gesetzliche Grenzwerte sind Daten mit Gültigkeitsdatum, nicht im Code.

### Module

| Modul | Enthält | Teile einzeln schaltbar |
|---|---|---|
| **Sprungbetrieb** | Manifest, Betriebsart Sprungbetrieb | Sportspringer, Tandem; bei Tandem zusätzlich Ticketverkauf und Gutscheinverkauf im Shop |
| **Charterbetrieb** | Reservierungen durch Mitglieder, Betriebsarten Charter und Privat | Schulung |
| **AFP** | Flugvorbereitung mit Freigabe | Unterschrift und PDF |
| **Online-Anträge** | öffentliche Antragsseite | |
| **Umsatzsteuer** | Steuersätze, Vorsteuer, Auswertung | |
| **SEPA-Lastschrift** (nach der ersten Version) | Mandate, Einzug | |
| **Dokumentversionen** | frühere Dateien der Flugzeugdokumente bleiben beim Hochladen erhalten | |

- Immer vorhanden: Mitglieder, Flugzeuge, Bordbuch, Formulare, Finanzen. Sprungbetrieb oder Charterbetrieb muss aktiv sein.
- **Ausschalten blendet aus und löscht nichts:** Menüs, Seiten, Mails, Funktionen, Rechte und Auswahlwerte des Moduls verschwinden; nach dem Einschalten ist alles wieder da. Historische Daten bleiben in Auswertungen und Akten sichtbar.
- **Ausschalten geht nur, wenn nichts offen ist.** Offene Sprungtage, künftige Reservierungen, unverrechnete Flüge oder verkaufte, nicht geflogene Tickets und Gutscheine verhindern es; die Seite nennt sie mit Link. Beim Gutscheinverkauf selbst genügt es, den Verkauf zu stoppen: offene Gutscheine bleiben einlösbar.

## Stand Mock-up

- Länderprofil, Benachrichtigungen und Sicherheit fehlen; Sprungbetrieb (dort „Skydive“) ist nicht in Tandem und Sportspringer geteilt; Schulung, Online-Anträge, Umsatzsteuer und SEPA sind keine Schalter.
- Ausschalten geht trotz offener Vorgänge; Funktionen und Rechte des Moduls bleiben sichtbar.
