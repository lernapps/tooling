# Development Plan: tooling (claude/compact-explainer-reading-path branch)

*Generated on 2026-12-09 by Vibe Feature MCP*
*Workflow: [epcc](https://codemcp.github.io/workflows/workflows/epcc)*

## Goal
Lesepfad des Explainers (Test „the reading path of an explainer stays within its budget“) von 115 126 deutlich unter
115 000 Zeichen bringen, Budget im Test senken (mit Begründung). Keine Information verlieren: Was eine Meldung des
Builds oder von `lernapps check` benennt, wandert in eine Referenz, die nur bei Bedarf gelesen wird. Auftrag von
Oliver, weitergegeben von der Session des 3D-Betrachters. PR nach main; Merge und Release macht der Mensch.
## Key Decisions
Vorschlag, vom Menschen bestätigt; geschätzte Einsparung:
1. Die fünf gezählten Regeln aus design/rules.md nach lernapps-explainer/references/rules.md verschieben; in
   design/rules.md bleibt eine kompakte Liste mit Grenzwerten, IDs und dem didaktischen Kern („repeat on purpose“).
   Gemessen: 1 707 Zeichen raus, ca. 650 rein, ca. −1 050. Die didaktischen Regeln (How a page teaches, Figures and
   controls, Numbers, mistakes and sources), `topic-has-exercises`, `prefer-built-in-block` und die SKILL.md von
   explainer-design bleiben unverändert (Vorbehalt des Menschen: Didaktik und Methodik).
2. Abschnitt „Contents“ in design/rules.md streichen: die Datei wird ganz gelesen. −807
3. Explainer-SKILL: Punkt „Text load“ unter „Before the first page“ streichen (Doppelung, Fund nennt ihn). ca. −190
4. scripts/schema-refs.ts: `type Credit` einmal, Figure/LabelledFigure/Quote als `… & Credit`. ca. −250
5. Self-assessment-SKILL: Was der Build meldet (Gotchas, Beispielmeldung) in `references/build.md`, bei Bedarf. ca. −600
6. Plan als Navigator (Vorgabe des Menschen): Der Plan nennt Schritt, Skill, Ablageort und Checkpoint; was ein Skill
   der Phase oder eine Prozessregel in AGENTS.md schon sagt, steht dort und nicht im Plan. Betrifft die gemeinsame
   Vorlage (auch quiz, interactive) und den Explainer-Teil. Gefundene Wiederholungen:
   - Explore: was eine App ist und wo sie lebt (lernapps-app „What an app is“); README lesen und in einfachen Worten
     sagen, was der Archetyp kann (lernapps-app „Choose the archetype“); Einzelheiten der Lernlandkarte
     (lernapps-map-assignment).
   - Code-Kommentar: „choose, (guess)“ (`few-turns-after-plan`) und Änderungswunsch (`feedback-applied-everywhere`).
   - Explainer-Teil Code: Liste der Referenzen (lernapps-explainer „Read when“).
   - Commit: Repo-Name und Klicks in einer Nachricht, Squash, Pages-Lauf beobachten, Adresse aus dem Job `deploy`
     (lernapps-github, lernapps-commit).
   - Front Matter: die Kommentare auf Schema-Verweis und „nie von Hand ändern“ kürzen.
   ca. −1 300. Plan-eigene Methode (z. B. Notes je Kompetenz, Umfang, Skizzen) steht in keinem Skill: bleibt, nur
   kürzer formuliert; Verschieben in einen Skill spart auf dem Pfad nichts.
Ergebnis ca. 110 900; Budget auf 111 500.
- Test zum Plan darf angepasst werden, sofern die Navigationsaspekte erhalten bleiben (Vorgabe des Menschen).

## Notes
Messung (Zeichen): Plan 12 474, design/rules.md 11 236, explainer/SKILL.md 6 803, github 6 532, blocks.md 6 279,
self-assessment 6 274, content-questions 6 168, exercises.md 5 548, structure.md 5 489, übrige < 5 000. Summe 115 126.
- design/rules.md wird in Plan ganz gelesen. Fünf Regeln darin (`explainer-text-load`, `-repetition`,
  `-interaction`, `-page-variety`, `-visual`, scope tooling) zählt `lernapps check`; der Fund nennt die Regel.
- lernapps-explainer/references/rules.md ist schon die Bei-Bedarf-Referenz für Funde (`explainer-*`).
- Regel-IDs sind pro Artefaktart eindeutig; Verschieben eines Abschnitts in eine andere Skill-Datei ist erlaubt
  (scripts/rules.ts), die Regelseite wird erzeugt.
- blocks.md: source/author/licence stehen dreimal ausgeschrieben; das Schema hat dafür `$defs/credit`.

## Explore
### Tasks
- [x] Pfad messen, größte Beiträger finden
- [x] Kürzungen vorschlagen (siehe Key Decisions, Vorschlag)
- [x] Zustimmung des Menschen zum Vorschlag (alle sechs Punkte; umsetzen, committen, PR, kein Automerge)

### Completed
- [x] Created development plan file

## Plan
### Tasks
- [x] Umsetzung in Code-Aufgaben zerlegen (siehe Code)
- Reihenfolge: Skills und Erzeugung zuerst, dann Plan-Vorlage mit ihren Tests, zuletzt messen und Budget senken.
- Risiken: Regel-Kommentare in check/rules verweisen auf explainer-design (anpassen); Tests auf Aufgabentexte
  (plan-command, guidance, evals) prüfen; schema-refs --check muss grün bleiben; Increment-Vorlage nicht betroffen
  außer gleiche Wiederholungen.

### Completed
*None yet*

## Code
### Tasks
- Ergebnis: Pfad 111 037 Zeichen (vorher 115 126), Budget 111 500. Gemessen je Punkt: 1–5 zusammen −2 547, Plan −1 542.
- Zusätzlich im Plan gestrichen, weil AGENTS.md es wörtlich sagt: `plan next`/`plan done` im Kopfkommentar, „After the
  yes you work on your own“ (`few-turns-after-plan`). Front-Matter-Kommentare zu Werten entfallen (Schema nennt sie).
- Folgeänderungen: package.json exportiert references/build.md; Kurzliste in design/rules.md nennt `validate.mjs`
  (Chat-Pfad, skills-coding-agent-marker); Kommentar in check/rules/explainer-text-load.ts zeigt auf lernapps-explainer.
- Increment-Vorlage nicht angepasst (nicht im Pfad; gleiche Wiederholungen dort ungeprüft).
- [x] 1+2: design/rules.md: fünf gezählte Regeln nach explainer/references/rules.md (mit Contents-Eintrag dort),
      Kurzliste zurück, Contents streichen; Kommentare in check/rules auf neuen Ort
- [x] 3: explainer/SKILL.md: Punkt „Text load“ streichen
- [x] 4: scripts/schema-refs.ts: `Credit` als Alias, Figure/LabelledFigure/Quote als `… & Credit`; Referenzen neu schreiben
- [x] 5: self-assessment: Build-Meldungen nach references/build.md, „Read when“ ergänzen
- [x] 6: Plan-Vorlage und Explainer-Teil als Navigator kürzen; Tests anpassen, Navigation erhalten
- [x] Messen, Budget im Test senken mit Begründung
- [ ] Tests: guidance, plan-command, rules, schema-refs, übrige Unit-Tests; `npm run check`

### Completed
*None yet*

## Commit
### Tasks
- [x] Aufräumen: keine Debug-Ausgaben; Messskript lag nur im Scratchpad
- [x] Doku: arc42 nennt weder Budget noch erzeugte Typen im Einzelnen; keine Änderung nötig
- [x] `npm run check` grün; `scripts/rules.ts test`, `schema-refs --check` grün
- [x] Squash-Commit des Branches, Push, PR nach main (kein Automerge)

### Completed
*None yet*



---
*This plan is maintained by the LLM. Tool responses provide guidance on which section to focus on and what tasks to work on.*
