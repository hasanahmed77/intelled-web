# Pattern catalogue: Simultaneous equations (YMA01 P1, spec 1D)

Written 2026-12-21 from the Pearson papers, mark schemes and examiner reports in `sources/ial-maths/` (WMA11: May/June 2025, Oct 2025, Jan 2026, June 2026; examiner report June 2020). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Simultaneous equations appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| May/June 2025 | P1 | Q5(b) | 3 | SQ1 |
| Jan 2026 | P1 | Q2 | 6 | SQ1 |
| June 2026 | P1 | Q7 | 7 | SQ2 |

Not found as its own question: Oct 2025. Substitution is also the method where a line meets a curve (curve sketching, reciprocal tangents).

## Patterns

### SQ1 · One linear and one quadratic equation
- **Setup:** a linear equation in x and y and a quadratic one (x² + y² = …, 2x² − xy = …).
- **Asked:** show the substitution gives a stated quadratic, then solve; answers may be surds (p + q√3).
- **Marks:** M1 substituting, A1 the quadratic (given: cso), M1 solving it, A1 x values, dM1 finding y, A1 the pairs.
- **Answer type:** `set` of `tuple` (x, y), items `exact` for surds; a working box for the quadratic (`equation`).
- **Common mistakes** (2020 report): factorising without showing the quadratic; pairing x and y wrongly.
- **Difficulty:**
  - Easy: y = x + k with a simple quadratic, integer answers
  - Medium: the linear equation needs rearranging, fraction answers
  - Hard: surd answers in a stated form

### SQ2 · Set up and solve from a context (sector)
- **Setup:** two facts (an area and a perimeter of a sector) give two equations in r and θ.
- **Asked:** write the equations, then solve exactly for the valid solution.
- **Marks:** B1 B1 the equations, M1 eliminate, A1 quadratic, A1 answers in the required form.
- **Answer type:** `exact` for each unknown (`form: "a+b√c"` if asked).
- **Common mistakes:** keeping the solution that breaks a given condition (r > 2).
- **Difficulty:**
  - Easy: integer solutions
  - Medium: fraction solutions, choose one
  - Hard: surd solutions

## What this means for the build

1. All types exist (`set`, `tuple`, `exact`, `equation`).

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1D Simultaneous equations by substitution (1.6) | SQ1, SQ2 |
