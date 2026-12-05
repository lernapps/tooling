# Development Plan: tooling (feat/generated-schema-markdown-refs branch)

*Generated on 2026-12-05 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Die Markdown-Referenzen des Explainers in `lernapps/tooling` zur einzigen Instruktionsquelle für KI-Assistenten machen: Ein Build-Skript erzeugt kompakte TypeScript-Typ-Signaturen direkt aus den JSON-Schemas von `@lernapps/app-templates` (ohne `description`-Ballast) und pflegt sie driftfrei in die Markdown-Referenzen ein. Alle direkten Verweise für Agenten auf die rohen Explainer-Schemas entfernen und per Test absichern.

## Key Decisions
- **Einzige Instruktionsquelle (Markdown) + generierte Typ-Signaturen:** Nach dem Muster von `scripts/agents-md.ts` schreibt ein Skript `scripts/schema-refs.ts` zwischen Markern kompakte TypeScript-Typen (aus `@lernapps/app-templates` Schemas generiert) in die jeweiligen Markdown-Referenzen. Handgeschriebene Kurz-Hinweise und YAML-Beispiele bleiben erhalten.
- **Format:** Kompakte TypeScript-Typen (`?` für optional, Union-Typen für `oneOf`/Enums, knappe Kommentare für Grenzen wie `// 2..5`), damit LLMs Pflicht-/Kann-Felder und Entweder-Oder-Regeln zuverlässig erfassen und das Lesebudget von 113.000 Zeichen (`test/guidance.test.ts`) eingehalten wird.
- **Format-1- / Format-2-Trennung in `structure.md`:** Die wenigen Format-2-Felder (`format`, `strand`, `subject`, `competencies`, `recap`) werden als eigener markierter Block dargestellt, sodass auch Practice-Assistenten (Format 1) sie sauber überspringen können.
- **Kein direkter Schema-Verweis für Agenten:** Alle Hinweise, das Explainer-JSON-Schema zu lesen, verschwinden aus den Skills und aus `site/llms.txt`; ein automatischer Test prüft sowohl Drift gegen `@lernapps/app-templates` als auch, dass kein Skill/Agent-Dokument das Explainer-Schema als Leseziel referenziert.
- **Plattform- & Architektur-Einordnung (`pdt` / `arc42`):** Stärkt `bb-tooling` (`if-guidance`, `bb-skills-code`, `concept-terse-output`, `concept-checked-not-declared`, `concept-assistants-as-readers`). Wirkt automatisch sowohl für Coding-Assistenten (`npx @lernapps/tooling`) als auch für Practice-Assistenten (`lernapps/practice` kopiert die Skills 1:1).

## Notes
- Betroffene Markdown-Referenzen:
  - `skills/archetypes/lernapps-explainer/SKILL.md`: Z. 20 `# yaml-language-server: $schema=...` im Beispiel + klarer Hinweis: nur Markdown-Referenzen + `npx vp build` nutzen, nicht das rohe JSON-Schema öffnen.
  - `skills/archetypes/lernapps-explainer/references/structure.md`: Z. 27 `# yaml-language-server: $schema=...` + generierte Typen für `app`, `chapter`, `page`, `data`, `source` (Format 1 + Format 2 getrennt) + `self-test` bei Recap-Seiten.
  - `skills/archetypes/lernapps-explainer/references/blocks.md`: vollständige Liste aller 26 Blocktypen + generierte Typen für alle Inhaltsblöcke inkl. `self-test`.
  - `skills/archetypes/lernapps-explainer/references/exercises.md`: generierte Typen für `generated`, `open-task` (inkl. `material`), `examples`.
  - `skills/archetypes/lernapps-explainer/references/language-tasks.md`: Z. 6 `- Schema: $defs/languageTask ...` entfernen; generierte Typen für `language-task`, `vocabulary`, `speaking-task` + kurze YAML-Beispiele (`write`/`gap`/`choice`/`table`, `speaking-task`).
  - `skills/archetypes/lernapps-explainer/references/components.md`: generierte Typen für `vue-component`.
  - `skills/archetypes/lernapps-explainer-self-assessment/SKILL.md`: generierter Typ für `selfAssessment`.
  - `skills/content/lernapps-content-questions/references/question-types.md`: generierte Typen für die 6 Fragetypen + `material` + `examples`.
  - `site/llms.txt` (Z. 62–63): Explainer-Schema-Pfad entfernen (bzw. auf Build-Validierung & Skill-Referenzen verweisen).
