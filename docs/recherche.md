# Recherche

Grundlage für Entscheidungen in den Themen. Stand der Quellen beim Lesen, keine Rechts- oder Steuerberatung. Was mit „nicht belegt“ markiert ist, stammt aus Fachwissen ohne gelesene Quelle.

## Vergleichsprodukte

### Icarus Manifest (Dropzone-Software, [icarus-manifest.de](https://icarus-manifest.de/))

| Was es kann | Was FlightHub daraus übernimmt |
|---|---|
| Gast bucht online Tag und Zeit, das Manifest bestätigt und setzt ihn später auf einen Load | Zeitfenster mit vorläufiger Zuordnung, drei Buchungsmodi ([06](themen/06-manifest.md)) |
| Bildschirm am Platz mit Loads, Countdown, Stand live | Anzeige für den Platz ([06](themen/06-manifest.md)) |
| Springer sehen Konto, Sprünge und Belege in einer Web-App ohne App-Store und checken sich selbst ein | Eine Anwendung für alle Geräte, Selbst-Check-in ([01](themen/01-grundlagen.md), [06](themen/06-manifest.md)) |
| Vertrag aus Vorlage, online unterschrieben, PDF in der Akte | Beförderungsvertrag mit Siegel ([06](themen/06-manifest.md)) |
| Rechnungen mit lückenlosem Nummernkreis, nach Ausstellung gesperrt, Storno, E-Rechnung | Ausgangsrechnungen ([08](themen/08-finanzen.md)) |
| Kassenbuch mit gesperrten Einträgen, Tagesabschluss nach Bar, Karte, Konto | Kassabuch, Tagesabschluss ([06](themen/06-manifest.md), [08](themen/08-finanzen.md)) |
| Gutscheinshop mit Stripe, Gutschein als PDF | Shop ([07](themen/07-tickets-shop.md)) |

Nicht übernommen: Vergütungskonten für Tandem-Master, Dienstplan für Angestellte, Rigging-Verwaltung, Ausbildungsakten für Springer.

### Vereinsplaner (Vereinssoftware aus Österreich, [vereinsplaner.at](https://vereinsplaner.at/funktionsubersicht))

