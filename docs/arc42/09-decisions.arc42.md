# Architecture Decisions

Each decision in the short form of an ADR: context, decision, consequences.

## Five layers around the assistant

**Context:** a creator's assistant needs guidance before, during and after building, and the platform needs proof
before listing. **Decision:** process guidance, scaffolding, conventions, deterministic verification and formal
validation, each in its own building blocks. **Consequences:** every layer can improve on its own; a rule can move
between layers (`concept-rule-catalog`).

```arc42
:::decision
id: dec-five-layers
title: Five layers around the assistant
status: accepted
date: 2026-10-08
addresses: qg-simple-to-build, qg-few-iterations, qg-checked-not-declared
:::
```

## Archetypes as the variation point

**Context:** a content-heavy app and a typing trainer differ in stack, rules and review. **Decision:** apps are
built from archetypes, named after their character. An archetype is:
- a template and, where its apps need one, a runtime, both in lernapps/app-templates;
- the shared preset of the tooling;
- skills and the rules in scope.

The architecture fixes the variation point, not the list of archetypes. **Consequences:** a new archetype needs a
template, skills and perhaps a runtime, but no new building block. It is justified only by a different set of rules,
stack or review.

```arc42
:::decision
id: dec-archetypes
title: Archetypes as the variation point
status: accepted
date: 2026-10-08
addresses: qg-simple-to-build, qg-few-iterations
:::
```

## EPCC in a plan file, pointed to by AGENTS.md

**Context:** assistants run through all steps at once unless guided; the guidance must work with any assistant.
**Decision:** the EPCC workflow as plain text in one place, the plan file started from the template: phases, tasks,
checkpoints, the creator's answers for the entry, counters and a retrospective. The agent instructions and the
general skill only point to it; a workflow server stays optional.
**Consequences:** no agent protocol needed; the plan is readable by the creator, carries what the entry needs, and is the
source for measurement.

```arc42
:::decision
id: dec-epcc-plan-file
title: EPCC in a plan file, pointed to by AGENTS.md
status: accepted
date: 2026-10-08
addresses: qg-any-assistant, qg-simple-to-build, qg-findable, risk-assistants-skip-guidance
:::
```

## The entry schema explains itself

**Context:** the entry model of the app overview is tuned for discovery over time. **Decision:** the guidance only
tells the assistant to fetch the published schema and fill it; field descriptions live in the schema.
**Consequences:** the schema must be self-explanatory; changing it needs no change to the tooling.

```arc42
:::decision
id: dec-schema-explains-itself
title: The entry schema explains itself
status: accepted
date: 2026-10-08
addresses: qg-list-in-minutes, qg-findable, con-entry-schema, risk-entry-schema-changes
:::
```

## One package, on npm

**Context:** a template copied once drifts. The package was first installed from git at a commit, which needs no
publishing pipeline; but an assistant could not be told to download a file without a summarising fetch tool shortening
it (every run of the first evaluation did), a git commit says nothing about what changed, and `npm update` moved
nothing. **Decision:** one package at the root of lernapps/tooling, with named entry points and one CLI, published to
npm as `@lernapps/tooling` after every merge to main that carries a release (semantic-release reads the conventional
commits; trusted publishing signs the provenance; a GitHub App pushes the tag past the protected main), and kept
current by update pull requests. `lernapps init` writes the plan template and the skills out of the installed package.
**Consequences:** a version names what an app was built from, `npm update` moves it within its range, and nothing
a creator's assistant needs is fetched from GitHub. A release is public and cannot be taken back after a few days; the
packages release in a chain (`risk-release-chain`).

```arc42
:::decision
id: dec-one-package
title: One package, on npm
status: accepted
date: 2026-10-08
addresses: qg-guidance-evolves, risk-release-chain, con-github
:::
```

## Templates and runtimes in lernapps/app-templates, tooling in the package

**Context:** each archetype needs a starting app that can be seen and tried. **Decision:** lernapps/app-templates
holds one folder per archetype and, at its root, the runtime of the archetypes. The generator in the tooling copies a
folder out of the installed package at the exact version the tooling depends on. **Consequences:**
- templates and runtimes change together in one repo, and the tooling's version moves them as one;
- templates stay small because the logic is in the runtime and the preset.

