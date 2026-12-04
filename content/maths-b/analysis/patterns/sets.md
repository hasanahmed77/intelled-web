# Pattern catalogue: Sets (4MB1, spec 2A–2I)

Written 2026-12-05 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/` (Nov 2024 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Sets appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P2 | Q3 | 10 | S1 ×3, S4, S2 ×2, S7 (conditional) |
| May 2025 | P2 | Q6 (a)–(d) | 5 of 7 | S6 (diagram given, find x and counts) |
| May 2025 | P2R | Q6 | 7 | S5 (x in regions, equation), S6 |
| Nov 2025 | P1 | Q22 | 7 | S3 (3 sets, elements), S2 ×2, S7 |
| May 2026 | P1R | Q3 | 2 | S3 (2 sets, elements) |
| May 2026 | P2 | Q2 | 5 | S1, S2, S8 |
| Nov 2026 | P1 | Q22 | 5 | S5 (x in regions, total) |
| Nov 2026 | P2 | Q3 | 5 | S1, S2 ×2, S9 |

Not found: Nov 2024 P1, May 2025 P1/P1R, May 2026 P1, Nov 2025 P2, May 2026 P2R.

**Both papers test Sets.** Paper 1 uses it as one mid-to-late question (2–7 marks). Paper 2 uses it as an early multi-part question (5–10 marks) that often ends in probability.

## Patterns

### S1 · List the elements of a set expression
- **Setup:** a small universal set of integers (about 6–15 numbers). Two or three sets are defined by a property (primes, even/odd, squares, factors of n, multiples of n) or by listing.
- **Asked:** list the members of A ∩ B, A ∪ B, A′, A ∩ B′, (A ∪ B)′.
- **Marks:** B1 cao each. Brackets optional. No isw.
- **Answer type:** `set` of numbers.
- **Common mistakes** (examiner reports): one element missing because of number properties, not notation. 1 counted as prime, 2 missed as prime, factors missing 1 or n itself.
- **Difficulty:**
  - easy: a single ∩ or ∪ of listed sets
  - medium: one complement, or property-defined sets
  - hard: a complement of a union/intersection over three sets

### S2 · Count the elements, n( … )
- **Setup:** the same as S1, or a completed Venn diagram of counts.
- **Asked:** n(B), n(A′ ∩ B′), n([A ∪ B]′), n(C ∩ V ∩ S′).
- **Marks:** B1, or M1 (correct list or region) + A1 cao for 2 marks. From a diagram, B1 follows through their diagram.
- **Answer type:** `number`.
- **Common mistakes:** listing the elements instead of counting them. Adding the wrong regions for complements, especially with notation (word versions are answered better).
- **Difficulty:**
  - easy: n of a single set
  - medium: one complement
  - hard: three-set expressions, or a complement of a union

### S3 · Complete a Venn diagram with listed elements
- **Setup:** ℰ is a list of 10–12 integers. Two or three sets are given by listing or by property. The diagram may be the standard overlap, or circles in a row where two sets don't meet.
- **Asked:** place every element of ℰ in its region, including outside all sets.
- **Marks:** partial credit by number of correct regions:
  - 2 sets: B2 all 4 regions, B1 for 2–3
  - 3 sets: B3 all, B2 for 4–5 of 6, B1 for 3
- **Answer type:** NEW `venn` with element lists per region.
- **Common mistakes:** an element placed in a set it doesn't belong to (number properties again); elements left out of the outside region.

### S4 · Complete a Venn diagram of counts from a word problem
- **Setup:** a group of N people and three overlapping categories. Given: the number in all three, the "A and B" totals (which include the triple overlap), the "only" counts, the single-set totals, and the number in none.
- **Asked:** a count in every region.
- **Marks:** B3 all 8 regions; B2 for 5–7; B1 for 2–4. **A blank region isn't accepted as 0.** A number must be shown, not just a calculation.
- **Answer type:** NEW `venn` with counts per region.
- **Common mistakes:**
  - writing a set's total in its "only" region instead of subtracting the overlaps (e.g. 23 not 13)
  - leaving a region that should be 0 blank

### S5 · Venn diagram with an unknown, then solve
- **Setup:** like S4, but one region is x and others are expressions in x (e.g. 39 − x). An extra fact links the regions: the overall total, "twice as many in C as in B", or "37 more in C than in H".
- **Asked:**
  - (a) fill the diagram in terms of x
  - (b) form and solve an equation for x
- **Marks:**
  - (a) B3 / B2 / B1 by regions; equivalent expressions are allowed, and the value of x is allowed in place of x
  - (b) M1 for a correct equation (following through their diagram if no region is blank and x doesn't cancel), A1 for x
- **Answer types:** NEW `venn` with expressions in x; then `number`.
- **Common mistakes:** ignoring the linking fact; blanks in the diagram (they can't then score in (b)).

### S6 · Read a given Venn diagram (counts, possibly with x)
- **Setup:** a completed diagram is shown, possibly with nested sets (B inside A). One region is x, and a fact pins x down.
- **Asked:** x; counts described in words ("not in C") or notation (n(B ∪ C′)); members of all three.
- **Marks:** M1 A1 for x; B1 each (cao, or following through their x).
- **Answer type:** `number`. Needs a rendered Venn diagram with numbers (diagram generation).
- **Common mistakes:** students who don't see which regions add up; notation answered worse than words.

### S7 · Probability from a Venn diagram
- **Asked:** P(random member is in A ∪ C), or **conditional**: "given that the child likes V, find P(also likes C)".
- **Marks:**
  - simple: M1 (right numerator over N, or right total) + A1
  - conditional: B2, or B1 following through their diagram for a correct numerator or denominator
  - fraction, decimal or percentage accepted
- **Answer type:** `exact` (fraction), with decimals allowed since they're exact here.
- **Common mistakes:** using the whole group as the denominator in a conditional probability (11/70 instead of 11/35).

### S8 · Subset reasoning
- **Setup:** D ⊂ B and D ⊂ C.
- **Asked:** the largest possible n(D).
- **Marks:** M1 for realising D must sit inside B ∩ C (a list may miss one element), A1.
- **Answer type:** `number`.

### S9 · Set symbols
- **Setup:** ℰ may include irrationals (√2, π). The sets are multiples of n, or small listed sets.
- **Asked:** fill a gap with one of ∈, ∉, ⊂, ∅, ∩ to make a statement true (e.g. "M … L" where every multiple of 6 is a multiple of 3; "M ∩ N = …" where they share nothing).
- **Marks:** B1 each.
- **Answer type:** `text` limited to a symbol choice (the UI needs a symbol picker).

## What this means for the build

1. **A Venn answer type is needed** (new story M-4). Regions keyed by membership (e.g. `A`, `AB`, `ABC`, `none`); each holds an element list, a count, or an expression in x; blank is not 0. A **region-count mark rule** gives partial marks by number of correct regions, with per-question thresholds.
2. **Follow-through is needed for Sets** (M-3, now P0). Later parts are marked "ft their diagram" in nearly every Sets question.
3. **Rendered Venn diagrams** are needed for S6 (numbers shown in regions), and for showing the correct diagram after marking. The Venn part of C-4 moves earlier.
4. **A symbol picker** for S9 (∈ ∉ ⊂ ∅ ∩), marked with `text`.
5. **Pilot topic for Paper 2 can also be Sets**: it appears in 4 of the 5 recent Paper 2 sittings with a Sets question.
6. **Typical sizes:** Paper 1 Sets questions are 2–7 marks; Paper 2 are 5–10 marks with 3–6 parts.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 2A idea of a set | S1, S3 |
| 2B language and notation | S1, S2, S9 |
| 2C union and intersection | S1, S2, S6 |
| 2D n(A) | S2, S6, S8 |
| 2E complement | S1, S2, S6 |
| 2F subsets | S8, S9 |
| 2G universal set, empty set | S3, S9 |
| 2H Venn diagrams in problems | S3–S7 |
| 2I symbols for sets | S9 |

All nine spec points are covered by at least one pattern.
