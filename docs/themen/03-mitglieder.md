# 03 · Mitglieder, Anträge, Formulare

Mitgliederakte, Mitgliedschaften und Beiträge, Anträge als versionierte Formulare, Dokumente der Mitglieder.

## Im Mock-up

**Mitglieder und Akte**
- Liste mit Beitragsstatus (offen oder bezahlt), Hinweisen und „Austritt zum …“; keine Aktionsknöpfe in der Zeile, Klick öffnet die Akte. Einzahlungen gehören nicht in die Liste, sie laufen über Finanzen.
- Akte mit Reitern Stammdaten, Betriebskonto, Mitgliedschaft (Beiträge, Antrag stellen), Dokumente und Funktionen, Verlauf.
- Stammdaten: Vor- und Nachname getrennt; Adresse in Straße, Hausnummer, PLZ, Stadt, Land; Notfallkontakt mit Name und Telefon.
- Der **Verlauf** zeigt nur Formulare, Stammdaten- und Mitgliedschaftsänderungen, keine Check-ins oder Kontobuchungen.
- **Selbstbedienung:** Mitglieder ändern Daten und Passwort selbst und sehen ihre aktiven Geräte.
- **Aufnehmen:** Standardweg ist der Antrag. **Ohne Formular anlegen** (z. B. Testperson) ist eine dokumentierte Ausnahme: Recht `members.create` (sensibel), Name, E-Mail, Mitgliedschaft, Beginn, Pflichtgrund (mindestens 10 Zeichen), Zusammenfassung, ausdrückliche Bestätigung; im Verlauf mit Grund, Marke „Ohne Formular“ in Liste und Akte, Filter. Der Import heißt „Importieren“.
- **Mitgliedschaft ohne Formular ändern** ist eine absolute Ausnahme: klarer Grund, erneute Bestätigung, im Verlauf mit Grund (sonst ist das Formular verlinkt).
- Ein Betriebskonto mit Saldo ungleich 0 bleibt beim Wechsel auf eine Mitgliedschaft ohne Konto bestehen.

**Anträge**
- Antragsarten: Mitgliedschaft neu, ändern (z. B. Kurzzeit auf normal), beenden.
- Anträge werden ohne Login ausgefüllt und erzeugen ein unterschriebenes PDF, das beim Mitglied liegt. Wege: per Mail oder als Link (72 Stunden gültig); Neuaufnahmen nur per Link oder Papier, erst Link erzeugen, dann kopieren oder senden (zwei Schritte).
- Jeder Antrag hat ein klares PDF, auch blanko zum Handausfüllen; das Blanko-PDF eines Aufnahmeantrags lässt sich mit nicht verpflichtenden Daten vorausfüllen. Ein hochgeladenes handschriftliches Formular (Scan oder Foto) wird manuell übernommen.
- Bei Änderung und Austritt ist die bisherige Mitgliedschaft bekannt und nicht wählbar; ein Änderungsantrag legt beim Erstellen fest, worauf und ab wann.
- Austritt oder Ausschluss darf der Schriftführer ohne Unterschrift des Mitglieds durchführen, Ausschluss mit Grund.
- Ein neuer Antrag derselben Art für dieselbe Person oder Adresse ersetzt einen unfertigen; nur sinnvolle Anträge sind erzeugbar. Der Reiter „Anträge“ erzeugt nichts von selbst.
- „Jetzt hier ausfüllen und unterschreiben“ (vor Ort am Tablet, nur Mitglieder) wird per Passwort des Mitglieds oder QR bestätigt; keine Ausweisprüfung.
- `[Entwurf]` Genehmigen weist die Mitgliedschaft zu bzw. beendet sie.

**Formulare und Vereinsdesign**
- Formulare sind konfigurierbar, zu einem Zeitpunkt aber fest: **Inhalt und Gestaltung werden gemeinsam versioniert**, eine benutzte Version ändert ihr Aussehen nie.
- Alle Formulare werden technisch gleich behandelt (Anträge, Beförderungsvertrag, Rechnung, Zahlungsaufforderung) und sind direkt erreichbar (Menü „Formulare“).
- Ein Editor je Formular (Inhalt, Gestaltung, Versionen) mit Live-Vorschau als PDF oder Online-Formular. Neue Version ist ein Entwurf, Veröffentlichen archiviert die alte.
- Inhalt: geordnete Liste aus Feldern (Text, Datum, Auswahl, Bestätigung) und freien Blöcken (Überschrift, Text mit Platzhaltern wie `{Vereinsname}`, neue Seite). „Wer füllt es aus?“ (Person oder vorbelegt aus benannter Quelle) ist verständlich; ein Auswahlfeld zeigt, was wählbar ist und was bei Genehmigung geschieht.
- Vereinsdesign: Logo, Name, Adresse, was wo erscheint, Akzentfarbe aus einer Palette; Rechnungen bekommen das Vereinsdesign. Pro Formular je Teil (Logo, Name, Adresse, Kontakt, Fußzeile) anzeigen oder überschreiben.
- Eine Änderung der Vereinsdaten fragt, ob neue Formularversionen entstehen („als Entwurf“, „gleich veröffentlichen“, „Formulare nicht ändern“).
- **Zweisprachig:** Eine neue Version muss in Deutsch und Englisch vollständig sein; Schalter „Sprache: Deutsch | English · n offen“ mit Zuständen fehlt, Deutsch geändert (prüfen), fertig; Veröffentlichen erst, wenn beide fertig sind.

