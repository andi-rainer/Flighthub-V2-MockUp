# Der Klickdummy (Mock-up)

Kein Produkt: Er zeigt UI, UX und Abläufe, damit später nach Screenshots und Klickfolgen gebaut werden kann. Alle Daten sind erfundene Beispieldaten; es gibt kein Backend und keine Speicherung (ein Neuladen setzt alle Daten zurück; nur die Anmeldung bleibt im selben Browser-Tab erhalten). Was er je Thema zeigt, steht unter [themen/](themen/).

## Betrieb und Technik

- Repository `andi-rainer/Flighthub-V2-MockUp` (öffentlich). Jeder Push auf `main` veröffentlicht die Seite: <https://andi-rainer.github.io/Flighthub-V2-MockUp/> (GitHub Actions, `.github/workflows/pages.yml`).
- Technik nur für den Dummy, `[Entwurf]`: Vite 8, React, TypeScript (strikt), Tailwind v4, `react-router-dom` mit HashRouter, `lucide-react`, `clsx`. Sie gibt die Technik des Produkts nicht vor.
- Lokal: `npm install`, `npm run dev` (Port 5173), `npm run build` (Typprüfung und Build, muss durchlaufen). Basispfad aus `VITE_BASE` (Pages: `/<Repo>/`, lokal `/`); Bilder über `import.meta.env.BASE_URL`.
- Zustand `src/state.tsx` (`useApp()`), Finanzen `src/pages/finance/ledger.ts` (`useLedger`), Rechte `src/permissions.ts`, Sitzung `src/session/` (`useSession().guarded(recht, aktion)` löst bei sensiblen Rechten die Bestätigung aus; Grenzen in `src/session/policy.ts`), Mitglieder in `src/data.ts`, Personen-Auswahl `src/MemberPicker.tsx`, Bestätigung `ConfirmDialog`/`useConfirm` in `src/ui.tsx`, Rückweg `src/backTo.ts`.
- Anmeldung: Vorauswahl ist eine Demo-Person (Pilot, Fluglehrer, Kassier); im Benutzermenü lässt sich die Person wechseln („Ansicht als“, nur Dummy). Das Demo-Passwort steht auf der Anmeldeseite.
- Prüfung im Browser (Desktop 1440×900); automatische Tests gibt es nicht.
- PDFs: Der Dummy hat keinen Server. „Herunterladen“ und „Drucken“ öffnen beide den Druckdialog des Geräts (dort „Als PDF sichern“); jede Seite kommt auf ein eigenes A4-Blatt.
- Nur im Dummy: „Alle einchecken“ bei den Springern am Platz; das Lesen von Belegen ist aus dem Dateinamen erfunden.

## Seiten

| Adresse | Seite | Recht |
|---|---|---|
| `/dashboard` | Übersicht | alle |
| `/reservierungen` | Reservierungen | `aircraft.view` |
| `/flugzeuge`, `/flugzeuge/:id` | Flugzeuge; Details in Reitern (`?tab=wartung`, `komponenten`, `dokumente`, `masse`, `stammdaten`, `kosten`), Ändern `aircraft.edit` | `aircraft.view` |
| `/flugzeuge/:id/rechner` | Rechner Masse und Schwerpunkt | `aircraft.view` |
| `/flug/:key` | Flugseite (AFP bzw. „Flug beginnen“) | `afp.view` |
| `/bordbuch` | Bordbuch, Verrechnung der Flüge | `flight.log.view` |
| `/manifest` | Tage; Reiter Dienstplan, Einstellungen (`manifest.settings.edit`) | `manifest.view` |
| `/manifest/:dayId` | Ein Tag: Flüge, Tandem-Buchungen (`?tab=tandem`), Abschluss | `manifest.view` |
| `/checkin/:dayId` | Tandem-Check-in ohne Login (`?b=<Buchung>` überspringt die Namenswahl) | keines |
| `/tickets` | Gutscheine, Tickets, Arten und Preise (`?tab=`, `?open=<Code>`) | `vouchers.view` |
| `/mitglieder` | Mitglieder, Anträge, Beiträge, Funktionen und Rechte, Mitgliedschaft einrichten | `members.view.all` |
| `/mitglieder/:id` | Mitgliederakte | `members.view.all` |
| `/formulare` | Formulare: Editor, Gestaltung, Versionen | `pdf_templates.manage` |
| `/antrag/<id>` | Öffentliche Antragsseite, DE/EN | keines |
| `/shop` | Shop und Mails | Shop-Rechte |
| `/finanzen` | Buchungen, Auslagen, Rechnungen, Betriebskonten, Ergebnis, Kostenstellen, Zeiträume | `billing.view.all` |
| `/einstellungen` | Persönlich: Profil, Passwort und Sicherheit, Geräte | alle |
| `/verein` | Vereinseinstellungen: Vereinsdaten, Betriebsarten, Module | `settings.edit.system` |
| `/mein-konto` | Eigenes Betriebskonto, Auslagen | `billing.view.own` |

## Was der Dummy grundsätzlich nicht zeigt

Echte Datenhaltung, Rechteprüfung in einer Datenbank, E-Mail-Versand, PDF-Erzeugung auf dem Server, Bankanbindung, echte Zahlungen, Echtzeit zwischen Geräten, Offline-Betrieb, eine systematisch geprüfte Handy-Ansicht. Was je Thema fehlt, steht dort unter „Noch nicht im Mock-up“.
