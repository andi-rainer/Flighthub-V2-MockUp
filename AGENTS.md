# FlightHub: Spezifikation und Mock-up

Dieses Repository enthält die **Spezifikation** (`docs/`) von **FlightHub**, einer eigenständigen Vereinsverwaltung für Flug- und Fallschirmclubs, und ein **Mock-up** (`src/`), das die Abläufe zeigt (nur UI/UX, kein Backend). Dokumentation und Mock-up sind auf Deutsch; das Produkt ist Deutsch/Englisch.

**Zuerst lesen:** [docs/README.md](docs/README.md), dann das Thema, an dem gearbeitet wird (`docs/themen/`), und [docs/arbeitsregeln.md](docs/arbeitsregeln.md).

## Die wichtigsten Regeln

- **Nichts annehmen.** Verbindlich ist der Abschnitt „Spezifikation“ eines Themas. Ideen und Fragen gehören unter „Offen“, mit Empfehlung.
- **Funktion beschreiben, nicht den Wortlaut von Knöpfen.** So lang als nötig, so kurz wie möglich.
- **Ein klarer Weg zum Ziel.** Ausnahmen sind diskret, brauchen Grund und Bestätigung und werden protokolliert.
- **Keine erklärenden Info-Texte** in der Oberfläche, die nur Regeln wiederholen.
- **Lange Listen** seitenweise oder nachladend, **Rückweg** in dieselbe Ansicht von jeder Detailseite.
- FlightHub steht für sich: keine Verweise auf frühere Systeme in Doku, Oberfläche oder Code.

## Technik

Vite 8, React, TypeScript (strikt), Tailwind v4, `react-router-dom` (HashRouter), `lucide-react`. `npm run dev` (Port 5173), `npm run build` muss durchlaufen. Zustand `src/state.tsx`, Rechte `src/permissions.ts`, Sitzung `src/session/`. Einzelheiten: [docs/mockup.md](docs/mockup.md).