| Was es kann | Was FlightHub daraus übernimmt |
|---|---|
| Bankschnittstelle mit laufendem Abgleich, Buchung direkt mit Rechnung verknüpft ([Finanzverwaltung](https://vereinsplaner.at/f/finanzverwaltung-fuer-vereine)) | Bankabgleich mit Vorschlägen ([08](themen/08-finanzen.md)) |
| Zweckbetrieb und wirtschaftlichen Betrieb getrennt abbilden, wählbarer Kontenplan (z. B. SKR42) | Steuerbereich je Kostenstelle, Länderprofil ([08](themen/08-finanzen.md), [09](themen/09-vereinseinstellungen.md)) |
| E-Rechnungen erstellen und auslesen, Beleg per Foto | Belege, Ausgangsrechnungen ([08](themen/08-finanzen.md)) |
| Beiträge automatisch einziehen, abgelehnte Zahlungen sichtbar ([Beitragseinzug](https://vereinsplaner.at/f/automatischer-mitgliedsbeitragseinzug-fuer-vereine)) | Lastschrift als Modul, Rücklastschriften ([08](themen/08-finanzen.md)) |
| Beitrittsformular als Baukasten, Datenimport beim Umstieg | Formular-Editor, Import ([03](themen/03-mitglieder.md)) |

Nicht übernommen: Chat, Umfragen, News, Geräteverleih, Spendenbescheinigungen.

## Gutscheine

- **Österreich:** Bezahlte Gutscheine ohne Befristung gelten 30 Jahre. Eine Befristung auf drei Jahre oder weniger in allgemeinen Bedingungen ist unzulässig; anerkannt wurde ein Modell mit einem Jahr Gültigkeit und danach drei Jahren Umtausch oder Auszahlung ([WKO](https://www.wko.at/vertragsrecht/gutscheine-befristung), [OGH](https://www.ogh.gv.at/entscheidungen/entscheidungen-ogh/thermengutscheine-verfallen-nicht-schon-nach-zwei-jahren/)).
- **Deutschland:** Verjährung drei Jahre ab Ende des Kaufjahrs. Kürzere Fristen von einem Jahr sind unwirksam; danach bleibt ein Anspruch auf den Wert abzüglich entgangenem Gewinn ([Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/gutscheine-als-geschenk-so-lange-sind-sie-gueltig-13861)).
- **Folgerung:** Ein automatischer Verfall ist riskant. Daher verfällt in FlightHub nichts von selbst; nach dem Ablauf entscheidet der Verein aus Kulanz, mit oder ohne Aufzahlung. Besteht ein Gast in der gesetzlichen Frist auf Einlösung, kann er im Recht sein. Eine Quelle, die die Aufzahlung bestätigt, wurde nicht gefunden.
- **Keine Barablöse:** Zum Ausschluss wurde keine eigene Quelle gelesen. Solange der Wert nicht verfällt, ist er gut vertretbar. Wird ein Gutschein dagegen kurz befristet, verlangen die genannten Quellen Umtausch oder Auszahlung. Der Widerruf bleibt in jedem Fall.
- **Widerruf:** 14 Tage bei Verkauf im Internet, auch für online gebuchte Leistungen vor Ort ([WKO](https://www.wko.at/internetrecht/ruecktrittsrecht-bei-dienstleistungen-im-internet)). Ausgenommen sind Freizeitleistungen mit bestimmtem Zeitpunkt oder Zeitraum ([§ 18 Abs 1 Z 10 FAGG](https://www.jusline.at/gesetz/fagg/paragraf/18)): Tickets ja, Gutscheine nein. In Deutschland ist ein Widerrufsbutton im Shop seit Juni 2026 Pflicht, in Österreich ist die Umsetzung im Gang.
- **Rücklage:** Bezahlte Gutscheine sind eine Verbindlichkeit. Ein Finanzamt hat den Ansatz alter Gutscheine nach der tatsächlichen Einlösequote gekürzt ([Forvis Mazars](https://www.forvismazars.com/at/de/insights/blog-beitraege/kauf-und-geschenkgutscheine)). Eine Pflicht, den vollen Betrag als Geld vorzuhalten, wurde nicht gefunden; daher zwei Zahlen: Verbindlichkeit und Durchführungsreserve.
- **Umsatzsteuer:** Einzweckgutschein bei Ausgabe, Mehrzweckgutschein bei Einlösung ([WKO](https://www.wko.at/steuern/umsatzsteuerliche-behandlung-von-gutscheinen)).

## Steuern und Aufzeichnung

### Österreich

- **Bereiche gemeinnütziger Vereine** ([BMF](https://www.bmf.gv.at/themen/steuern/spenden-gemeinnuetzigkeit/haeufig-gestellte-fragen-zu-vereinen-gemeinnuetzigkeit-und-registrierkassenpflicht.html)): unentbehrlicher Hilfsbetrieb (steuerfrei, Erleichterungen bei Einzelaufzeichnung, Registrierkasse und Beleg), entbehrlicher Hilfsbetrieb (steuerpflichtig mit Freibetrag 10.000 € im Jahr), begünstigungsschädlicher Betrieb (bis 100.000 € Umsatz im Jahr unschädlich). Umsatzsteuer: in den Hilfsbetrieben in der Regel keine, dann auch kein Vorsteuerabzug.
- **Registrierkasse** ab 15.000 € Jahresumsatz und 7.500 € Barumsatz, je wirtschaftlichem Betrieb gerechnet. Karte am Platz zählt als Barumsatz, Online-Zahlung und Überweisung nicht ([WKO](https://www.wko.at/steuern/registrierkassen-belegerteilungspflicht)).
- **Belege:** Jeder Geschäftsfall ist nachvollziehbar, Änderungen sind protokolliert, Aufbewahrung sieben Jahre ([§ 131](https://www.jusline.at/gesetz/bao/paragraf/131), [§ 132 BAO](https://www.jusline.at/gesetz/bao/paragraf/132)). Eigenbeleg nur, wenn kein Fremdbeleg zu bekommen ist ([USP](https://www.usp.gv.at/steuern-finanzen/steuerliche-gewinnermittlung/weitere-informationen-zur-steuerlichen-gewinnermittlung/betriebseinnahmen-und-ausgaben/belegnachweis.html)); zwei Unterschriften sind Praxis, keine Pflicht.
- **Rechnungslegung:** Einnahmen-Ausgaben-Rechnung samt Vermögensübersicht binnen fünf Monaten, zwei Rechnungsprüfer ([§ 21 Vereinsgesetz](https://www.jusline.at/gesetz/verg/paragraf/21.pdf)).

### Deutschland

- Gemeinnützige Vereine müssen Mittel grundsätzlich zeitnah verwenden; Rücklagen sind in bestimmtem Umfang erlaubt ([§ 62 AO](https://ao.bundesfinanzministerium.de/ao/2025/Abgabenordnung/Zweiter-Teil/Dritter-Abschnitt/Paragraf-62/inhalt.html)).
- **Kasse:** Eine elektronische Kasse ist nicht Pflicht. Wer eine nutzt, braucht eine technische Sicherheitseinrichtung (TSE) und gibt Belege aus; Software ohne Kassenfunktion fällt nicht darunter ([BMF](https://www.bundesfinanzministerium.de/Content/DE/FAQ/FAQ-steuergerechtigkeit-belegpflicht.html)). **Vor einem Einsatz in Deutschland klären**, ob die Barerfassung in FlightHub als Kassenfunktion gilt.
- **E-Rechnung** (Pflicht zum Empfang zwischen Unternehmen seit 2025, zum Ausstellen gestaffelt ab 2027; Angabe von [Icarus](https://icarus-manifest.de/)).
- Aufbewahrung: Bücher und Abschlüsse zehn Jahre, Buchungsbelege acht (§ 147 AO, nicht belegt).

## Zahlungsverkehr

- **Stripe** erstellt auf Wunsch Rechnungen ([Doku](https://docs.stripe.com/payments/checkout/receipts)), aber nur für eigene Zahlungen. Damit Bar, Überweisung und Online denselben Nummernkreis haben, stellt FlightHub alle Belege selbst aus. Der Auszahlungsbericht ordnet jede Auszahlung ihren Zahlungen und Gebühren zu ([Doku](https://docs.stripe.com/reports/payout-reconciliation)).
- **SEPA-Lastschrift** braucht außerhalb der Software: Vereinbarung mit der Bank, Gläubiger-Identifikationsnummer, Mandat je Mitglied (Referenz höchstens 35 Zeichen), Vorabinformation (14 Tage, wenn nichts anderes vereinbart). Autorisierte Einzüge sind acht Wochen rückholbar (nicht belegt).
- **Mahnung in Österreich:** Verzugszinsen 4 % im Jahr, Mahnspesen nur soweit notwendig und angemessen, bei Verbrauchern nur tatsächliche Kosten (WKO, § 1333 ABGB).

## Unterschrift und Haftung

- Eine gezeichnete Unterschrift am Tablet ist eine einfache elektronische Signatur mit begrenzter Beweiskraft. Eine Prüfsumme zeigt, dass ein Dokument unverändert ist; Siegel und Zeitstempel eines Vertrauensdienstes (eIDAS) machen das gegenüber Dritten belegbar. Daher die Kombination in [06](themen/06-manifest.md).
- Ob ein Haftungsausschluss für Personenschäden gegenüber Tandem-Gästen wirksam ist, konnte nicht geklärt werden. Für Deutschland stellt der Fallschirmsportverband einen [Muster-Beförderungsvertrag](https://www.dfv.aero/downloads/Befo%CC%88rderungsvertrag.pdf) bereit. Wortlaut rechtlich prüfen lassen.

## Annahmen des Vereins

Grundlage der Vorbefüllung, nicht durch eine Steuerberatung bestätigt:

- Tandemsprünge sind ein Hilfsbetrieb und kein wirtschaftlicher Betrieb, weil sie den Sport finanzieren.
- Springen dürfen nur Mitglieder, auch bei Schnupper- und Tandemsprüngen.
- Der Verein ist nicht umsatzsteuerpflichtig.
- Für Guthaben von Mitgliedern ist keine Grenze bekannt.

**Bei der nächsten Steuerberatung klären:** ob Tandem ein *unentbehrlicher* oder ein *entbehrlicher* Hilfsbetrieb ist. Davon hängen Freibetrag, Beleg- und Registrierkassenpflicht ab. Dass Einnahmen den Sport finanzieren, spricht für sich allein eher für *entbehrlich* (nicht belegt). Spätestens wenn FlightHub vor einer Grenze warnt, ist die Frage fällig.
