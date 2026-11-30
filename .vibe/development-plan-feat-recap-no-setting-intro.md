# Development Plan: tooling (feat/recap-no-setting-intro branch)

*Generated on 2026-11-30 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Eine `recap`-Seite wiederholt nur Voraussetzungen aus der Lernlandkarte. Schauplatz, Figuren und Material der App stehen im `intro` (das die Runtime künftig auch über der ersten Lernseite zeigt, Plan in `lernapps/app-templates`, Branch `feat/intro-box-first-page`). Dieses Feature macht die Abgrenzung in `tooling` verbindlich und sichtbar:
1. **Prüfregel `recap-no-setting`** (Warnung) in `check/rules/`: Eine `recap`-Seite hat keine `figure`-Blöcke und führt keine Figuren oder kein Material ein, das spätere Seiten voraussetzen. Die Meldung verweist auf `intro`.
2. **Skills:** Ein kurzer Absatz in `lernapps-explainer/references/structure.md` (Abschnitt „A recap page“) und in `lernapps-explainer-design/SKILL.md` grenzt `intro` und `recap` voneinander ab.
3. Optional: Warnung bei sehr langem `intro` (Vorschlag ab etwa 600 Zeichen), wenn sich das ohne Aufwand in dieselbe Regel einfügt.

Hintergrund: Audit von 38 Explainern in `lernapps/apps`, Branch `claude/friendly-cerf-ele58x`, `.vibe/recap-audit/` (`summary.json`, `results/*.json`, `intro-box-proposal.md`). Etwa 15 Explainer haben Stoff auf der `recap`-Seite, der dort nicht hingehört; zwei davon blockieren das Verständnis der ersten Lernseite (`englisch-zeiten`, `informatik-datenstrukturen`).

## Key Decisions
- **Warnung, kein Fehler:** Eine Abbildung zur reinen Wiederholung wäre sonst ein Fehlalarm. Die inhaltlichen Fälle prüft weiter der Review (`review/archetypes/explainer.md`, `topic-has-exercises`).
- **Übungen auf `recap` bleiben erlaubt** (höchstens zwei, wie bisher); die Regel betrifft sie nicht.
- **Anzeichen:** `figure`-Blöcke und Einführungstext für Figuren auf der `recap`-Seite. Die Regel bleibt klein und prüfbar.

## Notes
- Vorlagen im Repository: `check/rules/recap-names-competencies.ts`, `check/rules/prerequisites-in-order.ts`, `test/explainer-map.test.ts`, `review/archetypes/explainer.md`.
- **Befund Regel:** Eine Regel ist eine Datei in `check/rules/<id>.ts` mit `export default { id, url, description, severity, run } satisfies Check`. `run({ project })` liest den Explainer mit `readExplainer(project)` (`check/explainer-map.ts`) und liefert `Problem[]` mit `where`, `found`, `fix`. Jede Seite hat `where`, `recap`, `text` (das YAML als geschrieben). Es gibt keine Block-Liste; `figure`-Blöcke und Figuren müssen aus `text` erkannt werden (zum Beispiel `type: figure`) oder die Seite wird mit `yaml` selbst gelesen. Registrierung: bisher keine feste Liste gefunden (Datei im Ordner genügt?) – im Plan prüfen.
- **Befund Tests:** `test/explainer-map.test.ts` baut mit `explainer(strand, pages)` ein temporäres Repository und ruft die Regel auf; neue Regel bekommt dort ihre Fälle.
- **Befund Skills und Regel-Doku:** Jede Regel hat in `lernapps-explainer-design/references/map-rules.md` einen Abschnitt mit ```rule```-Block (`id`, `scope`, `severity`) und Text. `recap-names-competencies` steht dort, in `structure.md`, in `lernapps-explainer-design/SKILL.md` und in `lernapps-listing/SKILL.md`. Die neue Regel braucht dieselben Stellen.
- **Befund Audit:** In `lernapps/apps` (`.vibe/recap-audit/results`) haben 16 von 38 Explainern Neues auf der `recap`-Seite, 15 davon mit Hinweis auf `figure` oder Figuren; Messung der Regel gegen die geklonten Repositories gehört in die Code-Phase (Skript, Warnungen zählen).
- Skills liegen unter `skills/archetypes/lernapps-explainer/` und `skills/archetypes/lernapps-explainer-design/`; die Regeln mit ihrer Dokumentation unter `lernapps-explainer-design/references/rules.md` und `map-rules.md`.
- Die Skills werden in jede App kopiert (`.agents/skills/` in den Explainer-Repositories); ein Update-Lauf der Apps (`lernapps update`) ist Sache der Apps, nicht dieses Features.