**Mitgliedschaften und Beiträge**
- Bei jeder Mitgliedschaft wird gewählt, ob ein **Betriebskonto** geführt wird. Mitglieder ohne Konto werden in den Betriebskonten nicht gelistet.
- Mitgliedschaften sind mit **Beitragsmustern** verknüpft: jährlich oder monatlich; fester Stichtag (z. B. 1.1., erster Beitrag voll, anteilig monats- oder tagesgenau oder in Stufen; Eintritt 1.6. zahlt 50 %) oder individuell ab Eintrittsdatum.
- Rechnung und Zahlungsaufforderung je Beitrag. `[Entwurf]`: Reiter Beiträge mit Beitragslauf, Versand nach Freigabe.
- Beiträge als eigene Ansicht und in Liste und Akte des Mitglieds.
- Die Einrichtung ist ohne Erklärung verständlich: Liste der Mitgliedschaften (Betrag, Laufzeit, Betriebskonto ja/nein), Beitragsmuster als zweite Liste, Vorschau „Was zahlt ein neues Mitglied?“.
- Welche Mitgliedschaft Tandem-Gäste beim Check-in bekommen, ist auswählbar.

**Dokumente der Mitglieder (Lizenz, Medical)**
- **Es werden keine Dateien gespeichert (Datenschutz).** Es zählt die Bestätigung des angemeldeten Benutzers, das **Original geprüft** zu haben (Name und Tag im Verlauf).
- Zwei Wege: Das Mitglied **meldet** ein neues Dokument (Ablaufdatum, Nummer; `documents.upload.own`), das Personal prüft das Original und **gibt frei oder lehnt mit Grund ab** (`documents.approve`); bis dahin gilt das alte Datum. Oder das Personal sieht das Original vor Ort und **erneuert** direkt (gilt sofort, Häkchen „Ich habe das Original geprüft“ Pflicht).
- Frühere Stände bleiben im Verlauf, nichts wird überschrieben.
- Dieselbe Liste erscheint in der Akte, auf der eigenen Startseite und am Manifest (Seitenleiste vom Dokument-Badge). Der Manifest-Koordinator hat `documents.view.all` und `documents.approve`.
- Ein abgelaufenes Dokument warnt am Manifest nur, es sperrt den Check-in nicht.

## Noch nicht im Mock-up

- **Vergabe der Mitgliedschaft beim Tandem-Check-in** (die Auswahl, welche, ist gezeigt).
- `[Richtung]` Lizenzen nur als Daten, keine Scans; Definition, welche Lizenz was erlaubt.

## Offen

- `[Offen]` **Testpersonen** (ohne Formular angelegt): von Beiträgen ausgenommen? Später sperr- oder löschbar?
- `[Offen]` Vergabe der Mitgliedschaft je Gästeart (Tandem, Schnupperflug o. Ä.).
- `[Offen]` Mitgliedschaftsnamen und eigene Auswahllisten sind einsprachig.
- `[Vorschlag]` **Pflichten (Anforderungen) je Funktion:**
  - *Dokumentarten* als Katalog des Vereins: Name, Gültigkeit (Ablaufdatum, feste Dauer ab Ausstellung oder unbefristet), Vorwarnzeit. Beispiele: Medical, Pilotenlizenz, Tandem-Master-Rating, Sprunglizenz.
  - *Anforderungen* an der Funktion (dritter Reiter „Anforderungen“ neben „Name“ und „Berechtigungen“): Dokumentart, Pflicht oder empfohlen, Folge bei Fehlen oder Ablauf („Nur Hinweis“ oder „Funktion ruht“). 1-aus-x wie bei Diensten, z. B. „Medical Klasse 1 oder 2“.
  - *Wirkung* dort, wo die Funktion gebraucht wird: Auswahl von Pilot und Diensten (Hinweis, bei „ruht“ nicht wählbar), Check-in, Akte, Aufgabe „Dokumente laufen ab“ für Chefpilot und Vorstand, Erinnerungsmail.
  - Berechtigung = was die Funktion darf; Anforderung = was der Inhaber dafür vorweisen muss.
- `[Vorschlag]` **Dokumente, weiter:** Mitglied legt eine neue Dokumentart selbst vor (im Mock-up nur das Personal); ob ein Springer mit abgelaufenem Dokument eingeplant werden darf (im Mock-up nur Warnung); Erinnerungsmail vor Ablauf; `documents.approve` ist sensibel, auch für den Koordinator am Platz.
- `[Vorschlag]` Online-Anträge (öffentliche Antragsseite) als Modul-Schalter.
- `[Vorschlag]` SEPA-Mandat als Zusatzfeld im Aufnahmeantrag (siehe [Finanzen](08-finanzen.md)).
