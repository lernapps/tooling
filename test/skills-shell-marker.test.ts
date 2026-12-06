// The skills that a chat assistant without a shell reads (the browser path of lernapps practice) say what applies only
// in a project with a shell: every line that names `npx`, `lernapps check`, `node_modules`, `.agents/`, `.vibe/`,
// `npm run` or `curl` stands in a paragraph, list item or section that starts with `[shell]`, so that a chat skips it. A
// line that names `lernapps check` together with `validate.mjs` (the check of the chat) needs no marking.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { repoRoot } from "./repo-copy.ts";

const SKILLS = [
  "archetypes/lernapps-explainer",
  "archetypes/lernapps-explainer-design",
  "archetypes/lernapps-explainer-self-assessment",
  "content/lernapps-content-questions",
  "content/lernapps-content-research",
  "content/lernapps-exercise-patterns",
];
const SHELL = /npx|lernapps check|node_modules|\.agents\/|\.vibe\/|npm run|curl/;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith(".md") ? [path] : [];
  });

/** The lines outside every `[shell]` block that name something shell-only. */
export const unmarked = (text: string): string[] => {
  const found: string[] = [];
  let headingLevel = 0; // level of the `[shell]` heading whose section we are in, 0 = none
  let block: string[] = [];
  const flush = () => {
    const first = (block[0] ?? "").replace(/^\s*(?:[-*]|\d+\.)\s+/, "");
    if (!first.startsWith("[shell]") && headingLevel === 0) {
      for (const line of block) if (SHELL.test(line) && !/validate\.mjs/.test(line)) found.push(line.trim());
    }
    block = [];
  };
  let inFence = false;
  for (const line of text.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    const heading = !inFence ? /^(#+)\s+(.*)$/.exec(line) : null;
    if (heading) {
      flush();
      const level = heading[1]!.length;
      if (headingLevel !== 0 && level <= headingLevel) headingLevel = 0;
      if (heading[2]!.startsWith("[shell]")) headingLevel = level;
      if (headingLevel === 0 && SHELL.test(line)) found.push(line.trim());
      continue;
    }
    if (line.trim() === "" && !inFence) {
      flush();
      continue;
    }
    if (!inFence && /^\s*(?:[-*]|\d+\.)\s/.test(line)) flush();
    block.push(line);
  }
  flush();
  return found;
};

describe("shell-only passages of the skills a chat reads", () => {
  test("the checker finds an unmarked line and accepts the marked ones", () => {
    expect(unmarked("Run `npx vp build`.")).toEqual(["Run `npx vp build`."]);
    expect(unmarked("[shell] Run `npx vp build`.\nThen go on.")).toEqual([]);
    expect(unmarked("`lernapps check` (`validate.mjs`) counts it.")).toEqual([]);
    expect(unmarked("- [shell] Run `npx x`\n  and `npm run dev`.")).toEqual([]);
    expect(unmarked("## [shell] Check\n\nRun `npx x`.\n\n## Other\n\nRun `npx y`.")).toEqual(["Run `npx y`."]);
  });
  for (const skill of SKILLS) {
    test(`${skill}: every shell-only line starts a [shell] block`, () => {
      for (const file of files(join(repoRoot, "skills", skill))) {
        expect(unmarked(readFileSync(file, "utf8")), file).toEqual([]);
      }
    });
  }
});
