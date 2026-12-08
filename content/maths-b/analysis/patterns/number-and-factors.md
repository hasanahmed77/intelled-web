# Pattern catalogue: Number, primes and factors (4MB1, spec 1A–1F)

Written 2026-12-07 from the Pearson papers, mark schemes and examiner reports in `sources/maths-b/` (Nov 2024 – Nov 2026). Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where Number, primes and factors appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| Nov 2024 | P1 | Q6 | 2 | NPF3 (hard: unknown powers with conditions) |
| May 2025 | P1 | Q10 (a)–(c) | 3 | NPF4 |
| May 2025 | P2R | Q5 (b), (c) | 4 of 12 | NPF3, NPF5 (inside a longer context question) |
| May 2026 | P1 | Q3 | 2 | NPF2 (LCM) |
| May 2026 | P1 | Q4 | 2 | NPF6 (a), NPF7 (b) |
| May 2026 | P1R | Q8 | 3 | NPF2 (HCF and LCM) |
| Nov 2026 | P1 | Q6 | 2 | NPF3 (LCM and HCF) |

Not found: Nov 2024 P2, May 2025 P1R, May 2025 P2, Nov 2025 P1, Nov 2025 P2, May 2026 P2, May 2026 P2R, Nov 2026 P2.

Primes, factors and multiples also turn up as set definitions in Sets questions (Nov 2024 P2, Nov 2025 P1); those are Sets patterns. Five-significant-figure calculator questions belong to accuracy and bounds (1I), not here. 1A (four operations, brackets) is never tested on its own; it is everywhere in the non-calculator paper.

**Mostly Paper 1.** An early 2–3 mark question in almost every Paper 1 sitting. Paper 2 only uses it as one or two parts of a longer context question.

## Patterns

### NPF1 · Write a number as a product of prime factors
- **Setup:** a whole number between about 30 and 2000 with 2–4 distinct prime factors.
- **Asked:** write it as a product of its prime factors (index form allowed).
- **Marks:** not asked on its own in these sittings. It is the M1 route in every NPF2 mark scheme ("both numbers as products of primes"). We use 2 marks, B2 cao: a correct product of primes in any order, powers or repeated factors.
- **Answer type:** `number` with `form: "prime-factors"` (new: the value must be written as a product of primes).
- **Common mistakes:** a non-prime factor left in (4, 9, 15); 1 written as a factor; a lost factor when dividing.
- **Difficulty:**
  - Easy: under 150, two distinct primes
  - Medium: 100–500, three distinct primes or a cube
  - Hard: 500–2000, high powers or a prime above 10

