# 06 · Manifest und Sprungtag

Der Menüpunkt **Manifest**: Tage anlegen, Flüge anlegen, Tandems und Sportspringer den Flügen zuordnen, Dienste planen, am Ende abrechnen und den Tag abschließen. Die Bedienung für den Koordinator muss schnell und intuitiv sein (Tablet).

## Im Mock-up

**Tage**
- Liste mit dem laufenden Tag oben („Zum Manifest“), darunter Kommende, Vergangene und Alle mit Pagination. „Alle“ zeigt erst die geplanten, dann die vergangenen Tage, jeweils neueste zuerst; ist nichts geplant, öffnet die Liste auf „Vergangene“.
- „Neuer Tag“: Datum, Flugzeug, Betriebszeit, Tandem-Zeitfenster, Dienste. Anlegen reserviert das Flugzeug mit Vorrang (überschneidende Pilotenreservierungen kommen auf Standby). Tag starten, bearbeiten, absagen (mit Grund).
- Ein noch nicht gestarteter Tag zeigt, dass er gestartet werden muss, damit Sportspringer einchecken können.

**Flüge**
- **Ein Knopf „+ Flüge anlegen“** öffnet eine Seitenleiste: Anzahl (1, 3, 6 oder Zahl), Zeit und Pilot sind **Vorschläge** (letzter Flug plus Standardabstand, Pilot des letzten Flugs) und änderbar; angelegt wird erst mit „Flug anlegen“ / „n Flüge anlegen“ (eine Bestätigung auch für einen Flug). Leere Flüge sind löschbar.
- Jeder Flug braucht einen **Piloten** (Berechtigung „Sprungflüge fliegen“); fehlt er, wird es nur gemeldet. „Pilot für alle …“ setzt ihn für alle noch nicht abgeflogenen Flüge.
- **Kein vorläufiger Schwerpunkt** (die Spritmenge kennt nur der Pilot). Stattdessen das **Gesamtgewicht der Springer** gegen Schwellen aus den Flugzeug-Details: grün, gelb, optional orange, über dem Maximum rot.
- Flugkarte: Plätze, Pilot, Gewicht, Stand des AFP (siehe [AFP](05-afp.md)). „Boarding starten“, „Abflug“ und „Gelandet“ ohne Begründung.
- **Keine Doppelbuchung:** dieselbe Person nie zweimal auf demselben Flug (im Mock-up nur in der Oberfläche verhindert).

**Sportspringer**
- **Check-in statt Buchung:** Es gibt keine Voranmeldung, nur Anwesenheit. Gewicht je Springer ist Pflicht.
- „Springer hinzufügen“ zeigt alle Sportspringer mit Stand (wartend, auf Flug n, n× gesprungen) und Gewicht. **Check-out** nimmt ihn aus der Warteliste und von nicht gestarteten Flügen; geflogene Flüge behalten ihn für die Verrechnung.
- **Mehrere Sprünge am Tag:** Nach der Landung ist er wieder wartend („n× gesprungen“). Er ist auf mehrere noch nicht abgeflogene Flüge planbar, auch während sein Flug in der Luft ist, nur nicht zweimal auf denselben. Die Sprünge eines Tages werden je Person zusammen verrechnet.
- **Nicht erschienen, zahlt den Platz** (damit die anderen fliegen): Platz bleibt belegt, niemand an Bord (zählt nicht fürs Gewicht), Belastung mit dem Sprungpreis. Alternativ „Von Flug nehmen“ ohne Gebühr.
- Ein abgelaufenes Dokument zeigt einen Badge mit dem Dokument („Medical abgelaufen“, gelb „zur Prüfung“), Klick öffnet die Dokumente des Mitglieds zum Erneuern (siehe [Mitglieder](03-mitglieder.md)).

