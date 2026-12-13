# Pattern catalogue: Indices and logarithms (4PM1, spec 1A–1B)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Indices and logarithms appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q11 | 8 | IL4 |
| May 2024 | P1 | Q9 | 9 | IL1, IL6 |
| May 2024 | P1R | Q7 | 9 | IL5, IL3 |
| Nov 2024 | P2 | Q6 | 11 | IL2, IL3 |
| May 2025 | P1 | Q10 | 11 | IL1, IL6 |
| May 2025 | P2R | Q9 | 9 | IL2, IL3 |
| Nov 2025 | P2 | Q8 | 8 | IL4 |
| May 2026 | P1 | Q9 | 6 | IL2 |
| May 2026 | P1R | Q10 | 7 | IL3 |
| May 2026 | P2R | Q3 (i) | 4 | IL7 |

Logarithms are also the tool in two other topics: "using logarithms, find the least n" in geometric series (series catalogue) and the log/exponential curves drawn to solve equations graphically (graphs catalogue).

Not found as a log or index question: Nov 2023 P2, May 2024 P2/P2R, Nov 2024 P1, May 2025 P1R/P2, Nov 2025 P1, May 2026 P2, Nov 2026 P1.

**Both papers, one question per paper at most, 6–11 marks, usually in the second half.** Every sitting has at least one log question somewhere (here, in series or in graphs).

## Patterns

### IL1 · Evaluate or find an unknown base or power
- **Setup:** a log statement with one unknown: log_a k = p/q with k a perfect power (find a), or log_b of a power of b (find the value).
- **Asked:** the value, often as part (a) before a longer equation.
- **Marks:** M1 converting to index form (a^(p/q) = k), A1 cao.
- **Answer type:** `number` (or `exact` for a fractional power).
- **Common mistakes:** converting the wrong way round (a = k^(p/q) instead of a^(p/q) = k).
- **Difficulty:**
  - Easy: log_a k = integer, k a perfect power
  - Medium: log_a k = p/q
  - Hard: the unknown is inside the log (log_a(2x − 1) = 3)

### IL2 · Solve an equation by changing every log to one base
- **Setup:** a sum of logs of the same unknown with bases that are powers of one number (bases 3, 9, 81; 2, 4, 16; or a constant term with log_b 9 and log_b 3).
- **Asked:** solve for x (or for the base b).
- **Marks:** M1 change of base used correctly (log_9 x = log_3 x / 2), dM1 collect into k·log x, ddM1 rearrange to log x = value, A1, M1 convert to index form, A1 (exact power accepted, e.g. 3⁸). Several equivalent methods (to base 3, 9 or 81) are all accepted.
- **Answer type:** `number` (or `exact` for a power like 3^(1/5)).
- **Common mistakes** (Nov 2024 report): log_b 3 + log_b 9 written as log_b(3 + 9); log_b 3 = 1/5 converted to b = 3^(1/5) instead of b^(1/5) = 3.
- **Difficulty:**
  - Easy: two logs with bases a and a², unknown x
  - Medium: three logs with bases a, a², a⁴, a power of x inside one
  - Hard: the unknown is the base (log_b of two powers of 3 equals a constant), answer as a power of a prime

### IL3 · An equation that becomes a quadratic in log x
- **Setup:** log_a x and log_x a appear together (or a log and its reciprocal), with a constant that needs evaluating first (k·log_4 128 = a number).
- **Asked:** solve, giving exact answers (powers).
- **Marks:** B1 the constant evaluated, M1 log_x a = 1/log_a x, dM1 multiply through to a three-term quadratic in y = log_a x, ddM1 solve it, A1 both values of y, M1 A1 both x as exact powers. Decimals without the exact form lose the last A1 ("give exact answers").
- **Answer type:** two `exact` boxes (or one `set`) for the x values, plus a working box for the two values of log_a x.
- **Common mistakes** (Nov 2024 report): not changing to one base; mis-evaluating the constant; giving x = 1.44 instead of the exact 3^(1/3).
- **Difficulty:**
  - Easy: log_a x + log_x a = 5/2 (roots 2 and 1/2 directly)
  - Medium: coefficients on both logs, constant given as a number
  - Hard: the constant has to be worked out from another log first

