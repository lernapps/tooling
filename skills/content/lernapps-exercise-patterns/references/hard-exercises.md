# Exercises that need the page

Read when you write or harden exercises (`exercise-needs-the-page`). From the second round of the physics explainers
(lernapps/apps#376): a fresh tester solved many exercises from everyday life, from the longest option or from the
feedback.

## Naive solvers, a test per generator

- A `generated` block or a component of your own exports one or more naive solvers: the answer without the page
  (everyday life, the title, the first or largest number, rule of three, a guessed direction).
- A test runs 67 seeds: each naive solver is wrong on at least 70 %.
- A second test: no fixed answer and not "the largest number" is right on more than 30 % of the seeds. So a choice
  needs at least 4 answers that are right about equally often; with 2 or 3 possible answers, ask for a number, an
  order or one answer per step.
- A pool of fewer than 67 different tasks only where the subject has no more cases; say why in the report.
- Build the naive solver from what the learner sees, never from the solution.

## Hard, not tricky

- Every trap is taught on the page first (a shifted zero, a count of gaps, not of points). Missing → a short block on
  the page, or no trap.
- Values a figure shows stand in the figure, not in the task's text. Screen readers get the same values as visually
  hidden text (`accessible`): pointer and scale, lengths, voltages.
- Meters have a pointer and a scale, no digital display.
- Options of the same length and grammar; the right one at changing places; wrong ones are misconceptions.
- Feedback names the mistake and the way, never the result, not even as "not X" when there are only two answers.
- An input is locked only after a right answer, never after a wrong one.
- The exercise's id stays when its kind changes; an answer stored for the old kind must not break the page.

## The order of the checks

1. Naive solvers green.
2. A learner check by a sub-agent that did not write the page (skill `lernapps-learner-check`), after the first
   reworked page of each chapter.
3. A subject check of every changed chapter, recomputing at least five tasks per exercise. Saving costs never skips it:
   in the physics round it found wrong options, a wrong figure and a speed of 54 km/h for a cyclist.
4. What a tester still solves without the page stays only with a reason per exercise in the report.
