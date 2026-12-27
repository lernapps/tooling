// The contract of the process guidance (guidance/, skills/), as its consumers rely on it:
//   - the hooks (pre-push) and the review read the plan's front matter; it validates against the exported schema;
//   - the review and the evals read the retrospective; its sections are in every plan started from the template;
//   - the generator copies AGENTS.md and the template; what AGENTS.md points to exists in the package.
// How an assistant behaves with these files is checked by hand (the evals), not here.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { parse } from "yaml";
import { archetypeSkills } from "../generator/init.ts";
import { applyArchetype } from "../src/plan.ts";
import { frontMatter, frontMatterErrors, headings } from "./plan.ts";
import { repoRoot, run } from "./support.ts";

const file = (path: string) => join(repoRoot, path);
const read = (path: string) => readFileSync(file(path), "utf8");

const SCHEMA = "guidance/plan-front-matter.v1.schema.json";
const TEMPLATE = "guidance/plan-template.md";
const INCREMENT = "guidance/increment-template.md";
const TEMPLATES = [TEMPLATE, INCREMENT];
const AGENTS = "guidance/AGENTS.md";
const ARCHETYPES = ["explainer", "interactive", "quiz"] as const;
/** The archetype's part of a plan, which `lernapps skills --archetype` and `lernapps plan new` put into a template. */
const part = (archetype: string) => `guidance/plan-${archetype}.md`;
/** Each template as the plan of each archetype: what an assistant works with once the archetype is chosen. */
const BUILT = TEMPLATES.flatMap((template) =>
  ARCHETYPES.map((archetype) => [template, archetype] as [string, (typeof ARCHETYPES)[number]]),
);
const built = (template: string, archetype: string) => applyArchetype(read(template), archetype, read(part(archetype)));
const PHASES = ["Explore", "Plan", "Code", "Commit"] as const;
const fixture = (name: string) => `test/fixtures/plans/${name}.md`;
/** A level-2 section of a plan, up to the next one. */
const section = (plan: string, heading: string) => plan.slice(plan.indexOf(`\n${heading}\n`)).split(/\n## /)[1] ?? "";

/** The sections every plan has, in this order: the phases, then the retrospective with its parts. */
const PLAN_SECTIONS = ["## Explore", "## Plan", "## Code", "## Commit", "## Retrospective"];
const RETROSPECTIVE_SECTIONS = ["### Phases reached", "### Creator turns after the plan", "### Where I had to guess"];

describe("the plan's front matter", () => {
  test.each(TEMPLATES)("of %s validates against the schema", (template) => {
    expect(frontMatterErrors(file(SCHEMA), file(template))).toEqual([]);
  });

  test.each(TEMPLATES)("of %s starts in Explore, without an archetype, with no failed runs", (template) => {
    expect(frontMatter(read(template))).toEqual({
      archetype: null,
      phase: "explore",
      prePushFailures: 0,
      failedChecks: {},
    });
  });

  test("of a filled plan validates against the schema", () => {
    expect(frontMatterErrors(file(SCHEMA), file(fixture("filled")))).toEqual([]);
  });

  test.each([
    [
      "without the counter of the hooks",
      "missing-counter",
      "front matter must have required property 'prePushFailures'",
    ],
    ["in Code without an archetype", "code-without-archetype", "front matter/archetype must be string"],
    [
      "with an unknown phase",
      "unknown-phase",
      "front matter/phase must be equal to one of the allowed values: explore",
    ],
    ["with a misspelt key", "misspelt-key", "front matter must NOT have additional properties: prepushFailures"],
  ])("of a plan %s fails with a message naming the problem", (_name, plan, message) => {
    expect(frontMatterErrors(file(SCHEMA), file(fixture(plan))).join("\n")).toContain(message);
  });
});

describe("the plan's sections", () => {
  test.each([...TEMPLATES, fixture("filled")])("%s has the phases and the retrospective, in order", (plan) => {
    const level2 = headings(read(plan)).filter((heading) => PLAN_SECTIONS.includes(heading));
    expect(level2).toEqual(PLAN_SECTIONS);
  });

  test.each([...TEMPLATES, fixture("filled")])("%s has every section the retrospective needs", (plan) => {
    const all = headings(read(plan));
    const retrospective = all.slice(all.indexOf("## Retrospective"));
    expect(retrospective).toEqual(expect.arrayContaining(RETROSPECTIVE_SECTIONS));
  });

  test.each(TEMPLATES)(
    "%s marks the creator's checkpoints: research, confirm the plan, the pattern page, publish, list",
    (template) => {
      const checkpoints = read(template)
        .split("\n")
        .filter((line) => line.includes("**Checkpoint:**"));
      expect(checkpoints).toHaveLength(5);
      expect(checkpoints.join("\n")).toMatch(/research[\s\S]*confirm[\s\S]*pattern page[\s\S]*publish[\s\S]*list/i);
    },
  );

  test("the first publish starts the workflow the generator writes, also when GitHub starts no run for the push", () => {
    // pages.yml has no paths filter (its actions skip a push of only .vibe/), but a push that creates main from
    // commits GitHub already has may still start no run: the skill of Commit has the run started by hand, as a
    // safety net
    const workflow = parse(read("generator/app/.github/workflows/pages.yml")) as {
      name: string;
      on: Record<string, unknown>;
    };
    expect(workflow.name).toBe("Pages");
    expect(workflow.on).toHaveProperty("workflow_dispatch");
    expect(JSON.stringify(workflow.on)).not.toContain("paths");
    const github = read("skills/process/lernapps-github/SKILL.md");
    expect(github).toContain("gh run list --workflow Pages --branch main --commit");
    expect(github).toContain("gh workflow run Pages --ref main");
  });

  test("the GitHub skill's start steps push main and gh-pages through the app's pre-push hook and leave work on main", () => {
    // the goal: the first push of the app works, with the hook checking the app. Run the commands of steps 4 to 6
    // in an app whose hook rejects a push from a folder without the app (what `git switch --orphan` leaves).
    const setup = read("skills/process/lernapps-github/SKILL.md");
    const steps = setup.slice(setup.indexOf("\n4. "), setup.indexOf("\n7. "));
    const script = [...steps.matchAll(/```sh\n([\s\S]*?)```/g)].map((m) => m[1]).join("");
    expect(script).not.toBe("");

    const dir = mkdtempSync(join(tmpdir(), "start-steps-"));
    const app = join(dir, "app");
    const origin = join(dir, "origin.git");
    const env = {
      GIT_AUTHOR_NAME: "t",
      GIT_AUTHOR_EMAIL: "t@example.org",
      GIT_COMMITTER_NAME: "t",
      GIT_COMMITTER_EMAIL: "t@example.org",
    };
    const git = (cwd: string, ...args: string[]) => run("git", args, cwd, env);
    mkdirSync(app);
    expect(git(dir, "init", "--bare", "-q", origin).code).toBe(0);
    expect(git(app, "init", "-q", "-b", "work").code).toBe(0);
    writeFileSync(join(app, "package.json"), "{}\n");
    writeFileSync(join(app, "index.html"), "<!doctype html>\n");
    git(app, "add", "-A");
    expect(git(app, "commit", "-q", "-m", "feat: first version").code).toBe(0);
    git(app, "remote", "add", "origin", origin);
    const hook = join(app, ".git", "hooks", "pre-push");
    writeFileSync(hook, '#!/bin/sh\n[ -f package.json ] || { echo "no app package here" >&2; exit 1; }\n');
    chmodSync(hook, 0o755);

    const result = run("sh", ["-ec", script], app, env);
    expect(result.stderr).not.toContain("no app package here");
    expect(result.code, result.stderr).toBe(0);
    // both branches are on the remote, and the app is still there
    const heads = git(app, "ls-remote", "--heads", "origin").stdout;
    expect(heads).toContain("refs/heads/main");
    expect(heads).toContain("refs/heads/gh-pages");
    expect(existsSync(join(app, "package.json"))).toBe(true);
    // work sits on main: main is an ancestor, and the first version is its only commit on top
    expect(git(app, "merge-base", "--is-ancestor", "origin/main", "work").code).toBe(0);
    expect(git(app, "rev-list", "--count", "origin/main..work").stdout.trim()).toBe("1");
    expect(git(app, "branch", "--show-current").stdout.trim()).toBe("work");

    const at = (text: string) => setup.indexOf(text);
    expect(at("git push -u origin <branch>")).toBeGreaterThan(at("-f build_type=legacy"));
    expect(setup).toContain("pages-from-gh-pages");
    expect(setup).toContain("https://lernapps.net/tooling/github/");
    // GraphQL may be blocked where the assistant runs: guidance and skills use REST (gh api) for writes
    for (const path of [TEMPLATE, INCREMENT, "skills/process/lernapps-github/SKILL.md"]) {
      expect(read(path), path).not.toMatch(/gh repo (view|edit)|gh pr (create|ready)/);
    }
    // until Commit the app is local: the technique does not get in the way of the content
    expect(section(read(TEMPLATE), "## Code")).not.toMatch(/push|lernapps-github/);
    expect(section(read(TEMPLATE), "## Commit")).toContain("Load skill `lernapps-github`");
  });

  test("the template pushes the plan with the filled retrospective before the listing pull request", () => {
    // the listing check (retrospective-filled) and the maintainer's review read the current plan in the app's repo
    const tasks = section(read(TEMPLATE), "## Commit").split("\n- [ ] ");
    const at = (text: string) => tasks.findIndex((task) => task.includes(text));
    expect(at("Fill the retrospective")).toBeGreaterThan(0);
    expect(at("Commit this plan on `main` and push it")).toBe(at("Fill the retrospective") + 1);
    expect(at("Open the listing pull request")).toBeGreaterThan(at("Commit this plan on `main` and push it"));
  });

  test("the template leaves the entry to the listing skill, in Commit: no schema is read in Explore", () => {
    const template = read(TEMPLATE);
    expect(section(template, "## Commit")).toContain("Load skill `lernapps-listing`. Write the entry");
    expect(section(template, "## Explore")).not.toContain("schema");
    for (const field of ["grades", "fitness", "thirdParty", "keywords"]) expect(template).not.toContain(field);
  });

  test.each(BUILT)(
    "%s becomes the plan of the %s: no place for an archetype and no placeholder is left",
    (template, archetype) => {
      const plan = built(template, archetype);
      expect(plan).not.toMatch(/<!-- archetype: /);
      expect(plan).not.toContain("<archetype>");
      expect(frontMatter(plan)).toMatchObject({ archetype, phase: "explore" });
      expect(headings(plan).filter((heading) => PLAN_SECTIONS.includes(heading))).toEqual(PLAN_SECTIONS);
    },
  );

  test.each(ARCHETYPES)("every section of the %s's part has its place in a template", (archetype) => {
    const places = TEMPLATES.flatMap((template) =>
      [...read(template).matchAll(/^<!-- archetype: ([a-z-]+) -->$/gm)].map((match) => match[1]),
    );
    for (const [, name] of read(part(archetype)).matchAll(/^## ([a-z-]+)$/gm)) expect(places).toContain(name);
  });
});

describe("AGENTS.md", () => {
  test("stays short: it is loaded in every turn", () => {
    // the part written by hand; the table of the process rules (scripts/agents-md.ts) is as long as the rules are
    const agents = read(AGENTS);
    const handWritten = agents.replace(/<!-- process rules:[\s\S]*<!-- end of the process rules -->/, "");
    expect(handWritten).not.toBe(agents);
    expect(handWritten.split(/\s+/).length).toBeLessThanOrEqual(350);
  });

  test("leaves the branch to push to the current plan: each template names its own", () => {
    expect(read(AGENTS)).toContain("Push only the branch the current plan names");
    expect(read(TEMPLATE)).toContain("Work on the branch `work`");
    expect(read(INCREMENT)).toContain("Work on the branch `increment/<NN>-<short name>`");
    // a checkpoint cannot be skipped, so the pull request to the catalog is a task of its own that can
    expect(read(INCREMENT)).toMatch(
      /- \[ \] The entry changed: open the pull request to the catalog[^]*Else skip this task[^]*\*\*Checkpoint:\*\* list\. Tell the creator/,
    );
  });

  test("points to the plans and to `lernapps plan`, which reads and starts them", () => {
    const agents = read(AGENTS);
    expect(agents).toContain(".vibe/plans/<NN>-<short name>.md");
    expect(agents).toContain("npx --no -- lernapps plan next");
    expect(agents).toContain("npx --no -- lernapps plan new <short name>");
    for (const template of TEMPLATES) expect(read(template)).toMatch(/^---\n/);
  });
});

describe("the skills", () => {
  // Names in backticks after "skill": `lernapps-app`; the "Not installed" hint names a repo, not a skill.
  const named = (text: string) => [...text.matchAll(/skills?\s+`([a-z][a-z0-9-]*)`/g)].map((match) => match[1]);
  /** Each skill's folder below skills/, by name: skills/<group>/<name>/. Only lernapps-* skills ship to apps. */
  const folders = new Map(
    readdirSync(file("skills")).flatMap((group) =>
      readdirSync(file(`skills/${group}`))
        .filter((name) => name.startsWith("lernapps-"))
        .map((name) => [name, `skills/${group}/${name}`] as const),
    ),
  );
  const skills = [...folders.keys()];
  const folder = (name: string) => folders.get(name) ?? `skills/?/${name}`;
  /** The files of a skill besides its SKILL.md, relative to its folder, e.g. references/platform-rules.md. */
  const filesOf = (name: string) =>
    readdirSync(file(folder(name)), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) =>
        relative(file(folder(name)), join(entry.parentPath, entry.name))
          .split("\\")
          .join("/"),
      )
      .filter((path) => path !== "SKILL.md");
  const exported = () => (JSON.parse(read("package.json")) as { exports: Record<string, string> }).exports;
  const description = (name: string) => /^description: (.*)$/m.exec(read(`${folder(name)}/SKILL.md`))?.[1] ?? "";

  test("the skills are grouped by what they hold: process, tooling, content, archetypes", () => {
    expect(readdirSync(file("skills")).sort()).toEqual(["archetypes", "content", "process", "tooling"]);
  });

  test.each(skills)("the skill %s has front matter that parses as YAML, named after its folder", (name) => {
    // `skills add` skips a skill whose front matter is no YAML, e.g. an unquoted "archetype: quiz" in the description
    const front = /^---\n([\s\S]*?)\n---\n/.exec(read(`${folder(name)}/SKILL.md`))?.[1] ?? "";
    expect(parse(front)).toMatchObject({ name, description: expect.any(String) });
  });

  test("`skills add` installs every skill", { timeout: 180_000 }, () => {
    const target = mkdtempSync(join(tmpdir(), "skills-add-"));
    const added = run("npx", ["--yes", "skills", "add", repoRoot, "--skill", "*", "--yes"], target);
    expect(added.code, `${added.stdout}${added.stderr}`).toBe(0);
    // only the lernapps-* skills ship to apps; a skill planted by another test in a clone is not one of them
    const installed = readdirSync(join(target, ".agents/skills")).filter((name) => name.startsWith("lernapps-"));
    expect(installed.sort()).toEqual([...skills].sort());
  });

  test.each(skills)("the skill %s links each of its files from SKILL.md and exports them", (name) => {
    // progressive disclosure (agentskills.io): SKILL.md is the entry and links the files an assistant reads on demand
    const skill = read(`${folder(name)}/SKILL.md`);
    const links = [...skill.matchAll(/\]\(([^)#\s]+)\)/g)]
      .map((match) => match[1] ?? "")
      .filter((link) => !/^[a-z]+:/.test(link));
    for (const link of links) expect(existsSync(file(`${folder(name)}/${link}`)), `${name} links ${link}`).toBe(true);
    for (const path of filesOf(name)) {
      expect(links, `SKILL.md of ${name} links ${path}`).toContain(path);
      expect(exported(), `package.json exports ${name}/${path}`).toHaveProperty(`./${folder(name)}/${path}`);
    }
  });

  test.each(skills)("the skill %s belongs to one phase: its description starts with when, in that phase", (name) => {
    // skills are found by their description (agentskills.io): it says first when the skill is needed
    expect(description(name)).toMatch(/^Use (?:at the start of |right after |)in (Explore|Plan|Code|Commit)\b/);
    expect(description(name).length).toBeLessThanOrEqual(1024);
  });

  test.each(BUILT)(
    "%s as the plan of the %s loads each skill in the phase its description names",
    (template, archetype) => {
      const plan = built(template, archetype);
      for (const phase of PHASES) {
        for (const name of named(section(plan, `## ${phase}`))) {
          const skill = name ?? "";
          if (!skills.includes(skill)) continue; // a name that is no skill: the next test fails on it
          expect(description(skill), `${template}: ${phase} names ${name}`).toMatch(
            new RegExp(`^Use .*?in ${phase}\\b`),
          );
        }
      }
    },
  );

  test.each([
    TEMPLATE,
    INCREMENT,
    ...ARCHETYPES.map(part),
    AGENTS,
    ...skills.flatMap((name) => ["SKILL.md", ...filesOf(name)].map((path) => `${folder(name)}/${path}`)),
  ])("every skill %s names exists, with its name, and a consumer can resolve it", (path) => {
    const exports = exported();
    for (const name of named(read(path))) {
      if (name === undefined) continue;
      expect(skills, `${path} names the skill ${name}`).toContain(name);
      expect(read(`${folder(name)}/SKILL.md`)).toMatch(new RegExp(`^---\\nname: ${name}\\n`));
      expect(exports, `package.json exports ${name}`).toHaveProperty(`./${folder(name)}/SKILL.md`);
    }
  });

  test("init syncs every skill but the archetypes' at the start, the plan template names `skills --archetype` when Explore chooses one and Commit needs one", () => {
    const explore = section(read(TEMPLATE), "## Explore");
    const groups = (...names: string[]) =>
      skills.filter((name) => names.includes(folder(name).split("/")[1] ?? "")).sort();
    // what init leaves out are exactly the skills of the group archetypes
    expect(
      archetypeSkills()
        .map((skill) => skill.name)
        .sort(),
    ).toEqual(groups("archetypes"));
    expect(explore).toContain("npx --no -- lernapps skills --archetype <name>");
    for (const name of groups("archetypes")) {
      expect(name).toMatch(/^lernapps-(quiz|explainer|interactive)(-design)?$|^lernapps-explainer-self-assessment$/);
    }
    // the explainer's self-assessment, once its content is known: in Commit, of the first version and of every increment
    for (const template of TEMPLATES) {
      expect(section(built(template, "explainer"), "## Commit")).toContain("lernapps-explainer-self-assessment");
    }
  });

  test("the listing skill points to the entry schema and the catalog's listing guide instead of repeating them", () => {
    const skill = read("skills/process/lernapps-listing/SKILL.md");
    expect(skill).toContain("https://lernapps.net/apps/schemas/entry.v1.schema.json");
    expect(skill).toContain("https://lernapps.net/apps/enter/llms.txt");
    for (const field of ["grades", "thirdParty", "keywords", "topics"]) expect(skill).not.toContain(field);
  });
});

test("the reading path of an explainer stays within its budget", () => {
  // What an assistant reads on the way to a first explainer on the learning map, without a component and without a
  // foreign language: the agent instructions, the plan of the explainer, each skill the plan loads and each reference
  // its task or its "Read when" names without a condition. Every character is read again with each later step, so
  // the path has a budget (concept-terse-output). Before the plan had commands and each topic one home, the same
  // path had about 144 000 characters, with the entry schema read in Explore. Raise the budget only with a reason;
  // a text that grows makes room by moving what a finding can name into a reference read on demand.
  // Raised from 113 000 for the subject check: trivial exercises got past every check (`exercise-needs-the-page`).
  // Raised from 115 000 for the schema types of app-templates 0.39 to 0.41, which the skill generates: the 3D model of a
  // labelled figure (model, node, at) and the author of an image's credit. Lowered from 115 500 to 111 500 (the path
  // had 111 037): the rules `lernapps check` counts are read on demand in skill `lernapps-explainer`, the credit of a
  // block is one generated type, what the build says about a self-assessment is a reference, and the plan navigates
  // instead of repeating its skills and AGENTS.md.
  // Raised from 111 500 to 112 600: writing for understanding (`explainer-understandable`), one sub-agent per chapter
  // (`explainer-agent-per-chapter`) and the three questions of the learner check.
  // Raised from 112 600 to 116 900: the question type `categorization` with how to choose categories
  // (`quiz-clean-categories`), a concrete open task with its example (`explainer-open-points`), and what 31 German
  // explainers got wrong with every check passed: no reason for the page, one thing explained four times, answers that
  // stand out.
  // Raised from 116 900 to 118 600: the guiding question of the app (`explainer-guiding-question`). Two first drafts
  // compared blind had no thread between their chapters, and their own components rejected right answers.
  // Lowered from 118 600 to 103 000 (the path had 102 754): the explainer skills hold only the method of an explainer, as
  // numbered rules, and what holds for one subject only moved into the reference of that subject.
  const skill = (group: string, name: string, ...references: string[]) =>
    ["SKILL.md", ...references.map((reference) => `references/${reference}`)].map(
      (path) => `skills/${group}/${name}/${path}`,
    );
  const path = [
    AGENTS,
    ...skill("process", "lernapps-app"),
    ...skill("content", "lernapps-exercise-patterns", "mathematics.md"),
    ...skill("content", "lernapps-content-research", "sources.md"),
    ...skill("archetypes", "lernapps-explainer-design", "rules.md"),
    ...skill("tooling", "lernapps-cli"),
    ...skill("archetypes", "lernapps-explainer", "blocks.md", "exercises.md", "structure.md"),
    ...skill("content", "lernapps-content-questions", "question-types.md"),
    ...skill("process", "lernapps-learner-check", "page.md", "whole-app.md", "subject.md"),
    ...skill("archetypes", "lernapps-explainer-self-assessment"),
    ...skill("process", "lernapps-github"),
    ...skill("process", "lernapps-commit"),
    ...skill("process", "lernapps-listing"),
  ];
  const read = (file: string) => readFileSync(join(repoRoot, file), "utf8");
  const plan = built(TEMPLATE, "explainer");
  for (const file of path.slice(1)) {
    const name = file.split("/")[2] ?? "";
    expect(plan, `the plan of the explainer loads ${name}`).toContain(`\`${name}\``);
  }
  const characters = plan.length + path.reduce((sum, file) => sum + read(file).length, 0);
  expect(characters).toBeLessThanOrEqual(103_000);
});

test("AGENTS.md holds every process rule of workflow-rules.md, as the table scripts/agents-md.ts writes", async () => {
  const { processRules, withTable } = await import("../scripts/agents-md.ts");
  const agents = read(AGENTS);
  expect(withTable(agents)).toBe(agents);
  const rules = processRules();
  expect(rules.length).toBeGreaterThan(5);
  for (const rule of rules) expect(agents).toContain(`| \`${rule.id}\` |`);
});

test("llms.txt checks the entry criteria, has a fallback without npx and ends with AGENTS.md", async () => {
  const { llms } = await import("../scripts/llms.ts");
  const text = llms();
  expect(text).toContain("## Before you start: check the entry criteria");
  expect(text).toContain("**`npx` may run:**");
  expect(text).toContain("### Fallback: without `npx`, for Explore and Plan");
  // AGENTS.md at the end, its headings one level down, with every process rule
  const agents = text.slice(text.indexOf("## AGENTS.md"));
  expect(agents).toContain("### Process rules");
  expect(agents).toContain("| `early-preview` |");
  // the files the fallback copies exist in this repository
  for (const path of [
    "guidance/plan-template.md",
    "guidance/AGENTS.md",
    "skills/process",
    "skills/content",
    "skills/tooling",
  ])
    expect(existsSync(join(repoRoot, path)), path).toBe(true);
});

test("explainer skill references hold every block type and stay in sync with scripts/schema-refs.ts", async () => {
  const { syncSchemaRefs, uncoveredBlockTypes } = await import("../scripts/schema-refs.ts");
  expect(uncoveredBlockTypes()).toEqual([]);
  expect(syncSchemaRefs(true)).toEqual([]);
});

test("agent-facing guidance and skills never direct readers to the raw explainer JSON schema", () => {
  const forbidden = /(?:explainer\.v[12]|blocks\.v1|question\.v1|text\.v1)\.schema\.json|\$defs\/[A-Za-z]+/;
  const offenders: string[] = [];
  const walk = (relDir: string): void => {
    for (const entry of readdirSync(join(repoRoot, relDir), { withFileTypes: true })) {
      const rel = `${relDir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith(".md") || entry.name.endsWith(".txt")) {
        const text = read(rel);
        const match = forbidden.exec(text);
        if (match) offenders.push(`${rel}: ${match[0]}`);
      }
    }
  };
  walk("skills");
  walk("guidance");
  const llmsText = read("site/llms.txt");
  const llmsMatch = forbidden.exec(llmsText);
  if (llmsMatch) offenders.push(`site/llms.txt: ${llmsMatch[0]}`);
  expect(offenders).toEqual([]);
});