**Zuordnen**
- Links die Wartenden (Sportspringer und Tandem-Gäste nach dem Check-in), „Schon eingeplant“, „In der Luft“, darunter die Erwarteten (gebucht, noch nicht da).
- Auswählen und „Hier einsetzen“, auf einen Flug ziehen, oder **„Auffüllen“**: erst Tandems (auch die im Fenster des Flugs erwarteten), dann Sportspringer, bis der Flug voll ist. **Erwartete Tandems haben Vorrang.**
- Erwartete Gäste lassen sich vorab einplanen; Boarding erst, wenn alle Tandem-Gäste eingecheckt sind.
- `[Entwurf]` **Person am Tag:** Tippen auf eine Zeile öffnet eine Seitenleiste mit allen Möglichkeiten (Flug, Gewicht −/+, Bar einzahlen, Abrechnen und auschecken, Check-in, Bezahlung, Verschieben, Nicht erschienen); der Kreis links wählt mehrere aus; kein „…“-Menü.

**Tandem**
- **Zeitfenster frei planbar:** je Fenster eigene Zeiten und eigene Anzahl Tandems („6 Tandems = 3 Flüge“), einzeln bearbeitbar; „+ Fenster“, „Gleichmäßig aufteilen“. Ein Tag ohne Fenster ist ein reiner Sportspringer-Tag, im Shop nicht buchbar. Je Fenster ein Streifen über den Flügen: eingeplant und ob die Flüge Platz haben.
- **Tandem-Buchungen** (Reiter): je Fenster die Gäste mit Stand, **Ticket- oder Gutschein-Nummer, Zahlstatus** (gelesen vom Ticket, nicht doppelt gepflegt) und Tandem-Master; Fenster wie im Shop (frei, ausgebucht, geschlossen, abschaltbar). Gast anlegen (Telefon, vor Ort), verschieben, stornieren, nicht erschienen, Vertrag ansehen.
- **Tandem-Master am Gast:** vor der Zuordnung oder direkt auf dem Flug, gespeichert an der Buchung, wandert mit dem Gast. Wählbar mit `manifest.tandem.master`, wenigste Tandems am Tag zuerst; ein Master fliegt pro Flug nur einen Gast. Ohne Master kein Boarding. Im AFP mit Name und Gewicht.
- **Zahlung am Gast:** „Überweisung offen“ stoppt das Boarding, außer es wird geklärt: **Zahlung ist da** (bar oder offene Überweisung aus Finanzen, wird dort gebucht) oder **Überweisungsbestätigung geprüft** (`manifest.payments.update`, sensibel). Letzteres ist keine Zahlung, es hält nur fest, wer geprüft hat; der Kassier sieht diese Fälle in Finanzen („Eingang erwartet“, „Schon geflogen“, beim Zuordnen oben mit „Nachweis“).
- **Tandem-Gast ohne Ticket:** Am Platz wird ein Ticket angelegt und bar bezahlt; es bleibt „Ticket kaufen, dann springen“.
- **Tandem-Check-in** als eigene Seite ohne Login für ein zweites Gerät (Link und QR im Tag): erst die Namen der heute Erwarteten (Vorname und Initial), dann der **Beförderungsvertrag** mit den Daten der Buchung; Name, Kontakt und Gewicht sind änderbar (der Gutschein kann von jemand anderem sein), die Buchung übernimmt die unterschriebenen Angaben. Haftungsausschluss sichtbar, jede Gesundheitserklärung einzeln bestätigt (kein schwerer Unfall, keine ernste Erkrankung, kein mentales Leiden, kein Alkohol in den letzten 12 Stunden). Danach eingecheckt, Vertrag als PDF an der Buchung. Deutsch und Englisch. `[Entwurf]` deutscher Wortlaut (übersetzt).

**Dienste**
- Dienste (z. B. Manifest-Koordinator, Shuttlebusfahrer) je Tag. In den Einstellungen je Dienst: **Pflicht oder optional**, Mindestzahl Personen, **erlaubte Funktionen** („1 aus x“; keine = jedes Mitglied).
- Mehrere Personen je Dienst mit **Stunden** (volle Stunden von–bis); **Tausch** („Ab [Stunde] übernimmt [Person]“). Angeboten werden Mitglieder mit erlaubter Funktion, wenigste Dienste zuerst („n× · h“).
- Fehlt ein Pflichtdienst, wird das **nur gemeldet** (am Dienst, im Tag, in der Tagesliste „Dienst fehlt“); der Tag lässt sich starten.
- Im Tag klein als Randnotiz, groß nur beim Bearbeiten.
- **Dienstplan:** kommende Tage mit Personen und Stunden, Lücken hervorgehoben; „Wer hat wie oft“ je Dienst („n× · h Stunden“, geleistet = Tag abgeschlossen oder abgesagt, dazu „+ n geplant“).

