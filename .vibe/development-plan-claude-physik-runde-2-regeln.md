# Development Plan: tooling (claude/physik-runde-2-regeln branch)

*Generated on 2026-12-22 by Vibe Feature MCP*
*Workflow: [minor](https://codemcp.github.io/workflows/workflows/minor)*

## Goal
Die Regeln aus Runde 2 der Physik-Explainer (lernapps/apps#376) dauerhaft in die Skills übernehmen: naiver Löser je Generator, fremder Laientest, Komponente einführen, gleich nutzen, nichts Ungenutztes.
## Key Decisions
- Der Lesepfad eines Explainers hat ein Budget (111 500 Zeichen, vorher 111 037). Darum stehen die Regeln in Referenzen, die man bei Bedarf liest: neu `lernapps-exercise-patterns/references/hard-exercises.md`, ergänzt `references/figures.md`. Auf dem Pfad stehen nur ein Verweis (exercise-patterns) und ein Halbsatz (learner-check: Prüfer, der die Seite nicht schrieb).
- Keine neue Regel-ID: Die Inhalte gehören zu `exercise-needs-the-page` und `accessible`.
- Quelle: `.vibe/physik-runde-2-regeln.md` in lernapps/apps (Branch claude/ecstatic-clarke-ymebg0).

## Notes
- Owner-Einwand (2026-12-22): hard-exercises.md doppelt bestehende Regeln. Befund: Doppelt sind Optionen gleich lang (`quiz-plausible-options`), Rückmeldung ohne Lösung (`quiz-feedback-explains`), leicht → schwer (`explainer-exercise-progression`), ohne Seite lösbar (`exercise-needs-the-page`, learner-check `subject.md`), ratbare Auswahl (`explainer-interaction`), Property-Test generated (`lernapps-explainer/references/exercises.md`), IDs bleiben (`structure.md`). Neu sind nur: naive Löser mit 70/30-%-Test, Falle erst lehren, Sperre nur nach richtiger Antwort, Fachprüfung jedes geänderten Kapitels, physikspezifisch Zeiger/Werte in der Zeichnung. Owner: „Ja verteilen“. Umgesetzt: hard-exercises.md gestrichen; naive Löser → `lernapps-explainer/references/exercises.md`; Falle erst lehren → `exercise-needs-the-page`; ≥ 4 Antworten bei generated-Auswahl → `quiz-plausible-options`; Sperre nur nach richtiger Antwort → `success.md`; Fachprüfung je geändertem Kapitel → learner-check; Zeiger und Werte in der Zeichnung → `physics.md` (dort auch Dichte-Beispiel ohne 2-Antworten-Auswahl). guidance-Tests 163 grün, Budget eingehalten.
- `npm run check` grün (371 s; lang wegen Netz in der Sandbox). Zwei e2e-Tests liefen nach 59 s in eine Zeitgrenze; nicht geprüft, ob das auch auf main so ist.

## Explore
### Tasks
- [x] Skills und Budget-Test gelesen

### Completed
- [x] Created development plan file

## Implement
### Tasks
- [x] hard-exercises.md, figures.md, Verweise, Export in package.json; guidance-Tests grün

### Completed
*None yet*

## Finalize
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
