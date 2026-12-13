# Pattern catalogue: Addition formulae (4PM1, spec 10G)

Written 2026-12-13 from the Pearson papers, mark schemes and examiner reports in `sources/further-pure/` (Nov 2023 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Addition formulae appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2023 | P1 | Q10 | 17 | AF1 (double angles), AF2 (an identity in tan), AF3 (equation), AF4 (integral) |
| May 2024 | P1R | Q11 | 12 | AF1, AF2 |
| May 2024 | P2 | Q11 | 15 | AF2 (cos 3A), AF3 (exact π) |
| May 2024 | P2R | Q11 | 12 | AF1, stationary point of a trig curve |
| Nov 2024 | P1 | Q8 | 11 | AF1 (tan 2A), AF3 (in degrees; exact in radians) |
| Nov 2024 | P2 | Q9 | 14 | AF1, AF4 (exact integral), area |
| May 2025 | P1R | Q10 | 15 | AF1 (sin² and cos² in cos 2A), AF4 (area under sin) |
| May 2025 | P2 | Q11 | 15 | AF2, AF3 (2 dp), AF4 |
| Nov 2025 | P1 | Q11 | 10 | AF2 (tan² A in cos 2A), AF3 |
| May 2026 | P1R | Q9 (a) | 4 | AF1 (tan(A − B)) |
| May 2026 | P2 | Q8 | 16 | AF1, AF2 (cos 3A), AF3 |
| May 2026 | P2R | Q11 | 13 | AF2 (sin 3θ), AF3, AF4 |

Not found: Nov 2023 P2, May 2024 P1, Nov 2024 (Q8 only on P1), May 2025 P1/P2R, Nov 2025 P2, May 2026 P1, Nov 2026 P1. **The last question of a paper (10–17 marks) in most sittings:** show the formula, build an identity, solve an equation with it, integrate with it.

## Patterns

### AF1 · Derive the double-angle formulae from the formula sheet
- **Setup:** sin(A + B), cos(A + B), tan(A + B) are given on page 2.
- **Asked:** show sin 2A = 2 sin A cos A, cos 2A = 2cos² A − 1 (or 1 − 2sin² A), tan 2A, tan(A − B).
- **Marks:** B1–B3 (substituting B = A and using sin² + cos² = 1).
- **Answer type:** a pure "show that"; we don't mark it as text. Templates fold it into AF2/AF3's working box or skip it.
- **Common mistakes:** stating the result without the substitution.
- **Difficulty:** n/a (lead-in).

### AF2 · Prove an identity, or write an expression in a given form
- **Setup:** cos 3A, sin 3θ, (1 − cos 2A)/(1 + cos 2A), 2 tan θ/(1 + tan² θ).
- **Asked:** show it equals a given expression (4 cos³ A − 3 cos A, tan² A, sin 2θ); or find constants a, b, c.
- **Marks:** M1 expand with addition formulae, M1 double angles, M1 sin² + cos² = 1, A1.
- **Answer type:** "show that" parts aren't checkable; versions asking for constants or an equivalent expression use `number` boxes or `expression` in cos A (checked by sampling).
- **Common mistakes:** sign errors in cos(A + B).
- **Difficulty:** Easy 2 tan/(1 + tan²) → sin 2θ, Medium cos 3A, Hard a fraction of double angles.

### AF3 · Solve an equation using an identity
- **Setup:** an equation that the identity turns into a polynomial in one ratio (8 sin³ A = 6 sin A + 1 → sin 3A = −1/2), often with a shifted angle (x + π/6) or a multiple angle.
- **Asked:** all solutions in an interval (degrees to 1 dp, radians to 3 sf, or exact in π).
- **Marks:** M1 use the identity, M1 solve for the ratio, A1 principal value, M1 A1 all solutions in range.
- **Answer type:** `set` of angles (`number` with dp/sf, or `exact` multiples of π; both checked 2026-12-13).
- **Common mistakes:** missing solutions from the multiple-angle range (3A from 0 to 540°); radians/degrees mixed.
- **Difficulty:** Easy cos 2A = k, Medium a shifted angle, Hard a cubic in sin via sin 3θ.

### AF4 · Integrate using an identity
- **Setup:** ∫ cos² θ, ∫ sin³ x, ∫ (2 cos² θ − 1) between limits.
- **Asked:** the exact value (often in a form (aπ + b√c)/d).
- **Marks:** M1 rewrite with the identity, M1 integrate, M1 limits, A1.
- **Answer type:** `expression` with no variables (exact), or `number` boxes for a, b, c.
- **Common mistakes:** ∫ cos² = sin³/3; factor ½ lost.
- **Difficulty:** Easy cos², Medium with limits in π/6, Hard sin³ via sin 3x.

## What this means for the build

1. **Markable now:** `number` boxes, `expression` (trig, sampled), exact values via no-variable expressions.
2. "Show that" lead-ins are not marked as answers; the templates keep the identity as given text or a working box.
3. Needed: **M-10** (LaTeX trig functions in `expression` answers, e.g. \\cos^2 A).
4. **Typical marks:** 10–17, usually the last question.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 10G The addition formulae | AF1, AF2, AF3, AF4 |
