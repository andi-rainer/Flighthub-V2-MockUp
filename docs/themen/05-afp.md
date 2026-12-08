# 05 · AFP und Betriebsarten

Der AFP (Abbreviated Flight Plan) ersetzt das Papierformular für Masse, Schwerpunkt und Treibstoff. Betriebsarten bestimmen Preis und Verbuchung jedes Flugs.

## Im Mock-up

**AFP**
- Eigene Seite, kein Dialog; Schritte hintereinander, vor und zurück möglich. `[Entwurf]` für die Schritte: Flug, Beladung, Treibstoff, Prüfung und Freigabe, Zeiten. Funktioniert auf iPad mini und Smartphone (Ausfüllen am Flugzeug, getrennt von der Dropzone).
- Inhalt: Personen mit Gewicht, Treibstoff, Leermasse, Vergleich mit MTOW, Schwerpunkt, Endurance aus der Spritmenge; nach der Landung Remaining Fuel und Remaining Endurance (vorher „–“). **Treibstoff und Endurance beim Start** stehen klar sichtbar.
- **AFP nur für Skydive.** Andere Flüge heißen „Flug beginnen“, mit derselben Logik; dort fragt die Seite nach der Betriebsart. Vorausgefüllte Gewichte nur bei Skydive; bei Charter trägt immer der Pilot ein.
- **Masse und Schwerpunkt** müssen vor Off-block im Limit sein.
- **Zeiten:** Off-block, Take-off, Landing, On-block in dieser Reihenfolge; Off-block und Take-off sowie Landing und On-block dürfen gleich sein, zwischen Take-off und Landing mindestens eine Minute. Die berechnete Flugzeit ist nicht direkt änderbar.
- **Treibstoff im AFP:** „Im Tank laut System“ (Stand nach dem letzten Eintrag), Abgetankt, Inhalt korrigieren (Ausnahme), Uplift vor dem Flug (nur Liter genügen) und nach dem Flug; Uplift und De-fueling zählen sofort in die Endurance. Der Inhalt wird nicht frei getippt. Mit „Flug abschließen“ entsteht der Bordbuch-Eintrag. Details zu Belegen: [Bordbuch](04-flugzeuge-bordbuch.md).
- **Alternate:** Neben der geplanten Flugzeit die **Flugzeit zum Alternate**, je Flug vom Piloten (keine Vorgabe des Vereins, 0 möglich, ohne sie keine Freigabe). **Geplante Flugzeit + Alternate + Reserve** müssen vor dem Flug im Tank sein (Prüfung „Endurance“; der Treibstoffschritt nennt die Mindestmenge).
- **Freigabe mit Unterschrift:** Der Pilot bestätigt die **ordnungsgemäße Vorflugkontrolle** und unterschreibt. Es entsteht ein **PDF** (Nachweis von Masse und Schwerpunkt für Kontrollen), das per Mail an den Piloten geht und im AFP jederzeit geöffnet werden kann. Dokument und Freigabe sagen klar, dass der **Pilot verantwortlich** ist, dass die Angaben stimmen und mit AFM/POH übereinstimmen. Der Knopf heißt „AFP freigeben und an {E-Mail} senden“.
- **Inhalt des PDF:** Briefkopf nur Logo und Name (keine Adresse, IBAN oder ZVR-Zahl); Prüfungen nur „Gewichte vollständig“, „Treibstoff“, „Endurance“; Beladung, Moment, Diagramm, Zeiten (Flug, Alternate, Reserve), Bestätigung, Unterschrift.
- **Fehlen Gewichte oder CG-Grenzen des Flugzeugs,** ist kein Nachweis möglich, ein Flug aber schon: gelber Hinweis, der Pilot bestätigt („Ich habe verstanden …“), selbst für den Nachweis zu sorgen und ihn zu verantworten; kein PDF.
- **Manifest und AFP sind getrennt:** Das Manifest bereitet keinen AFP vor; ab dem eingetragenen Piloten gehört er dem Piloten. Das Manifest kann Boarding und die weiteren Stufen ohne Grund schalten, Eingaben im AFP überschreiben das. Ändert der Pilot im AFP den Piloten, ändert er sich am Flug.
- **Off-block setzt den Flug auf „In der Luft“**, auch im Manifest.
- Im Manifest: offener AFP als Marke „AFP offen“ mit Link; freigegeben nur „AFP freigegeben um …“ und dezent „M&B-PDF“; nach der Landung eine Marke „Gelandet · Landezeit“ mit Symbol für den Nachweis.
- **Der eingetragene Pilot startet den AFP in einem Schritt:** „Dein nächster Flug“ mit „AFP starten“ ganz oben in der Übersicht; Menüpunkt „Mein Flug“ nur, solange heute Flüge mit ihm offen sind. Nach Abschluss steht der nächste Flug bereit.
- **Standard-Flugzeit (Cycle Time)** aus den Manifest-Einstellungen ist die Vorgabe der geplanten Flugzeit.
- **Der AFP ist konfigurierbar und ganz abschaltbar** (siehe [Vereinseinstellungen](09-vereinseinstellungen.md)): ein/aus, Vorflugkontrolle mit Unterschrift und PDF, PDF per Mail, Reserve in Minuten. Ausgeschaltet gibt es keine AFP-Oberfläche, auch kein „Flug beginnen“; Flüge trägt der Pilot im Bordbuch ein, bei Sprungflügen schaltet das Manifest Boarding und Status.
- `[Entwurf]` Sperre nach der Freigabe; Erinnerungsmail 60 Minuten vorher; Resttreibstoff des letzten Flugs als Vorgabe für den nächsten.