**Abrechnen am Tag**
- **Kassa immer aktuell:** Bargeld wird nie über den Tag gesammelt; jede Bar-Zahlung (Einzahlung, Tandem, Abrechnung) ist sofort eine eigene Kassabuchung mit Quittung.
- **„Abrechnen und auschecken“** (Check-out): heutige Sprünge mit Flügen und Preis, **nur „vom Konto“ (Standard) oder „bar“**. Bar darf weniger oder mehr sein; die Differenz ändert sichtbar das Betriebskonto („5,00 € fehlen, gehen vom Konto“ / „20,00 € mehr, kommt als Guthaben aufs Konto“, Stand vorher und nachher). Gebucht wird sofort.
- **Zusatzkosten** (Leihgebühr Rig, Packen, Rigging, Spesen …) je Verein frei definierbar, Preise mit „gültig ab“, Abgerechnetes behält Text und Preis.
- **Korrigieren ändert nie den Preis,** nur wie bezahlt wurde (Konto statt bar, andere Bar-Summe, Zusatzkosten; Sprünge über die Loads). Gebucht wird nur die Differenz.
- **Load bearbeiten** an gelandeten Flügen im Notfall: Springer tauschen, entfernen oder nachtragen; dezenter Zugang, Bestätigung mit den Folgen für die Abrechnung, Vermerk im Verlauf des Flugs. Wird ein schon abgerechneter Springer entfernt, bekommt er den Platz als Differenz gutgeschrieben; wird jemand nachgetragen, wird ihm der Sprung zusätzlich verrechnet.

**Tag abschließen**
- Jeder mit Manifest-Rechten für den Tag kann abschließen. Schritt **Flüge und Springer** (wer war auf welcher Load; korrigiert wird nur dort: „Nicht dabei“, „Springer fehlt? Nachtragen“), Schritt **Abrechnen** („Noch offen“ mit „Alle vom Konto abrechnen“, „Schon abgerechnet“ mit „Korrigieren“, Tandem-Gäste, „Kassa heute“), **Übersicht**, Fertig.
- **Tandem nicht geflogen:** je Gast „Verschieben“ (Grund: Wetter, Technik, Sonstiges; neuer Termin oder „Termin offen“; Ticket oder Gutschein bleibt gültig) oder „Nicht erschienen“ (verfällt, auch bei offener Überweisung). Eingecheckte sind mit „Verschieben“ vorbelegt, andere mit „Nicht erschienen“; „Kulanz: trotzdem verschieben“ mit Grund und Bestätigung; „Alle verschieben“. Sportspringer, die nicht gesprungen sind, zahlen nichts, außer bei „Nicht erschienen, zahlt den Platz“.
- **Übersicht vor dem Abschluss:** alle neuen Buchungen je Konto (Kassa, Bank „Eingang erwartet“, jedes Betriebskonto mit Stand vorher und nachher), als **vorläufig** markiert; die Mails (Tandem verschoben, Nicht erschienen, Konto im Minus) einzeln wählbar mit Vorschau.
- **Prüfung und Festschreibung:** Danach ist der Tag „Abgeschlossen, Prüfung offen“. **Kassier oder Obmann** (`manifest.close.confirm`, nicht wer abgeschlossen hat) prüft und korrigiert selbst („Betrag korrigieren“ bucht die Differenz, steht auf dem Beleg); es gibt keinen Weg zurück an das Manifest. „Prüfen und festschreiben“ sperrt den Tag. Aufgabe „n Tagesabschlüsse prüfen“ in der Übersicht.
- **„Konto im Minus“** geht erst beim Festschreiben hinaus, mit dem Stand dann; wer nicht mehr im Minus ist, bekommt nichts.
- Kassabuchungen eines nicht festgeschriebenen Tags sind in Finanzen als **vorläufig** markiert.
- **Tagesabschluss-Beleg** (TA-JJJJ-MM-TT): Kassa heute mit Uhrzeiten, wer ins Minus kam, eingelöste Gutscheine, je Mitglied Flüge, Sprünge, Betrag, Bezahlung, Stand vorher/nachher, je Tandem-Gast eine Zeile, „Tandem nicht geflogen“, Unterschriften.

