# Development Plan: tooling (feat/labelled-figure-3d branch)

*Generated on 2026-12-08 by Vibe Feature MCP*
*Workflow: [minor](https://codemcp.github.io/workflows/workflows/minor)*

## Goal
Der Skill `lernapps-explainer` beschreibt das 3D-Modell einer beschrifteten Abbildung (lernapps/app-templates#281, `dec-labelled-figure-3d`), damit eine Explainer-Session es ohne Rückfrage nutzen kann.

## Key Decisions
- Die Regeln `explainer-visual` und `explainer-interaction` bleiben unverändert: Eine beschriftete Abbildung mit Modell ist weiter eine `labelled-figure` und zählt schon als Bild; die Übung bleibt eine `matching`.
- Der von `scripts/schema-refs.ts` erzeugte Typ in `blocks.md` (mit `model`, `node`) kommt erst mit dem Anheben von `@lernapps/app-templates` auf das Release, das #281 enthält (Mensch: neues app-templates-Release nötig). Bis dahin steht hier nur der handgeschriebene Teil.
- Befehle für gltf-transform nicht aufgenommen: ungeprüft.

## Notes
- Pin: `@lernapps/app-templates` 0.39.0 (Release von #281), Typen mit `scripts/schema-refs.ts` neu erzeugt.

## Explore
### Tasks
- [ ] Nach dem Release von app-templates: Pin anheben, `scripts/schema-refs.ts` laufen lassen, Tests

### Completed
- [x] Created development plan file
- [x] Skill: blocks.md (Abschnitt 3D-Modell), rules.md und structure.md (`src/models/`)

## Implement
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*

## Finalize
### Tasks
- [ ] *To be added when this phase becomes active*

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