### NPF2 · HCF or LCM of two whole numbers
- **Setup:** two numbers, both two- or three-digit, sharing at least two prime factors.
- **Asked:** the HCF, the LCM, or both.
- **Marks:**
  - LCM alone (May 2026 P1): M1 both numbers as products of primes, or lists of multiples, or a Venn/table; A1 cao (the value or its prime product).
  - HCF then LCM (May 2026 P1R): (a) M1 A1 for the HCF, value only (a product like 2 × 3 isn't accepted); (b) B1 cao for the LCM, value only.
- **Answer type:** `number` (`form: "plain"` where Pearson wants the value). Method box: a `tuple` of the two factorisations with `form: "prime-factors"`.
- **Common mistakes:** giving the HCF when the LCM is asked (and the other way round); multiplying the two numbers together for the LCM; for the HCF, using the highest powers instead of the lowest.
- **Difficulty:**
  - Easy: one of them, numbers under 60
  - Medium: HCF and LCM, numbers under 150
  - Hard: three-digit numbers, or a three-number LCM

### NPF3 · HCF or LCM from numbers already given as prime products
- **Setup:** A and B written in index form (e.g. 2³ × 3 × 5² and 2² × 3² × 7).
- **Asked:** the HCF and/or the LCM. Hard: some powers are unknowns with conditions (x > 2, y > 4), so the answer only uses the known lower powers.
- **Marks:** Nov 2024 P1: M1 for two correct terms in a product, A1 (value or product form). Nov 2026 P1: 1 mark each (no mark scheme published yet). May 2025 P2R: B1.
- **Answer type:** `number`; value or prime product both fine. Method box (hard) for the M1: one correct term is enough to show it, so we mark M1 on a box asking for the power of one named prime.
- **Common mistakes** (examiner reports): giving the LCM for the HCF; including a prime that isn't in both numbers (2² × 3² × 5 when 5 is only in one); adding the primes instead of multiplying; wrong power of 2.
- **Difficulty:**
  - Easy: the HCF or the LCM of two small products, all powers known
  - Medium: both, with three primes each
  - Hard: unknown powers with conditions

### NPF4 · HCF and LCM with algebraic powers, then a square
- **Setup:** two numbers as prime products with letters in the powers (e.g. 2ˣ × 3² and 2³ × 3ˣ⁺¹), with a condition such as x > 3.
- **Asked:** (a) the HCF as a product of primes in terms of x; (b) the LCM likewise; (c) given x is even, the least whole number to multiply one of them by to get a square number.
- **Marks:** B1 each, cao; (a) and (b) must stay as prime products (do not isw: 2² kept, not 4).
- **Answer type:** `expression` in x with `form: "prime-factors"` (added in M-6): 2² × 3ˣ accepted, 4 × 3ˣ not; split powers (3²ˣ × 3) condoned as Pearson does. (c) is a `number`.
- **Common mistakes** (examiner report): answers not left as prime products; "simplifying" 2² × 2ˣ wrongly; (b) weaker than (a); in (c) answers of 1 or 2 from misreading "even".

### NPF5 · Smallest number with the same remainder for two divisors
- **Setup:** a context number N leaves remainder r when divided by a and when divided by b (a, b two- or three-digit, sharing factors).
- **Asked:** the least such N.
- **Marks:** 3 (May 2025 P2R): M1 for multiples lists or both prime factorisations, A1 for the LCM, A1 for LCM + r. (Alternative route: a·x + r = b·y + r.)
- **Answer type:** `number`, with a working box for the LCM (A1) and a method box for the factorisations (M1): `final` rule with method marks.
- **Common mistakes** (examiner report): finding the LCM and not adding r; multiplying a divisor by the remainder; giving a·b + r.
- **Difficulty:**
  - Medium: divisors under 60
  - Hard: three-digit divisors, or three divisors

### NPF6 · Pick numbers of a kind from a list
- **Setup:** a list of 5–7 numbers: negatives, fractions, decimals, roots of squares and non-squares, π.
- **Asked:** the natural number(s), the integers, the rational numbers or the irrational numbers in the list.
- **Marks:** B1 (May 2026 P1, one natural number).
- **Answer type:** `number` when there is one answer; `set` of `exact` items for several.
- **Common mistakes:** √16 not seen as natural/rational; 0 or a negative taken as natural; a terminating or recurring decimal called irrational; 22/7 taken as π.
- **Difficulty:**
  - Easy: one natural number
  - Medium: all the integers or all the irrationals
  - Hard: the rationals, with recurring decimals and roots of perfect squares

### NPF7 · Give an irrational number between two values
- **Setup:** two whole numbers (or decimals) a < b.
- **Asked:** write down an irrational number between them.
- **Marks:** B1 for any irrational in range (roots, multiples of π or e).
- **Answer type:** `irrational` (added in M-6): any exact irrational strictly between the two values; a rational answer gets "that number is rational" feedback.
- **Common mistakes:** a decimal like 2.5 or a fraction; a root of a perfect square; an irrational outside the range.

### NPF8 · Order of operations (1A, spec-based)
- **Setup:** an integer calculation mixing brackets, powers, negatives and the four operations, as in a non-calculator paper.
- **Asked:** work it out.
- **Marks:** we use B1 cao (not set alone by Pearson in these sittings).
- **Answer type:** `number`, `form: "plain"` (an unworked calculation isn't an answer).
- **Common mistakes:** working left to right (adding before multiplying); squaring a negative wrongly; dividing before brackets.
- **Difficulty:**
  - Easy: two operations and one bracket
  - Medium: a power and a negative
  - Hard: nested brackets and a division

## What this means for the build

1. **Prime-product form for numbers** (done in S-4): `number` specs take `form: "prime-factors"` (or `"plain"` for value-only answers). Needed for NPF1, NPF2's method mark and every "as a product of primes" answer.
2. **M-6** (done): a product-of-primes form for `expression` answers (NPF4) and an `irrational` answer type for "any irrational in a range" (NPF7).
3. **Paper 1 first.** Six of seven appearances are Paper 1, 2–3 marks each. Paper 2 gets NPF5 (and NPF3 as a part).
4. **Typical sizes:** 1–3 marks per question, at most three parts.

## Spec coverage

| Spec point | Patterns |
|---|---|
| 1A Four operations and brackets | NPF8 |
| 1B Primes, factors, multiples, HCF and LCM | NPF1, NPF2, NPF3, NPF4, NPF5 |
| 1F Natural numbers, integers, rational and irrational numbers | NPF6, NPF7 |
