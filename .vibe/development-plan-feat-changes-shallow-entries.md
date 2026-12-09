# Development Plan: tooling (feat/changes-shallow-entries)

*Workflow: epcc. Auftrag und Messungen: lernapps/apps, `.vibe/development-plan-claude-faster-listing-build.md`.*

## Goal
Der Bau einer Site nach einem reinen Listing-Commit wird schneller: A) `changes.yml` klont nicht mehr alle Zweige samt gh-pages (4 min Checkout), B) ein neuer Umfang `entries` lässt die Tests des Codes weg.

## Key Decisions
- A: `fetch-depth: 1`; `rangeFiles` lädt nur die beiden Commits nach (Push: Tiefe 1; Pull Request: Tiefe 100, 1000, dann ganz, jeweils nur für diese Commits), nie `git fetch --unshallow origin` (holt alle Zweige).
- B: Umfang `entries` ohne Voreinstellung; ein Repo nennt seine Einträge in `lernapps.changes.entries`. Alle Dateien Plan, Docs oder Einträge ergibt `entries`; sonst `all`. `runs`: code=false, site=true (nur in einem Repo mit Site).
- Der Pre-Push-Hook behandelt `entries` wie `docs` (Bau und Prüfung).

## Notes
- Neue Tests schlagen mit dem alten Code fehl (gh-pages wurde mitgeholt) und bestehen mit dem neuen.
- Voller Lauf `vitest run`: 54 Dateien, 749 Tests grün.

## Explore
### Completed
- [x] changes.yml, changes.ts, site-deploy, Actions gelesen; Ursache mit Logs belegt (siehe Plan in lernapps/apps)

## Plan
### Completed
- [x] Aufgaben A1 bis A3, B1 bis B4 (siehe Plan in lernapps/apps)

## Code
### Completed
- [x] A1 bis A3, B1 bis B4, Beschlussdokument (09-decisions) angepasst, `vp check --fix`, alle Tests grün

## Commit
### Tasks
- [ ] Zweig pushen; Pull Request nur auf Wunsch des Owners
