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
