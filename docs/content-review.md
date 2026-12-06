# Content review checklist

Every template is checked against this list before it's approved (by Claude, or by the owner at `/admin/review`). A template that fails any item stays a draft until it's fixed. Decisions and reasons go in `content/<subject>/review-log.json`.

**Automated (must already pass):** `npm run content:check` (no errors or warnings), `npm run content:build` for its topic (all worksheets build), unit tests.

**Read at least 5 samples per difficulty and check:**

1. **Correct maths.** Every answer, region and count is right; explanations reach the same answer as the answer box.
2. **Pearson style.** Wording, notation and structure match the pattern catalogue (e.g. ℰ, \(A'\), \(n(A \cap B)\), "Show all this information on the Venn diagram"), without copying past-paper text.
3. **Clear and unambiguous.** One reasonable reading; every symbol and set used is defined; no leftover or unused information.
4. **Fair difficulty.** Easy, medium and hard differ in a way a student would notice, and match the catalogue's difficulty notes.
5. **Sensible numbers.** No degenerate cases (empty or everything answers, trivial regions, ugly values) unless that's the point.
6. **Marks match the mark scheme.** Mark totals match Pearson for the pattern; every mark-scheme line describes how we actually mark (working boxes for method marks, ft where Pearson follows through).
7. **Helpful feedback.** Explanations teach the method, not just the answer; known-mistake feedback is accurate and only fires for that mistake.
8. **Fits the syllabus.** Spec refs are right; nothing outside the specification.
