# 06 · Manifest und Sprungtag

Planung und Abwicklung eines Sprungtags. Der Koordinator arbeitet am Tablet unter Zeitdruck: wenige Schritte, große Ziele, alles auf einem Bildschirm.

## Spezifikation

### Sprungtag

- Ein Tag hat Datum, Flugzeug, Betriebszeit, Tandem-Zeitfenster und Dienste. Anlegen reserviert das Flugzeug mit Vorrang (siehe [Reservierungen](04-flugzeuge-bordbuch.md)).
- **Status:** geplant → läuft → abgeschlossen → festgeschrieben, oder abgesagt (mit Grund). Einchecken geht erst, wenn der Tag läuft.
- Absagen informiert alle Gebuchten und führt sie zur Verschiebung.

### Flüge

- Einen oder mehrere Flüge zugleich anlegen; Uhrzeit (letzter Flug plus Standardabstand) und Pilot sind vorgeschlagen.
- **Jeder Flug braucht einen Piloten** (Recht Absetzpilot). Ohne ihn kein Boarding.
- **Status:** geplant → Boarding → in der Luft → gelandet. Er kommt aus dem AFP oder wird am Manifest gesetzt (Vorrang siehe [AFP](05-afp.md)).
- **Plätze** kommen aus den Flugzeugdaten; ein Tandem belegt zwei. Eine Person ist nie zweimal auf demselben Flug; das stellt die Datenbank sicher.
- **Flug streichen:** leer ohne Weiteres, mit eingeplanten Personen nur mit Grund; sie stehen danach wieder in der Warteliste.
- **Gelandete Flüge korrigieren** (Springer tauschen, entfernen, nachtragen) ist eine protokollierte Ausnahme. Gutschrift oder Nachbelastung entsteht nur, wenn schon abgerechnet wurde; sonst zählt beim Abrechnen der korrigierte Stand.

### Gewicht

- Das Manifest zeigt die **Beladung** (Summe der Gewichte an Bord) gegen die maximale Beladung des Flugzeugs mit einstellbaren Warnstufen. Ist dort kein Höchstwert angegeben, gibt es keine Anzeige. Der Schwerpunkt wird nur im AFP gerechnet.
- Gewichte von Sportspringern und Tandem-Mastern gelten **mit Ausrüstung**, das von Tandem-Gästen ist das **reine Körpergewicht**.
- Für **Tandem-Gäste** gibt es eigene Schwellen für das Körpergewicht (Warnung, Höchstgewicht). Sie wirken bei Buchung, Check-in und Zuordnung.
- Überschreitungen warnen am Manifest deutlich; die verbindliche Prüfung macht der Pilot im AFP.

### Sportspringer

- **Check-in statt Voranmeldung**, durch das Manifest oder selbst am eigenen Handy. Das Gewicht ist Pflicht und vom letzten Mal vorbelegt.
- Nach der Landung ist ein Springer wieder wartend; er kann auf mehreren kommenden Flügen eingeplant sein. Sprünge des Tages werden je Person gesammelt.
- **Nicht erschienen:** Der Platz wird verrechnet. Das Gewicht zählt nicht, und der Platz darf neu besetzt werden (4 Plätze: 4 Springer und 2 Nichterschienene sind 6 verrechnete Plätze). Alternative ohne Kosten: vom Flug nehmen.
- **Dokumente:** Fehlende oder abgelaufene Pflichtdokumente werden angezeigt und lassen sich dort erneuern; ob sie das Springen verhindern, bestimmen die [Pflichten je Funktion](03-mitglieder.md).
- **Preise:** ein Sprungpreis je Verein mit Versionen; Ausnahmen je Mitglied (Preisprofil) und **Sprungkarten** (Anzahl Sprünge im Voraus bezahlt).

### Tandem-Buchung

- Verkauft werden **Zeitfenster mit Kapazität**, keine Flüge. Der Gast kennt nur sein Fenster; das Manifest ordnet ihn **vorläufig** einem Flug zu und kann frei umplanen. Verbindlich wird die Flugzeit mit dem Boarding.
- Der Verein wählt den **Modus** (Standard je Verein, änderbar je Tag):

| Modus | Der Gast bucht | Geeignet für |
|---|---|---|
| **Zeitfenster** (Standard) | Tag und Fenster, z. B. 9 bis 12 Uhr | normalen Betrieb |
| **Feste Uhrzeit** | Tag und Uhrzeit (kurzes Fenster) | Betrieb nach Plan |
| **Tageskontingent** | nur den Tag; die Uhrzeit teilt der Verein später mit | kleine oder wetterabhängige Betriebe |

