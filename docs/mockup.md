# Das Mock-up

Ein Klickdummy für UI, UX und Abläufe, kein Produkt. Alle Daten sind erfunden; es gibt kein Backend, ein Neuladen setzt alles zurück (nur die Anmeldung bleibt im selben Browser-Tab). Abweichungen von der Spezifikation stehen je Thema unter „Stand Mock-up“.

## Betrieb und Technik

- Repository `andi-rainer/Flighthub-V2-MockUp` (öffentlich). Jeder Push auf `main` veröffentlicht die Seite: <https://andi-rainer.github.io/Flighthub-V2-MockUp/> (GitHub Actions, `.github/workflows/pages.yml`).
- Technik: Vite 8, React, TypeScript (strikt), Tailwind v4, `react-router-dom` mit HashRouter, `lucide-react`, `clsx`.
- Lokal: `npm install`, `npm run dev` (Port 5173), `npm run build` (Typprüfung und Build, muss durchlaufen). Basispfad aus `VITE_BASE` (Pages: `/<Repo>/`, lokal `/`); Bilder über `import.meta.env.BASE_URL`.
- Zustand `src/state.tsx` (`useApp()`), Finanzen `src/pages/finance/ledger.ts` (`useLedger`), Rechte `src/permissions.ts`, Sitzung `src/session/` (`useSession().guarded(recht, aktion)` löst bei sensiblen Rechten die Bestätigung aus; Grenzen aus den Vereinseinstellungen, Reiter Sicherheit), Regeln des Vereins und Länderprofil `src/clubConfig.ts`, Mitglieder in `src/data.ts`, Personen-Auswahl `src/MemberPicker.tsx`, Bestätigung `ConfirmDialog`/`useConfirm` in `src/ui.tsx`, Rückweg `src/backTo.ts`.
- Anmeldung: Vorauswahl ist eine Demo-Person (Pilot, Fluglehrer, Kassier); im Benutzermenü lässt sich die Person wechseln („Ansicht als“, nur im Mock-up). Das Demo-Passwort steht auf der Anmeldeseite.
- Prüfung im Browser (Desktop 1440×900); automatische Tests gibt es nicht.
- PDFs: Es gibt keinen Server. „Herunterladen“ und „Drucken“ öffnen beide den Druckdialog des Geräts (dort „Als PDF sichern“); jede Seite kommt auf ein eigenes A4-Blatt.
- Nur im Mock-up: „Alle einchecken“ bei den Springern am Platz; das Lesen von Belegen ist aus dem Dateinamen erfunden.

## Seiten

| Adresse | Seite | Recht |
|---|---|---|
| `/dashboard` | Übersicht: Bausteine nach den Rechten der Person, gemeinsame Aufgabenliste (`src/pages/dashboard/`) | alle |
| `/reservierungen` | Reservierungen | `aircraft.view` |
| `/flugzeuge`, `/flugzeuge/:id` | Flugzeuge; Details in Reitern (`?tab=wartung`, `komponenten`, `dokumente`, `masse`, `stammdaten`, `kosten`), Ändern `aircraft.edit` | `aircraft.view` |
| `/flugzeuge/:id/rechner` | Rechner Masse und Schwerpunkt | `aircraft.view` |
| `/flug/:key` | Flugseite (AFP bzw. „Flug beginnen“) | `afp.view` |
| `/bordbuch` | Bordbuch, Verrechnung der Flüge | `flight.log.view` |
| `/manifest` | Tage; Reiter Dienstplan, Einstellungen (`manifest.settings.edit`) | `manifest.view` |
| `/manifest/:dayId` | Ein Tag: Flüge, Tandem-Buchungen (`?tab=tandem`), Abschluss | `manifest.view` |
| `/checkin/:dayId` | Tandem-Check-in ohne Login (`?b=<Buchung>` überspringt die Namenswahl) | keines |
| `/anzeige/:dayId` | Anzeige für den Platz, zweiter Bildschirm ohne Login | keines |
| `/tickets` | Gutscheine, Tickets, Sprungkarten, Arten und Preise (`?tab=gutscheine`, `tickets`, `karten`, `arten`; `?open=<Code>`) | `vouchers.view` |
| `/mitglieder` | Mitglieder, Anträge, Beiträge, Funktionen und Rechte, Dokumente und Pflichten, Mitgliedschaft einrichten | `members.view.all` |
| `/mitglieder/:id` | Mitgliederakte | `members.view.all` |
| `/formulare` | Formulare: Editor, Gestaltung, Versionen | `pdf_templates.manage` |
| `/antrag/<id>` | Öffentliche Antragsseite, DE/EN | keines |
| `/shop` | Shop: Kundenweg, Texte, Produkte und Vorlagen, Einstellungen | Shop-Rechte |
| `/finanzen` | Reiter (`?tab=`): `bank` Buchungen, `auslagen`, `rechnungen` und `ausgang` Rechnungen (Eingang, Ausgang), `offene` Offene Posten mit Mahnlauf und Überweisungen, `konten` Betriebskonten, `zeitraeume` Abschluss (Monat, Jahr, Prüfung, Export), `ergebnis` Auswertung, `vermoegen` Vermögen und Kredite, `konfig` Kostenstellen | `billing.view.all` |
| `/einstellungen` | Persönlich: Profil, Passwort und Sicherheit, Geräte | alle |
| `/verein` | Vereinseinstellungen (`?tab=`): `daten`, `land` Länderprofil, `module`, `betriebsarten`, `flugbetrieb`, `benachrichtigungen`, `sicherheit` | `settings.edit.system` |
| `/mein-konto` | Eigenes Betriebskonto, Auslagen | `billing.view.own` |

## Was es grundsätzlich nicht zeigt

Datenhaltung, Rechteprüfung auf dem Server, Mailversand, PDF-Erzeugung auf dem Server, Bankanbindung, echte Zahlungen, Echtzeit zwischen Geräten, Offline-Betrieb, englische Oberfläche, eine geprüfte Handy-Ansicht.