**Einstellungen** (Manifest > Einstellungen, `manifest.settings.edit`, sensibel)
- **Sprungpreis** für Sportspringer, versioniert wie die Betriebsarten (gilt ab dem Tag der Änderung, frühere Preise mit von–bis, ein Sprungtag rechnet mit dem Preis seines Tags).
- Standardabstand zwischen Flügen, Standard-Flugzeit (Cycle Time), Standard-Betriebszeit, Dienste, Zusatzkosten.

## Noch nicht im Mock-up

- **Doppelbuchung in der Datenbank verbieten** (nicht nur in der Oberfläche).
- **Plätze je Flugzeug** aus den Flugzeug-Details (im Mock-up ein fester Wert).
- **Echtzeit** zwischen Manifest, AFP und weiteren Tablets.
- **Absicherung des Check-in-Geräts** (Kopplung statt offenem Link) und Vergabe der Mitgliedschaft beim Check-in.
- `[Richtung]` Preisprofile mit Ausnahmen pro Mitglied und Sprungkarten; Warnen statt Blockieren bei abgelaufenen Dokumenten oder Überladung; **Boarding-Anzeige** für einen zweiten Bildschirm; **Offline-Betrieb** der Tablets; ein Ablauf (Plan, Aktiv, Abschluss) statt vieler Dialoge; Mails über Regeln.

## Offen

- `[Offen]` **Tandem-Buchungssystem:** feste Slots, Zeitfenster (Mock-up) oder nur ein Tageskontingent; was der Shop zeigt; ob eine Buchung einem Flug nur vorläufig zugewiesen wird.
- `[Offen]` **Tandem-Check-in, Rest:** Gäste ohne Buchung; Mitgliedschaft je Gästeart.
- `[Offen]` **Nicht erschienen mit offener Zahlung:** bleibt die Forderung oder wird sie storniert? Ticket mit „Termin offen“ als eigener Status? Behält ein verschobener Gast den unterschriebenen Vertrag (das Mock-up löscht ihn)?
- `[Offen]` „Verschieben“ oder „Nicht erschienen“ aus der Seitenleiste wirkt sofort, der Gast fehlt dann im Tagesabschluss; „Nicht erschienen, zahlt den Platz“ steht noch auf der Flugkarte.
- `[Offen]` Die Flugkarte lässt einen Gast ohne Ticket noch einsteigen.
- `[Offen]` Muss ein fehlender Pilot vor dem Abschluss gesetzt sein? Braucht „Flug streichen“ einen Grund?
- `[Offen]` Korrekturen bei der Prüfung betreffen nur Beträge der Mitglieder, nicht Gäste oder Bargeld. Wird bei einer Korrektur weniger bar gezahlt: eigene Quittung? Mehrere Zusatzkosten eines Mitglieds zu einer Zeile zusammenfassen?
- `[Offen]` Tagesabschluss-Beleg als Nachweis für Bargeld: reicht er, oder braucht der Rechnungsprüfer Unterschriften von Übergeber und Übernehmer?
- `[Offen]` Ob die Springergewicht-Schwellen mit Ausrüstung und Tandem-Master gemeint sind.
- `[Vorschlag]` **Sprungbetrieb nach Tandem und Sport auswerten** ohne Buchung: je Flug die Plätze (Tandem-Paar 2, Sportspringer 1, bezahlter Platz mitgezählt) auf beide Arten verteilen und die Flugkosten anteilig zeigen. Alternative, falls buchhalterisch nötig: automatische Aufteilung je Flug nach Platzanteil auf zwei Kostenstellen.
- `[Vorschlag]` Modul Skydive teilen in **Tandem** (Shop, Tickets, Check-in) und **Sportspringer**.
- `[Vorschlag]` Hinweis auf offene Zahlung am Gast-Kiosk; Bargeldübergabe an die Bank als Umbuchung direkt aus dem Tagesabschluss-Beleg.
