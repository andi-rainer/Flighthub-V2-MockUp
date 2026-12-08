# Recherche `[Recherche]`

Funde aus dem Internet, ungeprüft, keine Rechtsberatung. Nichts davon ist beschlossen; was daraus folgt, steht als `[Offen]` oder `[Vorschlag]` im jeweiligen Thema.

## Vergleichbare Produkte

Herstellerseiten von Burble und Vereinsflieger ließen sich nicht abrufen; die Angaben stammen aus Artikeln, App-Beschreibungen und einer Händler-PDF.

- **Burble** (kommerziell, rund 130 Dropzones): Buchung, Empfang, Manifest und Berichte aus einer Datenbank. App: Check-in, Selbst-Manifest, Load-Organizing, Transaktionsverlauf, Einzahlen vom Handy, elektronisches Logbuch, Notruf mit GPS bei Außenlandung. Quellen: [Skydivemag](https://www.skydivemag.com/new/2017-01-06-burble-burble-no-toil-nor-trouble/), [App Store](https://apps.apple.com/app/id835467501), [Parachutist](https://parachutist.com/Article/burble-and-sigma-to-integrate)
- **Skyproc** (offen, [GitHub-Wiki](https://github-wiki-see.page/m/skygeek/skyproc/wiki/Introduction)): Manifest-Zugang nur mit zeitlich begrenzter Freigabe („Clearance“), die zeigt, wer am Platz ist; Preisprofile mit Ausnahmen pro Mitglied; Boarding-Anzeige auf zweitem Bildschirm oder Ausdruck; läuft offline lokal; Berichte aus archivierten Loads.
- **Vereinsflieger** (DACH): rollenbasierte Rechte, Flugbuch mit Offline-Erfassung und späterem Abgleich. Quelle: [Händler-PDF 2023](https://lam.akaflieg.tu-darmstadt.de/hyperkitty/list/anwaerter@akaflieg.tu-darmstadt.de/message/SMFWSFR66TFSWLXHWR7LDXTHD2GW6ACM/attachment/4/01_vereinsflieger2023-04D.pdf). Zu Abrechnung und Buchhaltung nichts Belastbares gefunden.
- **Vereinssoftware allgemein:** Beiträge errechnen, Rechnung, SEPA-Lastschrift (braucht Mandat), Mahnwesen, Kontoauszug per SEPA-Schnittstelle abrufen und mit offenen Rechnungen abgleichen. Quellen: [LSB Sachsen-Anhalt](https://lsb-sachsen-anhalt.vibss.de/vereinsmanagement/vereinsfuehrung/verwaltung-organisation-planung/verwaltung/mitgliederverwaltung-im-verein?type=123), [VereinOnline-Leitfaden](https://www.VereinOnline.org/VereinOnline_Leitfaden_Buchhaltung.pdf)
- **Open-Source-Buchhaltung** (Firefly III, ERPNext, Odoo): keine belastbaren Angaben zu Regeln oder Belegabgleich gefunden.

## Belegprinzip und Vereinsrecht (Österreich)

- **Belegprinzip:** § 131 BAO verlangt, dass jeder Geschäftsfall von der Entstehung bis zur Abwicklung verfolgbar ist, Bareingänge und -ausgänge täglich einzeln festgehalten und Änderungen protokolliert werden; § 132 BAO: 7 Jahre Aufbewahrung, digital zulässig. Bei Einnahmen ist der Ausgangsbeleg (Gutschein, Ticket, Rechnung, Beitragsvorschreibung, Einzahlungsbestätigung) der Beleg, bei Bankzinsen und Spesen der Kontoauszug. Eine Norm „Belegsumme exakt gleich Zahlung“ gibt es nicht; nachvollziehbar wird es mit begründeten Differenzposten (Skonto, Spesen, Rundung). Eigenbeleg nur, wenn kein Fremdbeleg zu bekommen ist; zwei Unterschriften sind Praxis, nicht Pflicht. Quellen: [§ 131 BAO](https://www.jusline.at/gesetz/bao/paragraf/131), [§ 132 BAO](https://www.jusline.at/gesetz/bao/paragraf/132), [USP Belegnachweis](https://www.usp.gv.at/steuern-finanzen/steuerliche-gewinnermittlung/weitere-informationen-zur-steuerlichen-gewinnermittlung/betriebseinnahmen-und-ausgaben/belegnachweis.html), [BMF Vereine und Registrierkassen](https://bmf.gv.at/themen/steuern/spenden-gemeinnuetzigkeit/haeufig-gestellte-fragen-zu-vereinen-gemeinn%C3%BCtzigkeit-und-registrierkassenpflicht.html), [WKO Gutscheine](https://www.wko.at/steuern/umsatzsteuerliche-behandlung-von-gutscheinen).
- **§ 21 Vereinsgesetz:** Einnahmen-Ausgaben-Rechnung samt Vermögensübersicht innerhalb von fünf Monaten nach dem Rechnungsjahr, laufende Aufzeichnung aller Einnahmen und Ausgaben, zwei Rechnungsprüfer. Empfohlen: Kassabuch mit Belegnummer ohne nachträgliche Änderung. Aufbewahrung meist sieben Jahre, Quellen widersprechen sich. Quellen: [Jusline § 21](https://www.jusline.at/gesetz/verg/paragraf/21.pdf), [Forum Media](https://www.forum-media.at/gesellschaftsrecht/Vorschriften/Vereinsgesetz-2002/4.-Abschnitt/21.-Rechnungslegung).
- **Fragen an die Steuerberatung:** Tandem-Gäste mit Barzahlung am Sprungtag: unentbehrlicher Hilfsbetrieb (keine Beleg- und Registrierkassenpflicht) oder entbehrlicher Betrieb (Belegerteilungspflicht ab dem ersten Barumsatz, Registrierkasse ab 15.000 € Umsatz und 7.500 € bar)? Gutschein als Einzweckgutschein (Steuer bei Ausstellung) oder Mehrzweckgutschein, Umsatzsteuerpflicht des Vereins? Spendenbestätigung nur bei Spendenbegünstigung (seit 2024 auch Sport möglich).

## SEPA-Lastschrift: Folgen außerhalb der Programmierung

Allgemeine Eckpunkte; die Bedingungen legt die eigene Bank fest.

- Vereinbarung mit der Bank für Basis-Lastschriften (Prüfung des Vereins, Entgelte pro Einzug und Rücklastschrift, Einreichfristen).
- Gläubiger-Identifikationsnummer des Vereins.
- Mandat jedes Mitglieds (unterschrieben, aufbewahren, IBAN erfassen); denkbar als Zusatzfeld im Aufnahmeantrag mit PDF-Ablage.
- Vorab-Information vor jedem Einzug (die Rechnung kann das erfüllen, Frist meist 14 Tage).
- Rücklastschriften: bei autorisierten Einzügen innerhalb von 8 Wochen möglich; kostet Gebühren und braucht einen Ablauf in der Software.
- Die Software erzeugt eine Datei, die der Kassier im Online-Banking freigibt (Vier-Augen-Prinzip möglich).
