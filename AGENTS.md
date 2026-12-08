# FlightHub Klickdummy

Klickdummy (nur UI/UX, keine echte Logik) für **FlightHub**, eine eigenständige Vereinsverwaltung für Flug- und Fallschirmclubs. Sprache der Oberfläche und der Dokumentation für den Prototypen: Deutsch. Für das Produkt: Deutsch/Englisch.

**Zuerst lesen:** [docs/README.md](docs/README.md) (Aufbau, Marken, Themen). Danach das Thema, an dem gearbeitet wird (`docs/themen/`), und [docs/arbeitsregeln.md](docs/arbeitsregeln.md).

## Die wichtigsten Regeln

- **Nichts annehmen.** Beschlossen ist nur, was in einem Thema unter „Im Mock-up“ (ohne Marke) oder „Noch nicht im Mock-up“ steht. Ideen und Vorschläge sind erlaubt, müssen **klar markiert** sein und gehören im Thema unter „Offen“.
- **Nur UI/UX und klare Abläufe**, keine echte Logik, kein Backend.
- **Ein klarer Weg zum Ziel.** Ausnahmen sind diskret, brauchen Grund und Bestätigung und werden dokumentiert.
- **Keine erklärenden Info-Texte** in der Oberfläche, die nur Regeln wiederholen; Regeln gehören in die Dokumentation.
- **Pagination** bei langen Listen, **Rückweg** („Zurück zu …“, Reiter in der Adresse) von jeder Detailseite.
- FlightHub steht für sich: keine Verweise auf frühere Systeme in Doku, Oberfläche oder Code.

## Technik

Vite 8, React, TypeScript (strikt), Tailwind v4, `react-router-dom` (HashRouter), `lucide-react`. `npm run dev` (Port 5173), `npm run build` muss durchlaufen. Zustand `src/state.tsx`, Rechte `src/permissions.ts`, Sitzung `src/session/`. Einzelheiten: [docs/mockup.md](docs/mockup.md).
