# Development Plan: tooling (feat/exercise-demand-checks branch)

*Generated on 2026-12-08 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Auftrag des Orchestrators (Epic lernapps/apps#417, Biologie), Problem benannt vom Maintainer: Explainer-Sessions
schreiben triviale Übungen („Du schneidest bei einer Kressepflanze die Wurzel ab. Was passiert wahrscheinlich?“),
die Prüfer fangen das nicht ab. Für alle lernapps:

1. Die Prüfung als Lernende fragt je Übung, ob sie ohne die Seite lösbar war (Alltagswissen, Titel, absurde
   Optionen); `page.md` je Seite, `whole-app.md` über alle Seiten.
2. Ein Prüftext für eine Fachlehrkraft der Stufe: Fakten mit Quelle; je Übung Anspruch, Trivialität, echte
   Fehlvorstellungen, besserer Vorschlag; je Seite der Anteil über Wiedergabe.
3. Eine Regel bei den Übungsmustern und beim Schreiben von Fragen, damit schon das Schreiben darauf achtet
   (Maintainer, 2026-12-08).
4. Der Plan legt die Fachprüfung als Aufgabe an.
5. Einstiegsaufgaben eines Kapitels lassen sich erst nach dem Lesen lösen (Maintainer, 2026-12-08).
6. Über die ganze App steigt die Schwierigkeit der Übungen (Maintainer, 2026-12-08).

## Key Decisions
- Workflow epcc, Branch `feat/exercise-demand-checks`; autonom nach Auftrag des Orchestrators, PR nach `main`,
  Merge und Release macht der Mensch.
- Kein Fachprüfer vorhanden (geprüft: tooling, lernapps/app-templates per Clone). Neu als
  `lernapps-learner-check/references/subject.md`, kein eigener Skill: Der Skill hält schon die Prüftexte und ihre
  Schritte (Sub-Agent, Bericht, Fixen); ein neuer Skill bräuchte Baustein, Deployment-Liste und Tests.
- Regel `exercise-needs-the-page` (scope `tooling`, severity `warning`) in `lernapps-exercise-patterns`: gilt für
  jeden Archetyp; Verweis in `lernapps-content-questions` (Gotcha) und in `explainer-exercise-progression`.
- Schwelle „mindestens die Hälfte“ als Empfehlung, nicht als Regel: Ob eine Übung Wiedergabe oder Anwenden verlangt,
  ist ein Urteil; Einstiegs- und Wiederholungsseiten dürfen mehr Wiedererkennen haben; eine Zahl lädt zum
  Umetikettieren ein. Der Fachprüfer meldet den Anteil je Seite, so bleibt er sichtbar.
- Progression über die App: in `explainer-exercise-progression` (Explainer), in der Fachprüfung und im
  Whole-App-Check (alle Archetypen).
- Einstiegsaufgabe: „Engagement“ von `lernapps-explainer-design` sagt bisher „a first, easy task“; neu: leicht zu
  beginnen, nicht aus dem Alltag zu entscheiden; die Seite oder das Kapitel gibt die Antwort.
- Maintainer (2026-12-08): „viel zu viel Text“. Alles gekürzt: Regel drei Zeilen, je ein Satz Verweis in
  `lernapps-content-questions` und `explainer-exercise-progression`, Prüftexte je eine Frage, `subject.md` knapp.
  Progression über die App nur als Empfehlung in der Regel und als Frage in den Prüftexten, kein Rubrik-Zusatz.
- Budget des Lesepfads (test/guidance.test.ts): vorher 112 966 von 113 000, jetzt 114 647; Budget 115 000.

## Notes
- Prüftexte heute: `references/page.md`, `references/whole-app.md`; der Review nutzt `whole-app.md`
  (`review/prompt.md`).
- Aufgaben der Prüfer: `guidance/plan-template.md` (Musterseite, ganze App), `guidance/increment-template.md`
  (neues Muster).
- arc42 Kap. 5 beschreibt `bb-skill-learner-check`.
- Versionierung über Conventional Commits (semantic-release), keine Changesets.

## Explore
### Entrance Criteria
- Auftrag liegt vor.

### Tasks

### Completed
- [x] Created development plan file
- [x] Konventionen, Skills, Prüftexte, Plan-Vorlagen, Regel-Mechanik, Budget-Test gelesen
- [x] Fachprüfer gesucht: keiner in tooling und app-templates
- [x] Plan an den Orchestrator gemeldet

## Plan
### Entrance Criteria
- Orte der Änderungen und Entscheidungen zu Regel/Empfehlung stehen fest.

### Tasks

### Completed
- [x] Siehe Key Decisions

## Code
### Entrance Criteria
- Plan gemeldet.

### Tasks

### Completed
- [x] Regel `exercise-needs-the-page` in `lernapps-exercise-patterns`, Verweis in `lernapps-content-questions`
- [x] `explainer-exercise-progression`: Verweis
- [x] Engagement: die Seite beantwortet die Einstiegsaufgabe
- [x] `page.md`, `whole-app.md` ergänzt; `subject.md` neu; Tabelle im SKILL.md; Export in package.json
- [x] Aufgaben in `plan-template.md` und `increment-template.md`
- [x] arc42 Kap. 5, Budget-Test
- [x] Nach „zu viel Text“ gekürzt
- [x] `npm run check` (vor der Kürzung grün; danach guidance- und Regel-Tests grün)

## Commit
### Entrance Criteria
- `npm run check` grün.

### Tasks
- [ ] Ein Commit (squash), Push, PR, CI, Meldung an den Orchestrator

### Completed

---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