```arc42
:::decision
id: dec-templates-repo
title: Templates and runtimes in lernapps/app-templates, tooling in the package
status: accepted
date: 2026-10-09
addresses: qg-simple-to-build, qg-guidance-evolves
:::
```

## The runtime is a package the app depends on

**Context:** a deep archetype such as the quiz brings code that runs in the app: an engine, a build step, generic
end-to-end tests. Copied into the app, it would drift like a template. Shipped with the tooling, the tooling would
be part of the app instead of a tool for building it. **Decision:**
- the runtimes are one package at the root of lernapps/app-templates, published to npm as `@lernapps/app-templates`;
- it has one entry point per archetype and ships no templates;
- the generator makes a new app depend on the version it copied the template from;
- the app composes the runtime's build step with the shared preset;
- the tooling stays a development dependency and never depends on the runtime.

**Consequences:**
- a new feature of an archetype reaches every app with a dependency update, proposed by an update pull request;
- the runtime's own tests and the template's checks run in app-templates;
- the tooling's generator tests install the runtime from a local clone at the pinned commit.

```arc42
:::decision
id: dec-runtime-package
title: The runtime is a package the app depends on
status: accepted
date: 2026-10-09
addresses: qg-guidance-evolves, qg-simple-to-build
:::
```

## Explainers render with a Vite plugin

**Context:** an explainer has many pages, all readable without a script, from content written as data, with client
code only for its exercises and components. Eleventy over TypeScript sources was the first choice; a second toolchain
beside vite-plus would double the configuration, the checks and what can break. **Decision:** the explainer's runtime
renders every page at build with a Vite plugin, as the quiz's does; one toolchain builds pages and client code alike. A
spike proved it before the runtime was built: one build emitted every page and its client code, so the fallback,
Eleventy, was not needed. **Consequences:**
- an explainer is configured like a quiz, and the shared preset checks both the same way;
- the runtime owns the multi-page rendering that a static site generator would bring, and tests it in its repo.

```arc42
:::decision
id: dec-explainer-vite
title: Explainers render with a Vite plugin
status: accepted
date: 2026-10-13
addresses: qg-simple-to-build, risk-vite-plus-young
:::
```

## vite-plus as the toolchain

**Context:** creators should get lint, format, type check, tests and hooks without choosing tools. **Decision:**
vite-plus with its defaults, made stricter by the presets; the presets own the configuration. **Consequences:** one
toolchain and one config; the risk of a young tool is contained in the presets.

```arc42
:::decision
id: dec-vite-plus
title: vite-plus as the toolchain
status: accepted
date: 2026-10-08
addresses: qg-simple-to-build, qg-few-iterations, risk-vite-plus-young
:::
```

## Strict TypeScript everywhere

**Context:** types give assistants the fastest feedback (constraint `con-strict-typescript`). **Decision:** every app
is TypeScript only, with the strictest compiler settings, no untyped values and no JavaScript sources. Data the
creator supplies is typed and validated at build time. **Consequences:** every archetype's toolchain must support
TypeScript sources end to end.

```arc42
:::decision
id: dec-strict-typescript
title: Strict TypeScript everywhere
status: accepted
date: 2026-10-08
addresses: qg-few-iterations, con-language-licence, con-strict-typescript
:::
```

## One check command for apps; hooks and CI run the same

**Context:** checks that only CI runs reach the assistant late and cost the owner's attention; checks that differ
between hook and CI surprise. **Decision:** for every app, one check command runs every deterministic check, in two
parts: a fast part (format, lint, types) before a commit and a heavy part (unit tests, build, checks of the built
app, end-to-end tests in a browser) before a push. CI runs both. A failed push is counted in the plan. CI runs
exactly the command of the hooks, with no steps or switches of its own; only the environment and keeping the report
differ. Every run keeps its report in a fixed place, so CI keeps it without a switch. The tooling's own repo is the
one exception (decision `dec-tooling-pre-push`). **Consequences:** failures reach the assistant on the creator's
machine, before any CI run; CI is a safety net for skipped hooks and adds no checks of its own; what passes locally
passes in CI; the creator's machine needs a browser for the end-to-end tests.

