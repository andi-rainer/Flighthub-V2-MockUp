# 05 · AFP und Betriebsarten

## Spezifikation

### Zweck des AFP

Der AFP (Abbreviated Flight Plan) ist **Flugvorbereitung und Echtzeiterfassung für Absetzflüge**: Masse und Schwerpunkt, Treibstoffplanung, Freigabe durch den Piloten, danach die Zeiten. Er ersetzt das Papierformular und erzeugt den Bordbuch-Eintrag.

Charterflüge werden in der Regel ohne AFP von Hand ins Bordbuch eingetragen. Wer eine Reservierung hat, kann den AFP freiwillig auch für einen Charterflug verwenden; dann wählt er die Betriebsart und trägt alle Gewichte selbst ein.

### Ablauf

Fünf Schritte, vor und zurück möglich, am Tablet oder Handy im Flugzeug bedienbar:

1. **Flug:** Flugzeug, Pilot, geplante Flugzeit (Vorgabe aus dem Manifest, überschreibbar), Flugzeit zum Alternate (je Flug vom Piloten, mindestens 5 Minuten).
2. **Beladung:** Personen mit Gewicht und Station; bei Absetzflügen aus dem Manifest übernommen und änderbar.
3. **Treibstoff:** Inhalt laut System (Rest des letzten Flugs), abtanken, betanken, Korrektur als Ausnahme. Daraus Treibstoff und Endurance beim Start.
4. **Prüfung und Freigabe:** Gesamtmasse, Schwerpunkt mit Diagramm, Endurance. Nötig ist **Flugzeit + Alternate + Reserve**.
5. **Zeiten:** Off-block, Take-off, Landing, On-block in dieser Reihenfolge, zwischen Take-off und Landing mindestens eine Minute. Daraus Flugzeit, Resttreibstoff und Rest-Endurance.

### Freigabe

- Der Pilot bestätigt die Vorflugkontrolle und die Richtigkeit der Angaben nach AFM/POH und unterschreibt. Off-block geht erst nach der Freigabe.
- Mit der Freigabe entsteht ein **unveränderliches PDF** als Nachweis für Kontrollen: schlichter Briefkopf, Beladung, Prüfung der Gewichte, Momente, Diagramm, Treibstoff, Endurance, Bestätigung, Unterschrift. Es wird abgelegt, ist jederzeit abrufbar und geht optional per Mail an den Piloten.
- **Jede Änderung danach** (Beladung, Pilot, auch eine neue Betankung) hebt die Freigabe auf und verlangt eine neue Freigabe mit neuem PDF. Das alte bleibt als ersetzt abgelegt.
- **Außerhalb der Grenzen** keine Freigabe. Fehlen dem Flugzeug die Daten für Masse und Schwerpunkt, darf der Pilot fliegen, wenn er bestätigt, den Nachweis selbst zu führen; dann entsteht kein PDF. Die Endurance wird auch dann geprüft.

### Zusammenspiel mit dem Manifest

- Das Manifest liefert nur Vorgaben: Personen, Gewichte, geplante Flugzeit. **Beladung, Betankung, Freigabe und Zeiten verantwortet allein der Pilot.**
- Ändert sich die Beladung im Manifest nach der Freigabe, wird der AFP als überholt markiert.
- Der AFP meldet den Flugstatus zurück (freigegeben, in der Luft, gelandet). Das Manifest kann den Status selbst setzen; Eingaben im AFP gehen vor. Ein Pilotenwechsel im AFP gilt auch am Flug im Manifest.
- Der eingetragene Pilot sieht seinen nächsten Flug auf der Übersicht und startet den AFP mit einem Schritt.

### Konfiguration

Je Verein: AFP ein/aus, Unterschrift und PDF ein/aus (ohne beides genügt für die Freigabe die Bestätigung des Piloten; die Prüfungen gelten immer), PDF per Mail ein/aus, Reserve in Minuten, Erinnerungsmail vor dem Flug (Standard aus, Zeitpunkt einstellbar). Ohne AFP trägt der Pilot Flüge im Bordbuch ein, und das Manifest führt den Flugstatus.

**Offline:** Ein begonnener AFP funktioniert ohne Verbindung weiter und gleicht sich danach ab. Alle anderen Bereiche brauchen eine Verbindung.

### Betriebsarten

- Jeder Flug hat eine Betriebsart (z. B. Charter, Schulung, Privat, Sprungbetrieb, Wartungsflug). Sie legt fest, **wer bezahlt**: das Betriebskonto des Piloten, der Verein über Kostenstellen oder eine Aufteilung in Prozent (Summe 100).
- **Betriebsarten selbst** (Name, Verbuchung, aktiv) stehen in den Vereinseinstellungen. **Die Preise stehen beim Flugzeug** (Reiter Kosten): je Betriebsart ein Preis pro Flugminute. Dort sieht man sie neben den tatsächlichen Kosten pro Stunde. Ohne Preis ist die Betriebsart für das Flugzeug nicht wählbar; Sprungbetrieb ist nur bei Absetzflugzeugen möglich.
- **Preise und Verbuchung sind versioniert**, mit Startdatum heute oder in der Zukunft, nie rückwirkend. Ein Flug rechnet mit der Version seines Flugtags.
- Verwendete Betriebsarten werden archiviert, nicht gelöscht. Der Sprungbetrieb ist fest vorhanden, solange das Modul Sprungbetrieb aktiv ist.
- **Sprungbetrieb zahlt der Verein** auf einer Kostenstelle, ohne Aufteilung nach Tandem und Sport; die Einnahmen kommen aus Tickets und Sprüngen.
- Alle Mitglieder zahlen denselben Preis. Ein Preis je Mitgliedschaft ist nicht vorgesehen; das Datenmodell soll ihn später zulassen.

## Stand Mock-up

- Eine Änderung nach der Freigabe erzeugt keinen neuen AFP. Alternate lässt 0 Minuten zu. Betanken geht im AFP auch nach dem Flug.
- Fehlen die Daten für Masse und Schwerpunkt, geht die Freigabe noch trotz zu geringer Endurance.
- Preise werden bei den Betriebsarten gepflegt, beim Flugzeug nur angezeigt; kein Startdatum in der Zukunft; Löschen statt Archivieren.
- Offline, Echtzeit und die Erinnerungsmail fehlen.
