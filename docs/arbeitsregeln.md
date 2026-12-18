# Arbeitsregeln

## Spezifikation

- Beschrieben wird die Funktion, nicht der Wortlaut der Oberfläche. So lang als nötig, so kurz wie möglich.
- Verbindlich ist der Abschnitt „Spezifikation“ eines Themas. Neue Ideen und Fragen stehen unter „Offen“, immer mit Empfehlung; nach der Entscheidung wandern sie in die Spezifikation.
- Nichts annehmen: Im Zweifel fragen statt raten.
- Jede Regel steht nur an einer Stelle; andere Themen verlinken sie.
- Deutsch, ohne Füllwörter. Keine Namen von Personen, keine Datumsangaben, keine Verweise auf frühere Systeme.

## Mock-up

- Zeigt nur UI, UX und Abläufe mit erfundenen Daten; keine echte Logik, kein Backend. Seine Technik gibt die des Produkts nicht vor.
- Bedienregeln aus [Grundlagen](themen/01-grundlagen.md) einhalten. Neue Bedienmuster zuerst als Vorschlag zeigen.
- Jede Auswahl eines Mitglieds nutzt `src/MemberPicker.tsx`.
- Neues Recht im Katalog `src/permissions.ts` anlegen; Verhalten hängt am Recht, nie am Namen einer Funktion.
- Formulartexte in `src/pages/members/data.ts`, feste Texte in `src/pages/members/i18n.ts`.
- Auslieferung unter einem Unterpfad: Bilder und Links relativ zu `import.meta.env.BASE_URL`, Routing per Hash.
- `npm run build` muss durchlaufen; Änderungen im Browser prüfen (Desktop 1440×900).
- Nach jeder fachlichen Änderung das Thema anpassen, auch „Stand Mock-up“.

## Git und Veröffentlichung

- Das Repository ist öffentlich; jeder Push auf `main` veröffentlicht die Seite.
- Commits und Pushes nur auf Anweisung, Commit-Nachrichten kurz und auf Englisch.
- Keine echten Daten, Zugangsdaten oder Schlüssel committen.
