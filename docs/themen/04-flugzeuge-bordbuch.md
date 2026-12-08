# 04 · Flugzeuge, Reservierungen, Bordbuch

Flugzeugdaten mit Wartung und Dokumenten, Reservierungskalender, Bordbuch mit Treibstoff und Tankbelegen.

## Im Mock-up

**Flugzeuge**
- **Übersicht:** je Flugzeug eine Karte mit Zustand, Stunden, nächster Fälligkeit, Warnung und Schnellzugriffen (Rechner für Masse und Schwerpunkt, Bordbuch). Kein Knopf „Reservieren“, dafür ist der Kalender da.
- **Details in Reitern:** Übersicht (Zahlen, eine Fälligkeitsliste, zuletzt gewartet), Wartung, Komponenten, Dokumente, Masse und Schwerpunkt, Stammdaten, Kosten. Ein Punkt am Reiter zeigt, wo etwas Aufmerksamkeit braucht.
- **Eine Fälligkeitsliste** fasst Wartung, Komponenten und Dokumente zusammen, das Dringendste zuerst.
- **Wartung** nach Flugstunden und/oder Datum; „Erledigt buchen“ schreibt die Historie und rollt die nächste Fälligkeit fort.
- **Komponenten** (Motor, Propeller …) laufen nach Stunden seit Einbau gegen das TBO und optional nach Kalenderlimit, was zuerst eintritt; „Überholt buchen“ (Stunden beginnen neu), „Ausbauen“, „Verschrotten“, Liste der ausgebauten.
- **Dokumente** (z. B. Versicherungsnachweis) mit Ablaufdatum, Schlagworten und „sperrt Reservierungen, wenn abgelaufen“. Für **alle Mitglieder einsehbar**, daher werden die Dateien gespeichert (Gegensatz zu den Dokumenten der Mitglieder). Hochladen und neue Version: `aircraft.documents.upload`; Löschen: `aircraft.documents.manage`. Versionierung je Verein schaltbar (siehe [Vereinseinstellungen](09-vereinseinstellungen.md)).
- **Es gibt keinen Flug ohne Reservierung** (sonst ist der Verbleib unklar). Ein Flugzeug mit abgelaufenem Sperr-Dokument oder in Wartung kann weder reserviert noch für einen Sprungtag gewählt werden.
- **Masse und Schwerpunkt konfigurierbar:** Leermasse, Leerschwerpunkt, MTOM, Tank, Verbrauch, Schwerpunktgrenzen aus dem AFM (Punkte mit Diagramm), Beladestationen, Springergewicht-Schwellen; Ändern braucht `aircraft.edit`.
- **Rechner** für Masse und Schwerpunkt: eigene Seite je Flugzeug mit Umschalter, für alle Piloten. AFP und Flugseite nutzen dieselben Daten.
- **Einheiten je Flugzeug:** kg oder lb, m oder Zoll, L oder US gal. Gespeichert wird metrisch; Daten, Rechner, AFP und Nachweis-PDF folgen den Einheiten des Flugzeugs, daneben steht der metrische Wert. Personengewichte bleiben vereinsweit in kg.

**Reservierungen**
- Kalender als Zeitleiste: Tage untereinander, je Flugzeug eine Spur über dieselbe Zeitachse, Nachtstunden ausgeblendet; Konflikterkennung.
- Mehrere Tage und mehrere Reservierungen pro Person.
- Eine Pilotenreservierung, die sich mit einem Sprungtag überschneidet, kommt auf **Standby** (wird nicht gesperrt). Ein neuer Sprungtag reserviert das Flugzeug mit Vorrang.

**Bordbuch**
- Liste schlank, Icons und Labels, Pagination; je Flugzeug oder „Alle Flugzeuge“.
- Einträge ohne AFP sind erlaubt (von Hand).
- `[Entwurf]` Kraftstoff und Öl als getrennte, optionale Abschnitte im Eintrag.
- Verrechnung der Flüge liegt im Bordbuch (siehe [Finanzen](08-finanzen.md)).

