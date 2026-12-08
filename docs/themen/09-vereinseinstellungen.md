# 09 · Vereinseinstellungen und Module

Was den ganzen Verein betrifft: Vereinsdaten, Module, Betriebsarten. Persönliche Einstellungen sind davon getrennt.

## Im Mock-up

- **Schalter, die den ganzen Verein betreffen, gehören nicht zu den persönlichen Einstellungen.** Eigener Bereich „Vereinseinstellungen“ (`settings.edit.system`) mit Reitern Vereinsdaten, Betriebsarten, Module. `[Entwurf]` für den Aufbau.
- **Persönliche Einstellungen:** Profil, Passwort und Sicherheit, Geräte.
- **Vereinsdaten** zentral (Logo, Name, Adresse, Kontakt, IBAN, Akzentfarbe); eine Änderung fragt nach neuen Formularversionen (siehe [Mitglieder](03-mitglieder.md)).
- **Betriebsarten:** siehe [AFP](05-afp.md).
- **Module Skydive und Charterbetrieb** je Verein ein- und ausschaltbar; **mindestens eines bleibt an** (der zuletzt eingeschaltete ist gesperrt). **Ausschalten blendet aus, löscht nichts**; vorher zeigt eine Seitenleiste, was verschwindet.
  - *Skydive:* Manifest und Tandem-Check-in, Tickets und Gutscheine, Shop und Mails, Betriebsart Sprungbetrieb, Springergewicht der Flugzeuge, Sprungtage in den Reservierungen, Sprung-Teile der Übersicht.
  - *Charterbetrieb:* Reservierungen, „Flug beginnen“, Betriebsarten Charter, Schulung und Privat, Reservierungen in der Übersicht.
  - *Gemeinsam:* Flugzeuge, Mitglieder, Finanzen, Formulare, Bordbuch, Betriebsart Wartungsflug.
  - Ausgeschaltet: Menüpunkte weg; Seiten und Links (auch Check-in- und Flugseiten) sagen „… ist für diesen Verein ausgeschaltet“ mit Knopf zu den Modulen; Betriebsarten des Betriebs werden nicht angeboten.
- **AFP** als Block in den Modulen: ein/aus; solange an: Vorflugkontrolle mit Unterschrift und Nachweis-PDF, PDF per Mail an den Piloten, Reserve in Minuten. Ausgeschaltet: kein AFP-Knopf, kein „Mein Flug“, keine AFP-Marken, kein „Flug beginnen“; die Flugseite verweist aufs Bordbuch.
- **Versionierung der Flugzeugdokumente** ein/aus: an bleibt beim Hochladen die alte Datei als frühere Version, aus ersetzt die neue die alte; Ausschalten blendet Versionen aus, löscht sie nicht.
- Jede Änderung der Module braucht auf öffentlichen Geräten die Bestätigung (Step-up).

## Noch nicht im Mock-up

- Funktionen und Rechte eines ausgeschalteten Bereichs (z. B. Tandem-Master, Manifest-Rechte) erscheinen noch in der Funktionsverwaltung und in Auswahllisten.
- Mails ohne Skydive-Bezug haben bei ausgeschaltetem Skydive keinen Ort.

## Offen

- `[Offen]` Ob offene Sprungtage oder Reservierungen das Ausschalten verhindern oder nur warnen.
- `[Offen]` Wohin Mails ohne Skydive-Bezug (Kontoauszug, AFP, Reservierung) gehören.
- `[Vorschlag]` **Weitere Schalter** (nichts davon gebaut):
  - *Skydive:* Tandem (Shop, Tickets, Check-in) und Sportspringer getrennt.
  - *Charterbetrieb:* Schulung (Flugschüler, Instruktor, Ausbildungsnachweis), Standby-Liste, längste Reservierungsdauer und Vorlaufzeit.
  - *Finanzen:* Beitragslauf, Bankanbindung mit KI-Zuordnung, Belege; Kostenstellen je Betrieb vorbelegen.
  - *Mitglieder:* Online-Anträge ein/aus.
  - *Mails:* Hauptschalter und Erinnerungen.
  - *Sicherheit:* Fristen für öffentliche Geräte, QR-Anmeldung ein/aus.
  - *Sprache:* Englisch ein/aus.