- Fenster sind frei planbar (Zeit, Kapazität), einzeln schließbar und zeigen, ob die angelegten Flüge reichen. Ein Tag ohne Fenster ist ein reiner Sportspringer-Tag.
- Buchungen kommen aus dem Shop, vom Einlösen eines Gutscheins, vom Telefon oder vor Ort.

### Tandem am Platz

- Ein Gast darf an Bord, wenn **alle vier Punkte** erfüllt sind: Ticket oder Gutschein, Zahlung, unterschriebener Vertrag, zugeteilter Tandem-Master. Kein Einstieg ohne Ticket. Das Boarding eines Flugs startet erst, wenn alle seine Gäste bereit oder vom Flug genommen sind.
- **Ticket vor Ort:** wird am Platz verkauft und bar oder mit Karte bezahlt (Zahlungsarten: siehe [Tickets](07-tickets-shop.md)).
- **Zahlung noch offen** (Überweisung unterwegs): Boarding nur, wenn eine berechtigte Person einen Zahlungsnachweis geprüft und das bestätigt hat. Die Forderung bleibt offen, bis das Geld da ist.
- **Tandem-Master** wird beim Gast hinterlegt und wandert mit ihm. Vorgeschlagen wird, wer am Tag am wenigsten Tandems hatte; ein Master hat je Flug einen Gast.
- **Verschieben** (Grund beim Verein, z. B. Wetter, Technik): Ticket oder Gutschein bleibt gültig, neuer Termin oder „Termin offen“. **Nicht erschienen:** Die Leistung verfällt, eine offene Zahlung **bleibt Forderung**. Kulanz ist möglich, mit Grund (siehe [Tickets](07-tickets-shop.md)).

### Check-in und Beförderungsvertrag

Der Tandem-Check-in ist zugleich **Beförderungsvertrag mit Haftungsausschluss und Aufnahmeantrag**: Der Gast wird mit der eingestellten Mitgliedschaft als Mitglied angelegt. **Springen dürfen nur Mitglieder**, auch bei Tandem- und Schnuppersprüngen; ohne unterschriebenen Antrag kein Boarding.

**Ablauf:** Eigener Bildschirm für den Gast, ohne Anmeldung, auf einem Gerät, das für diesen Tag **gekoppelt** ist. Gast wählt seinen Namen aus der Erwartetenliste (Vorname und Initial), prüft und ergänzt seine Daten, bestätigt jede Gesundheitserklärung einzeln, liest den Vertrag und unterschreibt. Ist noch etwas zu zahlen, steht es dort. Gäste ohne Buchung schickt der Bildschirm zum Manifest. Deutsch oder Englisch.

**Nachweis, dass nichts verändert wurde**
- Der Gast liest **genau das Dokument, das er unterschreibt**: Das fertige PDF mit seinen Daten wird erzeugt und angezeigt, nicht ein separater Webtext. Unterschreiben geht erst, wenn er es bis zum Ende gesehen hat.
- Mit der Unterschrift entsteht das endgültige PDF: derselbe Inhalt plus Unterschrift und Protokollseite (Formularversion, Sprache, Zeitpunkt, Gerät, einzeln bestätigte Erklärungen, Prüfsumme des gelesenen Dokuments).
- Es wird **elektronisch gesiegelt und mit Zeitstempel** versehen, unveränderlich gespeichert und **sofort an den Gast gemailt**. Damit haben beide Seiten dieselbe Fassung.
- Niemand kann ein unterschriebenes Dokument ändern oder ersetzen, auch kein Administrator. Korrektur heißt neuer Vertrag; der alte bleibt als ersetzt erhalten.
- Jeder Abruf und jede Prüfung der Unversehrtheit ist protokolliert; die Prüfung ist jederzeit möglich.
- **Gültig nur für den Sprungtag.** Nach einer Verschiebung unterschreibt der Gast am neuen Termin neu. Verträge geflogener Gäste werden aufbewahrt (Frist einstellbar).

### Zuordnen

- Auf einen Blick: Wartende, Eingeplante, in der Luft, Erwartete. Zuordnen durch Auswählen oder Ziehen, auch mehrere zugleich.
- **Auffüllen** füllt einen Flug automatisch: zuerst Tandems des Zeitfensters, dann Sportspringer nach Wartezeit.
- Ein Tippen auf eine Person zeigt alles zu ihr am Tag (Flüge, Gewicht, Dokumente, Zahlung, Konto) mit allen möglichen Aktionen.

### Dienste