```arc42
:::decision
id: dec-one-check-command
title: One check command for apps; hooks and CI run the same
status: accepted
date: 2026-10-09
addresses: qg-few-iterations, qg-any-assistant, risk-owner-bottleneck, risk-assistants-skip-guidance, risk-counter-tampering, risk-browser-at-creator
:::
```

## The tooling's own push checks a fast subset; CI checks everything

**Context:** the tooling's own end-to-end tests generate, install and check whole apps. Before every push they take
minutes, also for a change to the docs that cannot affect them. **Decision:** before a push, the tooling's repo runs
its fast checks every time: format, lint, types, the unit tests, the generator on files, the checks of prepared
sample apps, and the build. It runs the heavy end-to-end tests only when the push changes a path on a positive list
of what they exercise. CI runs everything on every push and is the superset. Tests that need another repo fetch it
at a pinned commit instead of being skipped. **Consequences:** a push of docs or guidance texts is quick; a path
missing from the list is still caught by CI, and the list is maintained then; the tooling's maintainers, not
creators, accept that a heavy failure may first show in CI.

```arc42
:::decision
id: dec-tooling-pre-push
title: The tooling's own push checks a fast subset; CI checks everything
status: accepted
date: 2026-10-12
addresses: qg-guidance-evolves, con-one-owner
:::
```

## The change scope decides what runs

