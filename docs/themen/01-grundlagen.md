# 01 · Grundlagen und Bedienung

Produktrahmen und die Bedienregeln, die überall gelten.

## Im Mock-up

- **Ein klarer Weg zum Ziel.** Ausnahmen sind diskret, brauchen Grund und Bestätigung und werden dokumentiert.
- **Bestätigung für alles, was sich nicht leicht rückgängig machen lässt** (Buchungen, Personen von einer Load entfernen, Tag abschließen); solche Knöpfe sind dezent. `[Entwurf]` für die Form: kleiner Dialog mit ein bis zwei Zeilen (wer, Betrag, was gebucht wird), „Abbrechen“ und die Aktion; eine Maske, deren Knopf schon Betrag und Ziel nennt, gilt als Bestätigung.
- **Keine Info-Texte**, die nur Regeln wiederholen; Regeln stehen in dieser Dokumentation.
- **Pagination** bei allen langen Listen; Listen schlank.
- **Rückweg:** Jede Detailseite aus einer Liste hat „Zurück zu …“, Reiter stehen in der Adresse (`?tab=`), die Zurücktaste führt in dieselbe Ansicht.
- **Eine Personen-Auswahl für die ganze App:** Sofortsuche nach Name oder Funktion, zeigt nur Mitglieder mit passender Funktion oder Berechtigung, Zusatzinformation je Aufgabe (z. B. „n× · h“ bei Diensten, Saldo beim Zuweisen einer Überweisung), Warnung bei abgelaufenem Dokument, sinnvolle Reihenfolge je Aufgabe, Pfeiltasten und Eingabetaste.
- **Aktionen in Tabellen** einheitlich, nicht verstreut. `[Entwurf]`: Klick auf die Zeile öffnet das Detail; höchstens ein sichtbarer Knopf je Zeile (der nächste Schritt), der Rest in der Detailansicht.
- **Jedes angezeigte PDF** (Formulare, Anträge, Rechnungen, Beförderungsvertrag, M&B-Nachweis) lässt sich herunterladen oder drucken: ein Splitbutton, Hauptaktion „PDF herunterladen“, „Drucken“ über den Pfeil, Dokumentname als Dateiname. Im echten Projekt erzeugt der Server das PDF, das Layout bleibt.
- **Übersicht (Dashboard)** neu gestaltet. `[Entwurf]` für den Aufbau: je Rolle (Aufgabenliste des Kassiers, Sprungtag, „Dein nächster Flug“ für Piloten, Startseite des Mitglieds).
- Formulare sind zweisprachig (Deutsch, Englisch); die Oberfläche des Mock-ups ist Deutsch.

## Noch nicht im Mock-up

**Produkt und Rahmen**
- FlightHub ist ein komplett eigenes Produkt. Die Spezifikation kommt vor dem Bau und funktioniert wie ein Benutzerhandbuch (spezifikations- und testgetrieben).
- Ziele: wenig technische Schulden, leicht verständliche Bedienung, gute Performance.
- **Eine Plattform für alles:** Mitglieder, Flugbetrieb, Sprungbetrieb und Finanzen (Bankdaten, Barausgaben, Belege, Rechnungen an Dritte). Ein zweites Programm für Buchhaltung oder Mitgliederverwaltung ist nicht nötig.
- Aus dem echten Geldfluss ist sichtbar, ob die Sparten tragen (Sportspringen, Tandem, Charter von Mitgliedern, Charter an andere Clubs), auch als gemeinnütziger Verein.
- Dynamisch: beliebig viele Flugzeuge; ein Flugzeug nur für Springen oder nur für Charter; ein Verein betreibt eventuell nur eines von beiden.
- Betrieb: weniger als zehn Vereine, **eine Installation pro Verein**, jeder hostet selbst, kein Mandantensystem.
- Sprache: Deutsch und Englisch; Währung EUR.
- Ausweise und Lizenzen werden nicht gescannt, nur verfolgt (Art, Ablaufdatum).
- Geräte: am Sprungtag meist Tablet, gelegentlich Handy; sonst der PC (Verrechnung, Mitglieder, Flugzeugdaten, Tickets, Shop). Manifest, Check-in, Bordbuch, AFP und Mein Konto sind für Tablet und Handy gebaut.
- Nicht jetzt: Notruf mit Position bei Außenlandung, eigene Mobile-App.
- Grundton: einfach halten. Der Verein ist gemeinnützig, es geht um Gemeinschaft und Freude am Fliegen und Springen, nicht um eine Firma.

- Echte Kosten inklusive Fixkosten, um einen angemessenen Charter-Satz für Mitglieder zu berechnen (Methode offen, siehe [Finanzen](08-finanzen.md)).
- Systematisch geprüfte Ansicht auf Handy und Tablet.
- Englische Oberfläche (im Mock-up nur die Formulare).

## Offen

- `[Offen]` **Technik** des echten Produkts (Sprache, Framework, Datenbank, Hosting je Verein). Der Klickdummy gibt sie nicht vor.
- `[Offen]` **Mobile Ansicht:** zwei Versionen (Handy, Laptop/Tablet) denkbar; ob und wann.
- `[Offen]` **Zweisprachigkeit** der übrigen Texte: Mitgliedschaftsnamen und eigene Auswahllisten sind einsprachig.
- `[Offen]` **Entwürfe bestätigen oder verwerfen:** alle `[Entwurf]`-Punkte in den Themen.
- `[Vorschlag]` **Einstellungen als schlanke Zeilen** (Name links, Wert rechts, Zahlen speichern beim Verlassen des Felds), im Mock-up schon bei Manifest-Einstellungen, Modulen, Vereinsdaten und Betriebsarten; weitere Seiten könnten folgen.
- `[Vorschlag]` **Nächste Schritte:** (1) Mock-up durchsehen und Entwürfe entscheiden; (2) Spezifikation und Benutzerhandbuch schreiben, jede Klickfolge als Szenario, später als Test; (3) Screenshots der Schlüsselabläufe; (4) erst dann Technik wählen und bauen.
