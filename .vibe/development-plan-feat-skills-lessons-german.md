# Development Plan: tooling (feat/skills-lessons-german branch)

*Workflow: minor*

## Goal
Die Lehren aus 31 Deutsch-Explainern (lernapps/apps#488) in die Skills übernehmen und den neuen Fragetyp `categorization` (lernapps/app-templates#315) dort beschreiben.

## Key Decisions
- Ursache statt Zusatz: Regeln, die zu schwachen Seiten führten, sind geändert, nicht ergänzt. `explainer-page-goal` verlangte „was Lernende können werden“ (Ergebnis: „Nach dieser Seite kannst du …“), „Engagement“ eine erste Aufgabe vor der Erklärung (Ergebnis: Ratefragen), `explainer-repetition` Wiederholung als Text, Aufgabe und Tabelle (Ergebnis: vier Kästen mit demselben Inhalt).
- Eine neue Regel-ID: `quiz-clean-categories`. Alles andere gehört zu bestehenden Regeln.
- Neue Referenz `german.md` für Deutsch als Erstsprache; bisher fehlte das Fach.
- Lesebudget von 112 600 auf 116 900 Zeichen, Grund im Test. Gestrichen: ein Punkt in `quiz-further-reading`, der dem Rest der Regel widersprach („Never no link: the schema requires one“).
- `check/explainer-structure.ts` zählt `categorization` als Übung, nicht als ratbare Auswahl.

## Notes
- Braucht die Fassung von `@lernapps/app-templates` mit `categorization` in `package.json`. Bis dahin schlägt der Abgleich der Schema-Typen fehl.

## Implement
### Tasks
- [x] Skills, Rubrik, Prüfung, Schema-Typen, Tests
- [ ] `@lernapps/app-templates` auf die Fassung mit `categorization` heben