**Context:** a commit of only the plan or only docs started the whole check before a push and in CI, with builds and
end-to-end tests it could not affect; a paths filter on a workflow avoids that, but leaves a required check
"Pending" for ever. **Decision:** one classifier in the tooling decides what a change can affect, and the hooks, the
app actions and a reusable workflow ask it first. Only the plan does nothing; only docs run only a site's checks and
deployment, which an app does not have; a catalog repo may also declare its entries (`lernapps.changes.entries`), whose
changes run the site but not the tests of the code, because a listing cannot change what those tests check; anything
else, and any change whose files are not known, runs everything. The plan, the docs and the entries are allowlists, so
an unknown path never causes a skip; a repo may declare exceptions. The classifier fetches only the commits it needs
into the shallow clone of CI, never the other branches (a site's gh-pages holds every preview).
Workflows have no paths filter: their jobs are gated, and one final job always runs and reports the result.
**Consequences:** a plan or docs commit costs seconds, in an app's hooks and CI and in the tooling's; app repos get it
with the next version of the actions, without configuration; a required check never waits for a run that does not
start; the tooling's positive list of its heavy tests stays as the second step for code changes.

```arc42
:::decision
id: dec-change-scope
title: The change scope decides what runs
status: accepted
date: 2026-10-14
addresses: qg-few-iterations, qg-guidance-evolves, con-one-owner
:::
```

## A passing check of the same state is not repeated

**Context:** the heavy part of the check takes minutes when an app has many questions, and the tooling's own push
longer. Assistants run it themselves and the hook runs it again before the push; several assistants on one machine
run it at the same time, and their browsers slow each other down. A check that passes on the creator's machine can
still fail in CI when the machine installed other packages than the lock file asks for. **Decision:** the check
command keeps the report of every passing heavy check of a clean working tree in the repository's git directory, by
a key of what decides the result: the tree of the commit, the folder, the parts, the versions of the tooling and of
Node, the packages installed and the tooling's environment variables. The same key reuses that report instead of
checking again. Heavy checks in one clone and its worktrees wait for each other. Before anything else, a check in a
repo compares the installed packages with the lock file and fails on a difference; another major version of Node
than CI is a warning on the side, not a finding, so that the report stays the same for the same state. CI never
reuses a result. How long each step took is kept next to the report, not in it. **Consequences:** a push after an
explicit check, or the second of two assistants pushing the same state, costs seconds; the hook still runs exactly
what CI runs (`dec-one-check-command`); a result can only be reused on the machine that made it, and only for a
committed state; a git package that moves to another commit under the same version is not noticed as a difference.

```arc42
:::decision
id: dec-check-cache
title: A passing check of the same state is not repeated
status: accepted
date: 2026-11-03
addresses: qg-few-iterations, risk-browser-at-creator
:::
```

## Each app lives at its developer's hosting

**Context:** an app belongs to its developer, and the catalog lists apps hosted anywhere. Still, most creators need a
simple place to publish. An app's check builds the bundle it checks. **Decision:** each app lives at its developer's
own hosting; lernapps.net hosts nothing of an app and only links to it from the catalog entry. As the simple
default, the generated workflow publishes the bundle the app check action checked to the GitHub Pages of the app's
repo, at the developer's own address. The publish action checks that setup before and after it deploys, because
previews of pull requests will need the same setup. lernapps.net's own websites keep their own platform site
actions. **Consequences:** an app is built and checked once in CI, and the published bundle is the checked one. The
app's address is the developer's: usually their own github.io address, or any other host they choose. Only an app
repo in the lernapps organisation is served below lernapps.net. A creator who hosts elsewhere changes the workflow
and the entry's address. A workflow's default token cannot change the Pages settings, so a repository admin may have to set
them once.

Superseded by `dec-copies-served`: the developer's own address stays, but the catalog no longer only links to it.

```arc42
:::decision
id: dec-app-own-hosting
title: Each app lives at its developer's hosting
status: superseded
date: 2026-10-11
addresses: qg-few-iterations, qg-checked-not-declared, qg-simple-to-build
:::
```

## A listed app touches only its own data

**Context:** lernapps.net serves a copy of every listed app under its own address (lernapps/docs KD-21,
lernapps/apps#58), so all listed apps share one browser origin with each other and with the platform; an app could
read or erase what another app or the platform keeps on the device. **Decision:** the listing rule `own-data-only`
(error): an app names every key of localStorage and sessionStorage, IndexedDB database and cache with the prefix
`lernapps:<id>:`, its id in the catalog (the name of its entry), and touches nothing else. The check puts another
app's data into the browser before a page loads and records every access by name; the review rubric covers what
happens after a click; apps built with the tooling get the prefix from `createStorage("<id>")`. **Rejected:** one
subdomain per app, which isolates storage by the browser but splits the one address the copies are for.
**Consequences:** an app whose keys carry no prefix fails the listing until it renames them, and its learners'
saved progress under the old keys is not carried over unless the app migrates it. Serving the copies changes
`dec-app-own-hosting`; that follows in its own change.

```arc42
:::decision
id: dec-own-data-only
title: A listed app touches only its own data
status: accepted
date: 2026-10-20
addresses: qg-checked-not-declared, qg-nothing-collected
:::
```

## A learner's settings hold for every app or every app of an archetype

**Context:** some settings belong to the learner, not to one app: the needs the explainer's tutor follows
(lernapps/app-templates `dec-tutor-needs`), later perhaps the font or the line spacing. Under `dec-own-data-only` an
app may touch only `lernapps:<id>:`, so each app would ask again. **Decision:** two shared prefixes,
`lernapps:settings:` for every app and `lernapps:settings:<archetype>:` for every app of one archetype, the archetype
the page marks (`<meta name="lernapps-archetype">`). `own-data-only` lets an app read and write both, and no other
archetype's; `settings` is reserved and is never a catalog id. Apps built with the tooling reach them through
`createSettings(archetype)` of `@lernapps/tooling/storage`, which reads the app's own setting first, then the
archetype's, then the one for every app, and saves where the learner chose; the shared prefixes have a quota of their
own. **Rejected:** a settings page on the platform's website (one more place to go; the learner
chooses where the setting has an effect); each app asks again (the learner meets the same choice in every app).
**Consequences:** an app can change a setting that every other app of its archetype follows, so the review rubric
covers that an app writes a shared setting only on the learner's choice; settings are no personal data the
platform sees, they stay on the device.

```arc42
:::decision
id: dec-shared-settings
title: A learner's settings hold for every app or every app of an archetype
status: accepted
date: 2026-10-30
addresses: qg-checked-not-declared, qg-nothing-collected
:::
```

## lernapps.net serves a copy of every listed app

**Context:** for an app at its developer's address, the provider of that address answers to a school's data
protection officer, a link breaks when the app moves, and `name.github.io` reads as a private account
(lernapps/apps#58, lernapps/docs KD-21). **Decision:** lernapps.net serves a copy of every listed app, its own apps
included, at `https://lernapps.net/apps/start/<id>/`, `<id>` the catalog id. The copy is the bundle built from the
commit the entry names (`source`, `commit`), in a container without secrets, and checked with `lernapps check
--entry`; a workflow of lernapps/apps pushes it into `start/<id>/` of its own `gh-pages`, keeps the list
`start/copies.txt`, and the site deploy action leaves `start/` alone (its input `keep`). The
developer keeps the repo, the licence and their own address, where the app publish action still puts the app and the
listing check of a pull request opens it. **Rejected:** a repo per app (a GitHub App that creates repos);
`lernapps.net/apps/<id>/app/` (a long address with "app" three times); `lernapps.net/<id>/` in the root site, tried
first: a repo of the organisation keeps its path `lernapps.net/<id>/` even with its Pages switched off, so the copy
answered 404, and those repos need their Pages for the previews of their pull requests.
**Consequences:** one provider, one privacy notice, one address that keeps working; all apps share one origin, so
`dec-own-data-only`; an app must reference its files relatively; ids must not collide with the top-level paths of the
app overview's site; an update of an app is a new commit in its entry (`dec-update-replay`).

```arc42
:::decision
id: dec-copies-served
title: lernapps.net serves a copy of every listed app
status: accepted
date: 2026-10-21
supersedes: dec-app-own-hosting
addresses: qg-checked-not-declared, qg-nothing-collected
:::
```

## An update merges itself when it is what lernapps update would have done

**Context:** the copy is built from the commit an entry names (`dec-copies-served`), so every new version of a listed
app needs a new commit in its entry. A creator's repo cannot start a workflow in lernapps/apps without a token for
it, and the owner cannot review every routine update: most are the tooling's own update pull requests, or a creator
running `lernapps update`. **Decision:** the app overview proposes updates itself. Every 30 minutes, and by hand, it
looks at the main line of every entry's source; once the app's address serves the new commit
(`lernapps-publish.txt`), it opens one pull request `update/<id>` with a token of its GitHub App, and moves it on a
newer push. To classify it, a job without secrets installs the tooling the new commit pins (a commit on main of
lernapps/tooling, not a fork's), runs `lernapps update` on a checkout of the entry's commit (the app's dependencies
without their scripts) and compares the tree with the new commit. The update merges itself once the listing
validation passes when nothing else differs beyond versions of existing npm dependencies (from the npm registry) and
Markdown outside `src/` and `public/`; anything else gets the label `review`. **Rejected:** a token in every creator's
repo to dispatch the workflow (a secret in repos we do not own); a webhook service for the GitHub App (a server to
run); auto-merge of npm versions only (it sent every `lernapps update` to review); a fixed list of files the update
may touch (it drifts from the generator). **Consequences:** a new version reaches the copy within about an hour
without the owner when it is routine; a pull request closed by the owner stays closed for that commit; a workflow the
creator edited by hand, a licence change and any change of content go to review; the replay costs a few minutes of
CI per update.

```arc42
:::decision
id: dec-update-replay
title: An update merges itself when it is what lernapps update would have done
status: accepted
date: 2026-10-21
addresses: qg-checked-not-declared, qg-few-iterations
:::
```

## Conventions as skills

**Context:** guidance must be loaded when needed, not all at once. **Decision:** skills in the agentskills.io
format, general, per archetype and per topic, synced from the package into the creator's agent harness.
**Consequences:** skills reach every app through the package; apps built otherwise can install them alone.

```arc42
:::decision
id: dec-skills
title: Conventions as skills
status: accepted
date: 2026-10-08
addresses: qg-any-assistant, qg-guidance-evolves
:::
```

## Rules live in their artifacts

**Context:** a central rule file compiled into skills, lint configuration, checks and rubric would duplicate what
the artifacts already say, and skill text cannot be generated well; rules move between layers rarely.
**Decision:** each rule lives where it acts, as skill text, lint rule, check or rubric item, often in several of
them, with a stable id and the shared vocabulary of scope and severity (`concept-rule-catalog`). Each kind of
artifact is tested on its own; the tooling's build only reads the artifacts, tests the ids per kind and lists the
rules by id. **Rejected:** a central catalog with a compile step; cross-checks between the artifacts, which would
need each artifact to declare how the rule is enforced elsewhere. **Consequences:** moving a rule is a pull request
that writes the new artifact and removes the old text; a rule can be told preventively and checked at the same
time; the artifacts can drift in wording, which an agent reading the list by id and the evals catch.

```arc42
:::decision
id: dec-rules-in-artifacts
title: Rules live in their artifacts
status: accepted
date: 2026-10-09
addresses: qg-guidance-evolves, qg-checked-not-declared, risk-oxlint-plugins, risk-rule-drift
:::
```

## A standalone check CLI with YAML output

**Context:** the same rules must be checked on scaffolded apps and on apps built otherwise, and people and agents
read the result. **Decision:** one CLI that works on a repo, a bundle or an address, without needing the source repo
for the checks of the built app. It can check an entry against the app, and it reports in YAML. It checks only rules for apps; the rules of
lernapps.net's own websites stay with the shared site frame and its check. **Consequences:** the same check in hook,
CI and listing; the report is the fitness signal and is readable without a viewer.

```arc42
:::decision
id: dec-check-cli
title: A standalone check CLI with YAML output
status: accepted
date: 2026-10-09
addresses: qg-checked-not-declared, qg-list-in-minutes, qg-findable, con-frontend-only, con-page-rules, risk-no-shell
:::
```

## Review by an agent, results as a comment

**Context:** some rules need judgment; creators should be able to fix failures without the owner. **Decision:** the
listing validation comments the report on failure; a review agent in a fresh context, starting from the report,
judges the rest; its verdict names the commit. Target: half pass on the first run, 7 of 8 on the second.
**Consequences:** the owner sees only listings that passed the checks.

```arc42
:::decision
id: dec-review-agent
title: Review by an agent, results as a comment
status: accepted
date: 2026-10-08
addresses: qg-checked-not-declared, qg-list-in-minutes, risk-owner-bottleneck
:::
```

## The owner runs the review

**Context:** a review agent in CI needs an API key and costs money per run. **Decision:** the listing workflow runs
the deterministic checks; the owner starts the review agent in the environment for lernapps agents on a pull request
that passed them, on the owner's machine or by a review command on the pull request. **Consequences:** the
secret of that review job lies in lernapps/apps, used only when a maintainer starts it, that builds and runs nothing of
the app and can write nothing; the environment can change without changing the procedure.

```arc42
:::decision
id: dec-review-by-owner
title: The owner runs the review
status: accepted
date: 2026-10-08
addresses: con-one-owner, risk-owner-bottleneck
:::
```

## A recorded verdict tests the review procedure

**Context:** the review is an agent's judgment, and CI calls no model. **Decision:** the tests check what consumers
of the procedure rely on: the verdict's schema, the rule ids of the rubric, and a verdict recorded by a fresh agent
for a fixture app with a planted ad. The fixture's repo is committed with a fixed author and date, so its commit is
the same everywhere; the test checks that the recorded verdict validates, names that commit and fails the app on the
ad's rule. **Consequences:** a change to the fixture, the schema or a rule id fails the tests until the verdict is
recorded again; whether agents judge well is measured by hand, in reviews and evals.

```arc42
:::decision
id: dec-recorded-verdict
title: A recorded verdict tests the review procedure
status: accepted
date: 2026-10-09
addresses: qg-checked-not-declared, qg-guidance-evolves
:::
```

## Evals by hand with three assistants

**Context:** other people's assistants cannot be observed. **Decision:** the evals run by hand with Claude Code,
Codex and Gemini CLI on their latest models; there is no automated eval pipeline. **Consequences:** evals before
merging guidance changes; the p90 of failed pre-push runs is measured there. How the runs are built:
`dec-eval-runs-with-harbor`, which refines this decision.

```arc42
:::decision
id: dec-evals-by-hand
title: Evals by hand with three assistants
status: accepted
date: 2026-10-08
addresses: qg-any-assistant, qg-few-iterations
:::
```

## Eval runs with Harbor: single-step tasks, a simulated creator, a scoring verifier

**Context:** the evals test assistant configurations (harness, version, model, settings) against a guidance that works
as a chain; they must be simple to run by the orchestrating agent and conclusive, and a spike showed that Harbor runs
in the cloud container. **Decision:** each scenario is a single-step Harbor task from a fresh or a prepared start state
(a git bundle in the image), the creator played by Harbor's simulated user from a persona, run through a wrapper with a
scrubbed environment, at least three trials per task and configuration, scored at the end by a verifier over the
collected artifacts and by a script over the transcript. **Consequences:** an eval is one command, scored per
expectation with evidence, re-scored with `harbor job regrade` and compared only within a configuration; the images,
prepared states and a local patch for Harbor's ACP bridge must be maintained. The full ADR with options and matrix:
[docs/adr/eval-runs-with-harbor.md](https://github.com/lernapps/tooling/blob/main/docs/adr/eval-runs-with-harbor.md).

```arc42
:::decision
id: dec-eval-runs-with-harbor
title: Eval runs with Harbor: single-step tasks, a simulated creator, a scoring verifier
status: accepted
date: 2026-10-17
addresses: qg-any-assistant, qg-few-iterations, qg-guidance-evolves, risk-invisible-failures, risk-owner-bottleneck
:::
```

## Content correctness is suggested

**Context:** correctness is checkable only where answers are computable. **Decision:** generator and checker tests,
cited sources and verified links are hints, never a listing condition. **Consequences:** the review notes, but
does not block, missing correctness support.

```arc42
:::decision
id: dec-correctness-suggested
title: Content correctness is suggested
status: accepted
date: 2026-10-08
addresses: qg-simple-to-build
:::
```

## Each app keeps its own content guide

**Context:** the content decisions of a first run (curriculum, competencies, exercise patterns, figures, sources)
live in the plan and the conversation; an agent who extends the app later sees neither, and generic guidance cannot
know them. **Decision:** every app keeps its content decisions in a content guide in its repo, an app-local skill with
fixed parts. The generator starts it, the assistant fills it once the creator has confirmed the plan and changes it
with every content decision; it takes precedence over the generic content skills, which stay independent of the
archetype. The check asks only that the guide exists and is filled once the app has content; whether it says what
was built is judged by the review. A check of its freshness would be too noisy. **Consequences:** a follow-up agent
starts from the app's own decisions; the plan stays the record of one run; a stale guide is found by the review, not
by the hooks.

```arc42
:::decision
id: dec-app-content-guide
title: Each app keeps its own content guide
status: accepted
date: 2026-10-14
addresses: qg-guidance-evolves, qg-few-iterations, qg-any-assistant
:::
```

## One skill, one phase

**Context:** the skills mixed process, the use of the tooling and content know-how, and each held parts for several
phases. Agents read whole skills too early (the tooling's rules in Explore) and missed others when they were needed
(the brief for sub-agents, the source checks); the building blocks could not be mapped to the phases.
**Decision:** the process guidance alone holds in every phase. Every skill belongs to one phase of Explore, Plan, Code
and Commit, and its description says first when it is needed (agentskills.io: the description triggers the skill).
The skills are grouped on disk by what they hold: process, tooling, content, archetypes. Each archetype has a design
skill for Explore and one for Code. Every skill but the archetypes' is installed at the start; the archetype's two
right after its choice in Explore. What an archetype can do is read from its template's README in app-templates,
never copied into a skill. GitHub comes in Commit only; Code is local. A reference is linked with the moment to read it. **Consequences:** an agent reads less and later; a
harness offers a skill when its phase comes; the templates load each skill at its task, and a test checks that the
phase of the task and of the description agree. `lernapps update` installs the skills of the app's archetype only.

```arc42
:::decision
id: dec-one-skill-one-phase
title: One skill, one phase
status: accepted
date: 2026-10-20
addresses: qg-guidance-evolves, qg-few-iterations, qg-any-assistant
:::
```

## The plan is read and changed by commands, one archetype per plan

**Context:** manual runs with three explainers showed how assistants treat the plan as a file: they read the whole
template once (about 17 000 characters, with the branches of every archetype) and not again, changed it with scripts
of their own, ticked every box of a phase in one replacement, and guessed file names where a task said
`lernapps-<archetype>`. The skills, in turn, repeated what the plan said and told how to use the plan.
**Decision:** three layers, each with one job. The agent instructions hold the process that is the same for every
app. The plan file holds the method of one app: it is made for its archetype, by `lernapps skills --archetype`, which
puts the archetype's tasks (`guidance/plan-<archetype>.md`) into the plan and names its skills. The skills explain
conventions, each a rule that a check or the review validates; they hold no process. `lernapps plan` is the way to
the tasks: `next`, `done`, `skip`, `add`, `new`. Tasks, phase and front matter change only through it; the free
sections (Goal, Key decisions, Notes, Answers, Entry draft, Content method, Retrospective) the assistant writes by
hand. A checkpoint is ticked only with the creator's answer, which stays in the plan. The commit hook stops a commit
that reworded or removed a task (`plan-file`).
**Consequences:** an assistant reads one task at a time, with exact skill and file names; the plan stays Markdown
that the creator reads, and no state lives outside it. The commands cannot prove that a task was done, and a hand
can still tick a box: the rule is told, the hook catches only rewording. Every step of the plan is now a call of
`npx`, which a harness must allow. The fallback without `npx` works on the template by hand. Rejected: a workflow
server (an agent protocol, `qg-any-assistant`); a state file beside the plan (two sources).

```arc42
:::decision
id: dec-plan-commands
title: The plan is read and changed by commands, one archetype per plan
status: accepted
date: 2026-11-19
addresses: qg-few-iterations, qg-any-assistant, qg-guidance-evolves, risk-assistants-skip-guidance
:::
```

## The tooling sends nothing

**Context:** sessions that never reach a listing stay invisible, but the platform collects nothing in secret.
**Decision:** the tooling sends nothing about a creator, an app or a session. Measurements stay in the creator's
repo (plan file) and reach the platform only with a listing. Feedback from an assistant to the platform needs the
creator's consent for each sending and carries structured totals only, through the platform's anonymous feedback
channel. **Consequences:** measurement relies on evals, listings and conversations with creators.

```arc42
:::decision
id: dec-tooling-sends-nothing
title: The tooling sends nothing
status: accepted
date: 2026-10-08
addresses: qg-nothing-collected, risk-invisible-failures
:::
```

## Every report is bound to a commit

**Context:** apps may be deployed anywhere, and a validation does not stay true when the app changes.
**Decision:** every validation report names the commit (or the URL and time) it checked. Showing an entry as a
fact sheet of an app deployed elsewhere, and re-validating listed apps, belong to the app overview and build on
that. **Consequences:** the deployed app can be traced to the validated commit.

```arc42
:::decision
id: dec-report-per-commit
title: Every report is bound to a commit
status: accepted
date: 2026-10-08
addresses: qg-checked-not-declared
:::
```

## A release starts an app first

**Context:** version 0.6.3 broke `lernapps init` in CI: Renovate raised the package `skills` by a patch (1.7.6), which
freezes `skills-lock.json` by default when `CI` is set, and no test of the tooling started an app with `CI` set. Every
pull request of lernapps/apps turned red, whose tests start an app in GitHub Actions. A release is public and cannot be
taken back. **Decision:** the package as it would be published must start an app as an assistant does
(`npx … lernapps init`, then `lernapps skills --archetype`), with `CI` unset and with `CI=true`
(`test/init.e2e.test.ts`). The test is a required check of every pull request (CI runs every test; the pre-push hook
runs it when the code or the dependencies change), and `release.yml` runs it again on what it releases, before
semantic-release publishes (`test/release-gate.test.ts` holds that order). A command that writes a lock file of a tool
says so explicitly (`--no-frozen-lockfile`) instead of relying on the tool's default. **Consequences:** a dependency
that changes its behaviour in CI fails a pull request or, at the latest, the release, and never reaches npm; the release
takes a minute longer.

```arc42
:::decision
id: dec-release-starts-an-app
title: A release starts an app first
status: accepted
date: 2026-11-07
addresses: risk-invisible-failures, risk-release-chain
:::
```