## Explore
### Entrance Criteria
- Feature-Branch `feat/recap-no-setting-intro` angelegt.
- Gewünschtes Verhalten (Warnung `recap-no-setting`, Skill-Abgrenzung `intro`/`recap`) ist mit dem Nutzer abgestimmt.

### Tasks
- [x] Aufbau einer Prüfregel lesen (`check/rules/recap-names-competencies.ts`, Registrierung, Schweregrad, Meldungstexte, Tests)
- [x] Wie die Regel an die Seiten und Blöcke einer App kommt (`check/explainer-structure.ts`, `explainer-map.ts`)
- [x] Skill-Texte lesen: `structure.md` („A recap page“), `lernapps-explainer-design/SKILL.md`, `references/rules.md`, `map-rules.md`
- [x] Prüfen, ob es einen Weg gibt, Regeln und Skill-Texte konsistent zu halten (Regel-Dokumentation als Code-Block ```rule```)
- [x] Das Audit an der Regel messen: wie viele der 38 Explainer würden anschlagen?

### Completed
- [x] Created development plan file

## Plan
### Entrance Criteria
- Explore-Erkenntnisse zu Regelaufbau, Registrierung, Tests und Skill-Texten sind festgehalten.

### Tasks
- [x] Regel `check/rules/recap-no-setting.ts`: Warnung je `recap`-Seite mit `type: figure` oder `type: labelled-figure` im YAML-Text; `fix` verweist auf `intro` in `src/app.yaml` und auf die erste Lernseite; nutzt `readExplainer`, `where` der Seite
- [x] Test in `test/explainer-map.test.ts`: `recap` mit Abbildung warnt; `recap` ohne Abbildung nicht; Lernseite mit Abbildung nicht
- [x] Regel-Doku: Abschnitt mit ```rule```-Block in `references/map-rules.md` (`id: recap-no-setting`, `scope: tooling`, `severity: warning`)
- [x] Skills: kurzer Absatz `intro` gegen `recap` in `lernapps-explainer/references/structure.md` und `lernapps-explainer-design/SKILL.md`; Verweis im `lernapps-listing`-Skill, wo `recap-names-competencies` steht
- [x] Review-Text `review/archetypes/explainer.md`: Hinweis auf `intro` bei „teaches nothing new“
- [x] Messung am Audit: Regel gegen die geklonten Explainer laufen lassen, Zahl der Warnungen mit `summary.json` vergleichen
- [x] Prüfen: Tests (`vp test` gezielt), `npm run rules`, falls Regelverzeichnis geprüft wird
- [x] Die Warnung für ein langes `intro` bleibt aus diesem PR (zu wenig Grundlage; Folgeaufgabe)

### Completed
- [x] Umsetzungsplan erstellt

## Code
### Entrance Criteria
- Umsetzungsplan für Regel, Tests, Skill-Texte und Dokumentation steht.

### Tasks
- [x] Alle Plan-Aufgaben umsetzen und Tests laufen lassen

### Completed
- [x] Regel `check/rules/recap-no-setting.ts` (Warnung), Tests in `test/explainer-map.test.ts`, Abschnitt in `map-rules.md`, Absatz in `structure.md`, Verweis im Design-Skill, Review-Text
- [x] `vp check` und `vp test run` grün (53 Dateien, 727 Tests)
- **Entscheidung:** Die Regel prüft nur `recap`-Seiten vor der ersten Lernseite (die „Loslegen“ überspringt). Spätere `recap`-Seiten liegen auf dem Weg und bleiben ohne Befund.
- **Entscheidung:** Die Skill-Texte auf dem Lesepfad (`guidance.test.ts`, Budget 113 000 Zeichen) bleiben kurz: nur ein Satz in `structure.md` und der Regelname im Design-Skill; die Einzelheiten stehen in `map-rules.md`, das nicht auf dem Lesepfad liegt. Der Verweis im Listing-Skill entfällt.
- **Messung an 57 Explainer-Repositories:** 11 mit Warnung. Die Abbildung erfasst acht der 16 im Audit genannten Fälle und drei weitere (`mathe-daten`, `mathe-figuren-abbilden`, `mathe-koerper-bauen`), bei denen die Abbildung eine Voraussetzung zeigt (im Audit „in Ordnung“). Reiner Text mit Schauplatz bleibt ohne Befund und ist Sache des Reviews.

### Completed
*None yet*

## Commit
### Entrance Criteria
- Prüfungen und Tests laufen grün (Skripte laut `AGENTS.md`/`package.json`).

### Tasks
- [x] Commit mit `.vibe`, Branch pushen, Pull Request öffnen

### Completed
- [x] Commit, Push und Pull Request



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