**Betriebsarten**
- Jeder Flug hat eine Betriebsart mit eigenem **Preis je Flugminute je Flugzeug** und eigener **Standard-Verbuchung** („Wer bezahlt“: Betriebskonto des Piloten oder Kostenstellen, mit Prozenten, Summe 100). Ohne Preis ist die Betriebsart für das Flugzeug nicht möglich (Sprungbetrieb nur mit Absetzflugzeug).
- **Preise gelten nie rückwirkend:** Eine Änderung von Preis oder Verbuchung legt eine neue Version ab dem Tag der Änderung an; die alte wird archiviert (von–bis, nur lesbar). Eingetragene und verrechnete Flüge behalten Preis und Verbuchung. Name und „wählbar“ ändern den Verlauf nicht.
- **Sprungbetrieb wird auf eine Kostenstelle gebucht**, nicht nach Tandem und Sport aufgeteilt. Beispiele: Wartungsflug halb Pilot, halb Verein; Charter ganz auf den Piloten.
- Liste unter Vereinseinstellungen > Betriebsarten mit Preisen je Minute und Flugzeug und der Verbuchung in Worten („50 % Pilot, 50 % Verein allgemein“), Schalter „wählbar“. Klick öffnet die Detailansicht mit allen Feldern, einem Beispiel für 30 Minuten und **Löschen mit zwei Bestätigungen**; kein Aktionsmenü. Der Sprungbetrieb ist markiert, nicht lösch- oder abschaltbar.
- „Flug beginnen“ und Bordbuch bieten nur wählbare Betriebsarten mit Preis für das Flugzeug an. In den Flugzeug-Details unter „Kosten“ stehen die Preise je Betriebsart.
- Der Kassier bestätigt die Verbuchung jedes Flugs (siehe [Finanzen](08-finanzen.md)).

## Noch nicht im Mock-up

- **Echtzeit:** Eingaben des Piloten erscheinen sofort im Manifest auf anderen Geräten (im Mock-up nur im selben Browser).

## Offen

- `[Offen]` Ein Uplift nach der Freigabe ändert die Zahlen des unterschriebenen AFP nicht; braucht es einen neuen AFP?
- `[Offen]` Ob die Springergewicht-Schwellen das reine Gewicht meinen (Mock-up) oder mit Ausrüstung und Tandem-Master.
- `[Offen]` Erträge aus Flügen auf welcher Kostenstelle (eine Betriebsart braucht eventuell „Ertrag auf Kostenstelle“), siehe [Finanzen](08-finanzen.md).
- `[Vorschlag]` **Betriebsarten, weiter:** Preisversion mit Startdatum in der Zukunft; archivieren statt löschen, sobald Flüge sie nutzen; Preis je Mitglied oder Mitgliedschaft.