- Dienste (z. B. Manifest, Shuttlebus) definiert der Verein: Pflicht oder optional, Mindestzahl Personen, erlaubte Funktionen.
- Mehrere Personen je Dienst mit Stunden, Übergabe während des Tages. Ein fehlender Pflichtdienst warnt, verhindert aber nichts.
- **Dienstplan** über alle kommenden Tage mit Lücken; Auswertung, wer wie oft und wie viele Stunden eingeteilt war.

### Abrechnen

- **Jede Barzahlung ist sofort eine eigene Kassabuchung** mit Quittung. Es wird nichts bis zum Abend gesammelt.
- Ein Sportspringer zahlt seine Sprünge und Zusatzkosten beim Auschecken **vom Betriebskonto (Standard), bar oder mit Karte**. Zahlt er mehr oder weniger als den Betrag, geht die Differenz sichtbar auf sein Betriebskonto.
- **Zusatzkosten** (Leihausrüstung, Packen …) definiert der Verein mit versionierten Preisen.
- **Preiskorrektur** in Ausnahmefällen (Rabattaktion, Vereinbarung): neuer Betrag mit Grund; auf Beleg, im Tagesabschluss und in der Auswertung als Korrektur erkennbar.

### Tag abschließen

1. **Abschließen** (Recht am Manifest): Flüge und Springer bestätigen, offene Springer abrechnen, Tandems ohne Flug verschieben oder als nicht erschienen führen, Dienste bestätigen. Zum Schluss eine Vorschau aller Buchungen je Konto und aller Mails.
2. **Prüfen** (eigenes Recht, normal der Vorstand; auch wer an dem Tag mitgearbeitet hat): Der Prüfer kontrolliert den fertigen Abschluss. Stimmt ein Betrag nicht (Mitglied, Gast oder Bargeld), berichtigt er ihn direkt mit Grund; gebucht wird die Differenz, auf dem Beleg steht beides.
3. **Festschreiben:** Der Tag ist gesperrt, vorläufige Buchungen werden endgültig, Mails gehen hinaus (z. B. Konto im Minus mit dem dann aktuellen Stand).

- Voraussetzung: kein Flug offen, jeder Flug mit Pilot.
- Der **Tagesabschluss-Beleg** (PDF) enthält Kassa mit allen Bewegungen, Flüge, je Mitglied Sprünge und Bezahlung, je Gast Ticket und Zahlung, Korrekturen, Nichterschienene. Er genügt als Nachweis; das Kassabuch führt [Finanzen](08-finanzen.md).
- Aus dem Beleg heraus lässt sich das Bargeld als Umbuchung an die Bank übergeben.

### Auswertung und Anzeige

- **Sprungbetrieb nach Tandem und Sport:** Die Flugkosten werden nach belegten Plätzen auf beide Arten verteilt, nur in der Auswertung, ohne Buchung.
- **Anzeige für den Platz** (zweiter Bildschirm): nächste Flüge mit Countdown, Namen, Stand; ohne Bedienung, live.
- **Offline:** Das Manifest bleibt bei Ausfall der Verbindung auf einem Gerät bedienbar und gleicht danach ab; Konflikte werden gezeigt, nicht still überschrieben.

### Einstellungen

Sprungpreis, Zusatzkosten, Dienste, Abstand zwischen Flügen, Standard-Flugzeit, Betriebszeit, Tandem-Modus, Gewichtsschwellen für Tandem-Gäste, Mitgliedschaft für Gäste.

## Stand Mock-up

- Es fehlen: Boarding-Sperre für Gäste ohne Ticket und Flüge ohne Pilot, Überbuchen bei Nichterschienenen, Preiskorrektur, Kartenzahlung, Sprungkarten, Preisprofile, Anzeige für den Platz, Offline, Echtzeit, Auswertung nach Plätzen, Gerätekopplung, Siegel und Prüfsumme, Vergabe der Mitgliedschaft.
- Der Check-in zeigt den Vertrag als Webseite, nicht als das PDF, das unterschrieben wird.
- Tandem nur im Modus Zeitfenster. Die Beladungsanzeige lässt sich nicht abschalten; eigene Schwellen für das Körpergewicht fehlen.
- Wer den Tag abgeschlossen hat, kann ihn nicht selbst prüfen; korrigierbar sind nur Beträge der Mitglieder.

## Offen

- **Wortlaut des Vertrags:** Haftungsausschluss, Gesundheitserklärungen und Aufbewahrungsfrist vor dem Einsatz rechtlich prüfen lassen (siehe [Recherche](../recherche.md)).