### IL4 · Simultaneous equations with logs
- **Setup:** two equations in x and y: one combines logs of different bases (needs change of base), the other is a single log equal to a number.
- **Asked:** solve, with an algebraic method.
- **Marks:** M1 M1 change of base and the power law, M1 combine to log(x/y) (or similar) = k, M1 remove logs from both equations, A1 a linear relation (x = 9y), M1 substitute, A1 A1 x and y. 8 marks.
- **Answer type:** two `number` boxes (x, y), working box for the relation between x and y.
- **Common mistakes:** leaving a log of a power base unchanged (log_{3³} x left as is gets no credit); removing logs term by term.
- **Difficulty:**
  - Easy: one log equation and one linear equation
  - Medium: both with logs, same base after one change
  - Hard: different bases on each, powers inside the logs

### IL5 · The graph of a log or exponential function
- **Setup:** y = log_a(x + k) or y = a^x + k.
- **Asked:** where the curve meets the axes and the equation of the asymptote (Pearson asks for a sketch with these labelled).
- **Marks:** B1 shape, B1 each intercept, B1 asymptote (we can mark the values, not the shape).
- **Answer type:** `number` / `tuple` for intercepts, `equation` for the asymptote (x = −k). The sketch itself needs M-9.
- **Common mistakes:** asymptote on the wrong axis (y = −k for a log curve).
- **Difficulty:**
  - Easy: y = log_a x + c
  - Medium: y = log_a(x + k)
  - Hard: y = a^(x) − k with an intercept from a log

### IL6 · Combine logs and solve (laws of logs, quadratic inside)
- **Setup:** logs of expressions in x (log_4(4 − 3x)², log_2(x² + 5)), different bases, a constant.
- **Asked:** solve, answers to 3 s.f., sometimes after a "show that the equation can be written as …" part.
- **Marks:** M1 change of base, M1 power law, M1 combine to a single log, M1 remove logs, A1 a quadratic, M1 solve it, A1 A1 the roots; a root that makes a log undefined is rejected (A1 needs the rejection).
- **Answer type:** `number` (3 s.f.) per root; a `text`/`number` box for "which root is rejected" when there are two.
- **Common mistakes:** treating log(a) − log(b) as log(a − b); forgetting the domain check.
- **Difficulty:**
  - Easy: one log equal to a number (log_4(6y − 5) = 3)
  - Medium: two logs of the same base combined, linear inside
  - Hard: different bases, a square inside one log, a root to reject

### IL7 · Index laws with an unknown power
- **Setup:** an identity like (16^(x+2) − 4^(2x+3)) / (2^(4x) · 8^(x+1)) = k: every term a power of one prime, with x in the exponents.
- **Asked:** the constant k (x cancels).
- **Marks:** M1 every term as a power of 2, M1 take out the common factor 2^(4x), M1 simplify the numbers, A1 cao. 4 marks.
- **Answer type:** `number`, with a working box for the expression as powers of 2 (method mark).
- **Common mistakes:** adding indices across a subtraction (2^a − 2^b = 2^(a−b)); (2⁴)^(x+2) written as 2^(4x+2).
- **Difficulty:**
  - Easy: a single product/quotient of powers of 2 or 3, k is a power
  - Medium: one subtraction in the numerator
  - Hard: subtraction in the numerator and a product of two bases in the denominator

## What this means for the build

1. **All markable with the current engine**: `number`, `exact` (powers like 3^(1/3)), `set` for two roots, `equation` for asymptotes. Method marks need working boxes (`final` with `method`), as in Maths B.
2. The IL5 sketch needs M-9 (drawing); asked as intercepts and asymptote until then.
3. The `exact` type must accept powers written as `3^(1/3)` and roots `∛3` as equal; check that both parse.
4. **Typical marks:** 6–11 per question, both papers.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1A The functions aˣ and log_b x | IL5 |
| 1B Indices and logarithms, including change of base | IL1, IL2, IL3, IL4, IL6, IL7 |
