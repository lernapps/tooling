# Development Plan: tooling (feat/skills-lessons-german branch)

*Workflow: minor*

## Goal
Die Lehren aus 31 Deutsch-Explainern (lernapps/apps#488) in die Skills übernehmen und den neuen Fragetyp `categorization` (lernapps/app-templates#315) dort beschreiben.

## Key Decisions
- Ursache statt Zusatz: Regeln, die zu schwachen Seiten führten, sind geändert, nicht ergänzt. `explainer-page-goal` verlangte „was Lernende können werden“ (Ergebnis: „Nach dieser Seite kannst du …“), „Engagement“ eine erste Aufgabe vor der Erklärung (Ergebnis: Ratefragen), `explainer-repetition` Wiederholung als Text, Aufgabe und Tabelle (Ergebnis: vier Kästen mit demselben Inhalt).
- Neue Regel-IDs: `quiz-clean-categories` und `explainer-guiding-question`. Alles andere gehört zu bestehenden Regeln.
- Nach einem Blindvergleich zweier erster Entwürfe (alte und neue Skills, drei Prüfer, 1,40 zu 1,60 von 2) nachgebessert: Ein Zielsatz nach der Situation ist erlaubt; eine Leitfrage hält die App zusammen; `quiz-clean-categories` gilt auch für eigene Komponenten, die vertretbare Antworten abgelehnt hatten.
- Neue Referenz `german.md` für Deutsch als Erstsprache; bisher fehlte das Fach.
- Lesebudget von 112 600 auf 118 600 Zeichen, Grund im Test. Gestrichen: ein Punkt in `quiz-further-reading`, der dem Rest der Regel widersprach („Never no link: the schema requires one“).
- `check/explainer-structure.ts` zählt `categorization` als Übung, nicht als ratbare Auswahl.

## Notes
- Nutzt `@lernapps/app-templates` 0.46.0 mit `categorization`.

## Implement
### Tasks
- [x] Skills, Rubrik, Prüfung, Schema-Typen, Tests
- [x] `@lernapps/app-templates` auf die Fassung mit `categorization` heben
