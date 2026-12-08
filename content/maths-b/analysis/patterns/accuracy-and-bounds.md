# Pattern catalogue: Accuracy and bounds (4MB1, spec 1I–1J)

Written 2026-12-08 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/` (Nov 2024 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Accuracy and bounds appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P1 | Q21 | 4 | AB4 (upper bound of a quantity from a formula with a difference of squares; three measurements, one "to the nearest 5") |
| May 2025 | P1 | Q20 | 4 | AB4 (lower bound of a cylinder's height from mass, radius and density) |
| May 2025 | P1R | Q21 | 5 | AB4 (upper bound of a pyramid's height from two lengths, mass and density; one length "to 1 s.f.") |
| Nov 2025 | P2 | Q6 (b) | 4 | AB3 (lower bound of an average speed from a distance and a time) |
| May 2026 | P1 | Q16 | 4 | AB4 (upper bound of an angle from a rhombus's area and side; area "to 1 s.f.") |
| May 2026 | P2R | Q1 (e) | 4 | AB4 (upper bound of a height from a difference of volumes and a squared side) |
| Nov 2026 | P2 | Q10 (d) | 5 | AB4 (upper bound of the difference between two average speeds) |

Not found: May 2025 P2, May 2025 P2R, Nov 2025 P1, May 2026 P1R, May 2026 P2, Nov 2026 P1 have no bounds question. Nov 2026 has no mark schemes yet.

**1I in context:** no sitting asks for rounding on its own. Every paper uses it inside other questions ("give your answer correct to 3 significant figures / 1 decimal place"), which the marking engine already checks (`sf` / `dp` accuracy). AB1 below is written from the specification so the point is practised on its own.

**Elsewhere, not 1J:** class boundaries in grouped-frequency estimates of the mean (statistics); "bounded region" in inequalities and loci.

## Patterns

### AB1 · Round to decimal places or significant figures (1I)
- **Setup:** a number (large, small, or with zeros in awkward places), or a calculation to do first on Paper 2.
- **Asked:** the number to a given number of decimal places or significant figures; sometimes both of two roundings.
- **Marks:** B1 each (from the specification; the papers only use it inside other questions).
- **Answer type:** `text` with the exact rounded form, because the trailing zeros matter (0.0470 to 3 s.f., 5.90 to 2 d.p.); the `number` type would accept 0.047.
- **Common mistakes** (from examiner comments on accuracy across papers): counting leading zeros as significant; dropping a needed trailing zero; rounding a large number to s.f. by cutting digits instead of keeping place value (3 460 000, not 346); rounding twice.
- **Difficulty:**
  - Easy: decimal places, or s.f. of an ordinary number
  - Medium: s.f. of a small decimal (leading zeros) or a large number (place-holding zeros)
  - Hard: a rounding that creates a trailing zero (9.996 to 2 d.p. = 10.00), or a calculation first

### AB2 · Bounds of one rounded measurement
- **Setup:** a value given to the nearest unit, 10, 5, 0.5, to n d.p. or to n s.f.
- **Asked:** the lower and upper bound; or the error interval as an inequality.
- **Marks:** B1 per bound in Pearson's bounds questions ("B1 for one correct LB or UB seen or used"); on its own B1 B1 or B2 for the error interval.
- **Answer type:** two `number` boxes; `inequality` for the error interval \(a \le x < b\).
- **Common mistakes** (Nov 2024 P1 report): a value "to the nearest 5" given bounds of ±5 (10 and 20) instead of ±2.5; "to 1 s.f." on a value like 50 or 9 taken as ±0.5 instead of ±5 or ±0.5 depending on place value; "to 4 s.f." on 9.512 taken as ±0.005.
- **Difficulty:**
  - Easy: nearest whole number, 10 or 1 d.p.
  - Medium: nearest 5 or 0.5, n s.f. of a decimal
  - Hard: 1 or 2 s.f. of a large number; the error interval as an inequality

### AB3 · Bounds of a calculation with two measurements
- **Setup:** two rounded measurements combined by ×, ÷, + or − (speed from distance and time, an area, a perimeter, a density).
- **Asked:** the upper or lower bound of the result, usually to 3 s.f.
- **Marks:** 3–4 (Nov 2025 P2 Q6(b)): B1 one correct bound, M1 the right pairing (e.g. lower bound of speed = lower distance ÷ upper time), A1 awrt.
- **Answer type:** `number` to 3 s.f. (or exact); working boxes for the two bounds used.
- **Common mistakes:** using upper ÷ upper for an upper bound of a quotient; using the given values; for a difference, upper − upper.
- **Difficulty:**
  - Easy: product or sum (upper with upper)
  - Medium: quotient (upper ÷ lower)
  - Hard: difference, or a quotient where one measure is "to the nearest 5"/s.f.

### AB4 · Bounds through a formula with three or more measurements
- **Setup:** a formula (given, or a standard one such as density = mass ÷ volume, the area of a parallelogram, \(v^2 = u^2 + 2as\)), with three measurements each to its own accuracy; the unknown sits inside (a height, an acceleration, an angle).
- **Asked:** the upper or lower bound of the unknown, to 3 s.f. or 1 d.p.
- **Marks:** 4–5. B1 one correct bound; M1 a correct expression for the unknown (rearranged formula); M1 (dep) bounds in the right places (at least two); A1 awrt. Pearson accepts values in the bounds' half-open interval (e.g. 8.7499… for 8.75). π as 3.142 when the question says so.
- **Answer type:** `number` to 3 s.f. or 1 d.p.; working boxes: the bounds of the measurements that matter, then the answer.
- **Common mistakes** (Nov 2024 P1, May 2025 P1 reports): substituting the given values (no marks); one bound wrong (usually the "nearest 5" or the radius); upper bounds everywhere; the wrong volume formula; the rearrangement wrong (density first helped).
- **Difficulty:**
  - Easy: three measurements all multiplied or divided straight into the answer (e.g. a cuboid's volume from three edges; a density from mass and two lengths)
  - Medium: the unknown found by rearranging (height of a cuboid or cylinder from mass and density)
  - Hard: a difference in the formula (\(\frac{v^2 - u^2}{2s}\), \(\frac{V - U}{a^2}\), a difference of two speeds), or an inverse function (an angle from \(\sin C\))

## What this means for the build

1. **No new marking support.** Bounds are `number` boxes (exact) and final answers use `sf`/`dp` accuracy. The error interval uses the existing `inequality` type. AB1 uses `text` so the rounded form (trailing zeros) is checked.
2. **Pearson's "awrt"** with bounds in a half-open interval: the final answer is checked to 3 s.f., so 8.7499… gives the same answer as 8.75.
3. **No diagrams needed**: shapes are described in words (a cuboid, a cylinder, a rectangle).
4. **Typical marks:** Paper 1: AB1 1–2, AB2 2, AB3 3, AB4 4–5. Paper 2: AB3 3–4 and AB4 4–5 inside context questions.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1I Decimal places and significant figures | AB1 (from the specification; used inside answers on every paper) |
| 1J Upper and lower bounds | AB2, AB3, AB4 |
