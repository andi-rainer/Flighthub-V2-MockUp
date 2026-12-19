# 03 · Mitglieder, Anträge, Formulare

## Spezifikation

### Mitglieder und Akte

- Liste mit Mitgliedschaft, Beitragsstatus, Hinweisen (z. B. Dokument abgelaufen, Austritt vorgemerkt) und Filtern; Import bestehender Daten beim Umstieg.
- Die Akte enthält Stammdaten (mit Notfallkontakt), Betriebskonto, Mitgliedschaft und Beiträge, Dokumente, Funktionen und den Verlauf (Anträge, Stammdaten, Mitgliedschaft, Funktionen; keine Kontobuchungen).
- Mitglieder ändern ihre Kontaktdaten selbst.
- **Aufnahme über den Antrag** ist der Standardweg. **Anlegen oder Mitgliedschaft ändern ohne Antrag** ist eine Ausnahme mit Grund und Bestätigung, in Verlauf und Liste erkennbar.
- Ein Betriebskonto mit Saldo bleibt bestehen, bis es ausgeglichen ist, auch nach Wechsel oder Austritt.

### Anträge

- Arten: Mitgliedschaft **neu**, **ändern**, **beenden**.
- Ausfüllen ohne Anmeldung über einen Link (per Mail gesendet oder kopiert, 72 Stunden gültig), vor Ort am Tablet oder auf Papier. Ein Papierformular (blanko oder vorausgefüllt gedruckt) wird als Scan oder Foto abgelegt und von Hand übernommen.
- Ergebnis ist ein unterschriebenes PDF beim Mitglied, unveränderlich abgelegt und per Mail gesendet.
  - **Elektronisch unterschrieben:** dieselben Regeln wie beim Beförderungsvertrag (fertiges PDF vor der Unterschrift lesen, Protokollseite, Siegel, siehe [Manifest](06-manifest.md)).
  - **Auf Papier unterschrieben:** Das Original ist das Papier. Der Scan wird mit Datum und Erfasser abgelegt; wer ihn übernimmt, bestätigt, dass die übertragenen Daten dem Papier entsprechen.
  - **Beschluss des Vorstands ohne Unterschrift** (siehe unten): An die Stelle des unterschriebenen Antrags tritt ein PDF des Beschlusses mit Art, Datum, Grund und wer entschieden hat.
- Bei Änderung und Austritt ist das Mitglied bekannt und bestätigt seine Identität vor Ort mit Passwort oder QR; neue Personen brauchen das nicht.
- Ein neuer Antrag derselben Art ersetzt einen unfertigen.
- **Genehmigen wirkt sofort**, Ablehnen braucht einen Grund:
  - **Neu:** legt das Mitglied an, weist die Mitgliedschaft zu, legt den ersten Beitrag an und, wenn die Mitgliedschaft eines vorsieht, das Betriebskonto.
  - **Ändern:** gilt ab dem gewünschten Datum; der Beitrag folgt der neuen Mitgliedschaft, ein Betriebskonto entsteht nur, wenn sie eines vorsieht und noch keines da ist.
  - **Beenden:** zum gewünschten Datum; kein neuer Beitrag, offene Beträge bleiben fällig.
- **Austritt oder Ausschluss ohne Unterschrift** des Mitglieds darf der Vorstand durchführen, mit dokumentiertem Grund.

### Formulare und Vereinsdesign

- Anträge, Beförderungsvertrag, Rechnung, Mahnung und Beitragsvorschreibung sind Formulare desselben Systems: ein Editor mit Vorschau (PDF und online), Feldern, Textblöcken und Platzhaltern. Je Feld ist festgelegt, wer es ausfüllt (Person oder System) und was die Antwort auslöst.
- **Versionen:** Inhalt und Gestaltung werden gemeinsam versioniert. Veröffentlichte Versionen sind unveränderlich; ein unterschriebenes Dokument sieht immer so aus wie bei der Unterschrift.
- Veröffentlichen geht nur, wenn Deutsch und Englisch vollständig sind. Nach einer Änderung am deutschen Text ist der englische zur Prüfung markiert.
- Das Vereinsdesign (Logo, Name, Adresse, Akzentfarbe) gilt für alle Formulare und ist je Formular anpassbar. Ändern sich die Vereinsdaten, fragt das System, ob neue Formularversionen entstehen sollen.

### Mitgliedschaften und Beiträge

- Mitgliedschaften sind frei definierbar: Name, Betrag, Beitragsmuster, mit oder ohne Betriebskonto, befristet oder unbefristet.
- **Beitragsmuster:** jährlich oder monatlich; fester Stichtag (im ersten Jahr voll, anteilig nach Monaten oder Tagen, oder in Stufen) oder ab Eintrittsdatum. Eine Vorschau zeigt, was ein neues Mitglied zahlt.
- **Beitragslauf:** erzeugt die Vorschreibungen eines Zeitraums als Entwurf; nach Prüfung und Freigabe gehen sie per Mail hinaus und werden offene Posten (siehe [Finanzen](08-finanzen.md)).
- **Tandem-Gäste werden beim Check-in Mitglied.** Welche (kurzzeitige, beitragsfreie) Mitgliedschaft sie bekommen, stellt der Verein ein.

### Dokumente und Pflichten

- **Von Lizenzen, Medicals und Ausweisen werden nur Daten gespeichert**, keine Dateien: Art, Nummer, Ausstellung, Ablauf und wer das Original wann geprüft hat.
- Das Mitglied meldet ein neues Dokument, das Personal prüft das Original und gibt frei oder lehnt mit Grund ab; bis dahin gilt der alte Stand. Oder das Personal erfasst es direkt beim Vorzeigen. Frühere Stände bleiben im Verlauf.
- **Dokumentarten** legt der Verein an: Name, Gültigkeit (Ablaufdatum, feste Dauer oder unbefristet), Vorwarnzeit.
- **Pflichten je Funktion:** Zu jeder Funktion gehören Anforderungen: eine Dokumentart oder „eine aus mehreren“ (z. B. Medical Klasse 1 oder 2), Pflicht oder empfohlen, und die Folge bei Fehlen oder Ablauf: **nur Hinweis** oder **Funktion ruht** (die Person ist dafür nicht wählbar).
- Wirkung: in der Personen-Auswahl, beim Check-in am Manifest, in der Akte, als Aufgabe für Chefpilot und Vorstand und als Erinnerungsmail an das Mitglied.

## Stand Mock-up

- Genehmigen eines Antrags „neu“ legt für neue Personen noch kein Mitglied an.
- Der erste Beitrag wird beim Genehmigen nur berechnet und angezeigt, nicht in die Beitragsliste eingetragen.
- Eine Änderung mit Datum in der Zukunft gilt sofort.
- Beim Tandem-Check-in wird keine Mitgliedschaft vergeben (die Auswahl, welche, ist gezeigt).
- Dokumentarten sind fest; Pflichten je Funktion fehlen; ein abgelaufenes Dokument warnt nur.
