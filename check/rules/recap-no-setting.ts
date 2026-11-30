// A recap page at the start of an explainer in format 2 (before its first learning page) repeats prerequisites the
// learning map lists; it brings no setting, no characters and no material of the app's own. "Loslegen" in the catalog
// skips the start page and these recap pages, so what stands only there never reaches the learner. A recap page later
// in the app is reached by the way through the app and is not checked (dec-explainer-intro-box of lernapps/app-templates). The sign is a
// figure on the recap page: a picture of the app's world is no prerequisite from the map. The page's text decides
// nothing else; whether a text introduces something new is for the review (`topic-has-exercises`). A warning at the
// page. The settings and characters belong in `intro` of src/app.yaml, which the first learning page shows in a box.
// It needs the app's repo: src/app.yaml with `format: 2`.
import type { Check, Problem } from "../check.ts";
import { readExplainer } from "../explainer-map.ts";

/** A block of a figure, at any depth: `type: figure` or `type: labelled-figure` on a line of its own. */
const FIGURE = /^\s*(?:-\s+)?type:\s*["']?(?:figure|labelled-figure)["']?\s*(?:#.*)?$/m;

export default {
  id: "recap-no-setting",
  url: "https://lernapps.net/tooling/rules/#recap-no-setting",
  description:
    "A recap page before the first learning page of an explainer in format 2 has no figure: setting, characters and material of the app stand in `intro` of src/app.yaml, not on a page that “Loslegen” skips.",
  severity: "warning",
  run: async ({ project }) => {
    const explainer = project === undefined ? undefined : readExplainer(project);
    if (explainer === undefined) return undefined;
    const problems: Problem[] = [];
    for (const page of explainer.pages) {
      // the pages "Loslegen" skips: the recap pages before the first learning page
      if (page.recap === undefined) break;
      if (!FIGURE.test(page.text)) continue;
      problems.push({
        where: page.where,
        found:
          "the recap page has a figure; a picture of the app's own setting or material is no prerequisite from the learning map",
        fix: "Move the setting, the characters and the material into `intro` in src/app.yaml (the first learning page shows it in a box) or onto the first learning page. A figure that only repeats a prerequisite may stay: then say so in the page's text, or drop the figure.",
      });
    }
    return problems;
  },
} satisfies Check;