**Treibstoff und Tankbelege**
- **Treibstoff ändert sich nur über einen Bordbuch-Eintrag oder einen AFP** (aus dem ein Eintrag wird); kein eigener Treibstoff-Bereich, kein Tank-Protokoll. Der **Tankinhalt** ist der Stand nach dem letzten Eintrag (Start, minus Verbrauch der Flugzeit, plus Uplift).
- Im Eintrag bzw. AFP: **Uplift** (getankt, vor oder nach dem Flug), **De-fueling** (abgetankt, Pflichtkommentar) und nur ausnahmsweise **Inhalt korrigieren** (Grund: Peilstab oder Tankanzeige, Fehler bei früherer Eingabe, Sonstiges; ohne Vorauswahl).
- **Beleg gleich erfassen:** Datei oder Foto (am Handy die Kamera) oder **mit dem Handy scannen** (der Computer zeigt einen QR-Code, das Handy öffnet einen Scanner, der Scan wird angehängt). Ein **Sprachmodell liest** Lieferant, Datum, Belegnummer, Summe, Liter und Literpreis; die Person prüft nur. Im Mock-up ist das Lesen erfunden.
- **Summe und Literpreis sind bei Treibstoff Pflicht**; daraus entsteht der durchschnittliche Treibstoffpreis (gewichtet nach Litern).
- **„Wer hat bezahlt?“** ist Pflicht, ohne Vorbelegung der Art: **Lieferschein** (der Verein zahlt, der Beleg wartet auf seine Abbuchung) oder **Privat vorgestreckt** (wird zur Auslage zur Prüfung; Person vorbelegt mit dem angemeldeten Nutzer, änderbar).
- Ohne Beleg zwei getrennte Wege: **„Beleg kommt später“** (Eintrag geht weiter, Nachreichen über „Beleg fehlt“) und **„Kein Beleg vorhanden“**: fragt, woher der Treibstoff kommt: **vereinseigener Treibstoff** (nichts zu belegen) oder **gekauft, Beleg fehlt** (Grund, optional Eigenbeleg mit dem bezahlten Betrag).
- **Uplift in Eile:** Ein Uplift braucht nur die Liter; Beleg, Preis und Bezahlung werden ausschließlich über „Beleg fehlt“ im Bordbuch nachgereicht.
- **Hinweis an den Piloten**, solange Belege zu seinen Uplifts fehlen: auffälliger Kasten mit „Zum Bordbuch“ in seiner Übersicht und im Bordbuch (Filter „Meine Flüge ohne Tankbeleg“); im AFP nur eine dezente Zeile.
- **Abweichende Liter:** Nennt der Beleg andere Liter als der Eintrag, wird deutlich gefragt („Wurden wirklich X L getankt?“): „X L übernehmen“ (Eintrag und Tankinhalt werden nachgezogen) oder „Y L stimmt“.
- **Öl wird nur gezählt:** Menge, kein Beleg, kein „Beleg fehlt“.

## Noch nicht im Mock-up

- **Reservierungen per Drag and Drop** verschieben und in der Größe ändern.
- **Echtzeit** im Kalender (Änderungen anderer sofort sichtbar).
- `[Richtung]` Bestehende Bordbuchdaten werden beim Umstieg einmalig importiert; danach nur neue Einträge.

## Offen

- `[Offen]` **Drag and Drop:** Bedienung und Konfliktfälle.
- `[Offen]` Ein Uplift nach der Freigabe eines AFP ändert die Zahlen des unterschriebenen AFP nicht; braucht es einen neuen AFP?
- `[Offen]` Tankbelege bei einem Flug, den ein anderes Mitglied als der Pilot bezahlt hat: Zahler ist wählbar, der Kassier prüft.
- `[Offen]` Der Handy-Scanner braucht eine kurzlebige, einmalige Adresse je QR-Code; Aufbewahrung der Scans und Datenschutz.
- `[Vorschlag]` **Flugzeuge, weiter:** Warnschwellen je Verein (Vorschlag: Dokumente 45 und 5 Tage, Komponenten 80, 90 und 95 %); Erinnerungsmails für Fälligkeiten; Stundenzähler (Hobbs, Tach) neben den Bordbuchstunden; Dichte des Treibstoffs je Flugzeug; Personengewichte in lb für Vereine, die so wiegen; Sperre je Dokument schaltbar, Ausnahme mit Begründung (z. B. Überführungsflug mit Genehmigung); Dokumentarten als Katalog.
- `[Vorschlag]` **Charterbetrieb als Modul, weiter:** Schulung (Flugschüler, Instruktor, Ausbildungsnachweis), Standby-Liste, längste Reservierungsdauer und Vorlaufzeit.
- `[Vorschlag]` Offline-Erfassung im Bordbuch mit späterem Abgleich.
- `[Vorschlag]` Ein Sprachmodell prüft Tank-Lieferscheine und Sammelrechnungen der Flugplätze gegen die Bordbuch-Einträge (siehe [Finanzen](08-finanzen.md)).