- Randbedingung: `test/guidance.test.ts` (Z. 359–393) prüft das Lesebudget ≤ 113.000 Zeichen für den Standardpfad (`blocks.md`, `exercises.md`, `structure.md`, `question-types.md`, `lernapps-explainer-self-assessment/SKILL.md`, …).
- Abhängigkeitskette: `package.json` hängt an `@lernapps/app-templates: 0.37.0` — die Schemas liegen bereits in `node_modules/@lernapps/app-templates/runtime/...`.

## Explore
### Entrance Criteria
- Nutzer hat Option 1 (kompakte TypeScript-Typen aus dem Schema generiert) und Audit auf keine direkten Schema-Referenzen bestätigt.

### Tasks
- [x] Plattform-Design (`pdt`) und Architektur (`arc42`) prüfen
- [x] Bestehende Markdown-Referenzen, Lesebudget (`guidance.test.ts`) und Generator-Muster (`agents-md.ts`) untersuchen
- [x] Alle direkten Schema-Verweise in Skills, `site/llms.txt` und Guidance inventarisieren

### Completed
- [x] Created development plan file
- [x] Plattform-Design (`pdt`) und Architektur (`arc42`) geprüft
- [x] Bestehende Markdown-Referenzen, Lesebudget (`guidance.test.ts`) und Generator-Muster (`agents-md.ts`) untersuchen
- [x] Alle direkten Schema-Verweise in Skills, `site/llms.txt` und Guidance inventarisieren

## Plan
### Entrance Criteria
- Explore-Befunde sind vollständig und vom Nutzer bestätigt.

### Tasks
- [x] Architektur für `scripts/schema-refs.ts` (JSON-Schema → kompakte TypeScript-Typen zwischen Markern) festlegen
- [x] Zuordnung aller 26 Blocktypen und Struktur-Definitionen zu den jeweiligen Markdown-Referenzen festlegen
- [x] Drift-Test, Lesebudget-Prüfung (≤ 113.000 Zeichen) und No-Direct-Schema-Reference-Audit planen

### Completed
- [x] Architektur für `scripts/schema-refs.ts` (JSON-Schema → kompakte TypeScript-Typen zwischen Markern) festlegen
- [x] Zuordnung aller 26 Blocktypen und Struktur-Definitionen zu den jeweiligen Markdown-Referenzen festlegen
- [x] Drift-Test, Lesebudget-Prüfung (≤ 113.000 Zeichen) und No-Direct-Schema-Reference-Audit planen

## Code
### Entrance Criteria
- Konkreter Generator-, Markdown- und Testplan ist abgestimmt.

### Tasks
- [x] `scripts/schema-refs.ts` schreiben (Modus: aktualisieren & `--check`), das aus `@lernapps/app-templates` (`explainer.v1`, `explainer.v2`, `blocks.v1`, `question.v1`, `text.v1`) kompakte TypeScript-Typ-Signaturen generiert und zwischen Markern in die Markdown-Referenzen einsetzt
- [x] Markdown-Referenzen aktualisieren (`SKILL.md`, `structure.md`, `blocks.md`, `exercises.md`, `language-tasks.md`, `components.md`, `lernapps-explainer-self-assessment/SKILL.md`, `question-types.md`, `site/llms.txt`)
- [x] Tests in `test/guidance.test.ts` ergänzen: Drift-Check (`syncSchemaRefs(true)`), Vollständigkeit aller 26 Blocktypen (`uncoveredBlockTypes()`), Lesebudget ≤ 113.000 Zeichen, Audit „kein Skill / Agent-Dokument referenziert direkt das Explainer-JSON-Schema“
- [x] `vp check`, `vp test run test/guidance.test.ts test/architecture.test.ts` und `npm run prepare` grün ausführen

### Completed
- [x] `scripts/schema-refs.ts` erzeugt kompakte TypeScript-Signaturen für alle 26 Blocktypen (112 KB Roh-Schema → ~8,5 KB generierte Typen)
- [x] Redundante manuelle Feldtabellem ersetzt; Lesebudget ≤ 113.000 Zeichen eingehalten
- [x] 161/161 Tests in `guidance.test.ts` + `architecture.test.ts`, `vp check` und `npm run prepare` grün

## Commit
### Entrance Criteria
- Generator-Check, Lesebudget-Test, No-Direct-Schema-Ref-Audit, alle Unit-/E2E-Tests und arc42-Prüfung sind grün.

### Tasks
- [x] Conventional Commit (inkl. `.vibe/`) auf Feature-Branch `feat/generated-schema-markdown-refs` erstellen

### Completed
- [x] Alle Prüfungen und Cross-Repo-Audit bestanden (0 unerwünschte Schema-Referenzen)

---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
