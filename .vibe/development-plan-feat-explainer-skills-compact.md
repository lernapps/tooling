# Development Plan: tooling (feat/explainer-skills-compact branch)

*Workflow: minor*

## Goal
Die drei Explainer-Skills beschreiben nur noch, wie wir Explainer aufbauen: als Regeln mit Id und nummerierten Anweisungen.

## Key Decisions
- Allgemeine Regeln zum Schreiben entfallen. Es bleibt ein Hinweis: altersgerechtes Deutsch nach Wolf Schneider (`explainer-age-appropriate`).
- Sieben Ids entfallen: `explainer-understandable`, `explainer-honest-headings`, `explainer-agent-per-chapter`, `explainer-languages`; `explainer-structure-depth`, `explainer-structure-by-sections` und `explainer-navigation` gehen in `explainer-structure-complete` auf.
- Seitenregeln stehen nur in `lernapps-explainer-design`, Notation und Komponenten nur in `lernapps-explainer`.
- Die Referenz `german.md` für das Fach Deutsch entfällt: Sie überdeckte im Vergleich, was die allgemeinen Regeln leisten.
- Allgemeine Skills enthalten nichts, was nur für ein Fach gilt. Der Teil für Fremdsprachen aus `lernapps-map-assignment` steht jetzt in `foreign-languages.md`, die Abschnitte je Fach aus `page-structures.md` (entfällt) in der Referenz des Fachs. Beispiele, die eine allgemeine Regel zeigen, bleiben.
- `scripts/rules.ts` stellt nummerierte Listen auf der Regelseite dar.

## Implement
### Tasks
- [x] Skills, Rubrik, evals, Verweise, Lesebudget
