# Sample questions: Number, primes and factors (S-4)

Generated 2026-12-07 from the draft templates in `content/maths-b/templates/p1/number-and-factors/` and `p2/number-and-factors/`, following the pattern catalogue `content/maths-b/analysis/patterns/number-and-factors.md`. Every question below is exactly what a student would see; each template makes many more like it from other seeds.

**For the owner to sign off:** wording, difficulty, marks and feedback style. Write your comments in the Feedback section at the end (or tell Claude), and they will drive changes to the templates before review and publishing.

How to read each sample:
- The quoted block is the question as shown to the student.
- **Answer boxes** are the inputs the student fills in, with the correct answer. Boxes labelled "Working" earn the method mark (M1) when the final answer is wrong, as in Pearson's mark schemes.
- **Common wrong answers** are mistakes from the examiner reports; a student who gives one sees that feedback.
- The mark scheme and explanation are shown to the student after marking.

| # | Paper | Pattern | Difficulty | Marks |
|---|---|---|---|---|
| 1 | 1 | NPF1 prime factors | easy | 2 |
| 2 | 1 | NPF1 prime factors | hard | 2 |
| 3 | 1 | NPF2 LCM of two numbers | easy | 2 |
| 4 | 1 | NPF2 HCF and LCM | medium | 3 |
| 5 | 1 | NPF3 HCF and LCM from prime products | medium | 2 |
| 6 | 1 | NPF3 HCF with unknown powers | hard | 2 |
| 7 | 1 | NPF6 the natural number in a list | easy | 1 |
| 8 | 1 | NPF6 the rational numbers in a list | hard | 1 |
| 9 | 1 | NPF8 order of operations | medium | 2 |
| 10 | 2 | NPF5 same remainder | medium | 3 |
| 11 | 2 | NPF1 + NPF3 multi-part | easy | 4 |

NPF4 (HCF/LCM with algebraic powers) and NPF7 (give an irrational number between two values) were added after this set, once M-6 made them markable (templates `algebraic-powers` and `irrational-between`).

---

## 1. Paper 1 · NPF1 · easy · 2 marks

<sub>Template `mb1-number-and-factors-prime-factors`, seed 2</sub>

> Write $50$ as a product of its prime factors.  

**Answer boxes** (2 marks, rule `all`):

- $50 =$ **2 × 5^2** (must be a product of primes)
  - Common wrong answer **5^2**: Those primes multiply to 25, not 50: a factor of 2 has gone missing. Multiply your answer out to check it.

**Mark scheme:**

- B2 for $2 \times 5^{2}$ in any order ($2 \times 5 \times 5$ is also fine)
- No marks for a product that includes a number that isn't prime, such as 4 or 9

**Explanation:** Keep dividing by the smallest prime that goes in exactly: $50 \div 2 = 25$, $25 \div 5 = 5$, $5 \div 5 = 1$. The primes you divided by are the prime factors: $50 = 2 \times 5 \times 5 = 2 \times 5^{2}$.

---

## 2. Paper 1 · NPF1 · hard · 2 marks

<sub>Template `mb1-number-and-factors-prime-factors`, seed 2</sub>

> Write $1512$ as a product of its prime factors.  

**Answer boxes** (2 marks, rule `all`):

- $1512 =$ **2^3 × 3^3 × 7** (must be a product of primes)
  - Common wrong answer **2^2 × 3^3 × 7**: Those primes multiply to 756, not 1512: a factor of 2 has gone missing. Multiply your answer out to check it.

**Mark scheme:**

- B2 for $2^{3} \times 3^{3} \times 7$ in any order ($2 \times 2 \times 2 \times 3 \times 3 \times 3 \times 7$ is also fine)
- No marks for a product that includes a number that isn't prime, such as 4 or 9

**Explanation:** Keep dividing by the smallest prime that goes in exactly: $1512 \div 2 = 756$, $756 \div 2 = 378$, $378 \div 2 = 189$, $189 \div 3 = 63$, $63 \div 3 = 21$, $21 \div 3 = 7$, $7 \div 7 = 1$. The primes you divided by are the prime factors: $1512 = 2 \times 2 \times 2 \times 3 \times 3 \times 3 \times 7 = 2^{3} \times 3^{3} \times 7$.

---

## 3. Paper 1 · NPF2 · easy · 2 marks

<sub>Template `mb1-number-and-factors-hcf-lcm`, seed 8</sub>

> Find the Lowest Common Multiple (LCM) of 24 and 42.  

**Answer boxes** (2 marks, rule `final`):

- Working: $24$ and $42$ as products of prime factors **(2^3 × 3, 2 × 3 × 7)**
- LCM = **168**
  - Common wrong answer **6**: That's the HCF. The LCM is a multiple of both numbers, so it can't be smaller than 42.
  - Common wrong answer **1008**: $24 \times 42$ is a common multiple, but not the lowest one: the primes they share have been counted twice.

**Mark scheme:**

- M1 for $24 = 2^{3} \times 3$ and $42 = 2 \times 3 \times 7$ (correct prime factorisations of both numbers)
- A1 for 168 cao (or $2^{3} \times 3 \times 7$)

**Explanation:** Write both numbers as products of primes: $24 = 2^{3} \times 3$ and $42 = 2 \times 3 \times 7$. The LCM uses every prime in either number, each with the higher of its two powers: $2^{3} \times 3 \times 7 = 168$.

---

## 4. Paper 1 · NPF2 · medium · 3 marks

<sub>Template `mb1-number-and-factors-hcf-lcm`, seed 3</sub>

> **(a)** Find the Highest Common Factor (HCF) of 40 and 50.  

**Answer boxes** (2 marks, rule `final`):

- Working: $40$ and $50$ as products of prime factors **(2^3 × 5, 2 × 5^2)**
- HCF = **10** (must be a single number)
  - Common wrong answer **200**: That's the LCM. The HCF is the biggest number that divides into both, so it can't be bigger than 40.

**Mark scheme:**

- M1 for $40 = 2^{3} \times 5$ and $50 = 2 \times 5^{2}$
- A1 for 10 cao (as a single number)

**Explanation:** Write both numbers as products of primes: $40 = 2^{3} \times 5$ and $50 = 2 \times 5^{2}$. The HCF uses only the primes in both numbers, each with the lower of its two powers: $2 \times 5 = 10$.

> **(b)** Find the Lowest Common Multiple (LCM) of 40 and 50.  

**Answer boxes** (1 mark, rule `all`):

- LCM = **200** (must be a single number)
  - Common wrong answer **10**: That's the HCF. The LCM is a multiple of both numbers, so it can't be smaller than 50.
  - Common wrong answer **2000**: $40 \times 50$ is a common multiple, but not the lowest one: the primes they share have been counted twice.

**Mark scheme:**

- B1 for 200 cao (as a single number)

**Explanation:** From (a), $40 = 2^{3} \times 5$ and $50 = 2 \times 5^{2}$. The LCM uses every prime in either number, each with the higher of its two powers: $2^{3} \times 5^{2} = 200$. A check: $\text{HCF} \times \text{LCM} = 10 \times 200 = 2000 = 40 \times 50$.

---

## 5. Paper 1 · NPF3 · medium · 2 marks

<sub>Template `mb1-number-and-factors-from-products`, seed 5</sub>

> $A = 3^{2} \times 7^{2} \times 11$  
> $B = 2 \times 3 \times 11$  
>
> **(a)** Work out the LCM (lowest common multiple) of $A$ and $B$.  

**Answer boxes** (1 mark, rule `all`):

- LCM = **9702**
  - Common wrong answer **33**: That's the HCF. For the LCM take every prime, each with its higher power.

**Mark scheme:**

- B1 for $2 \times 3^{2} \times 7^{2} \times 11$ or 9702

**Explanation:** The LCM uses every prime in either number, each with its higher power: $2 \times 3^{2} \times 7^{2} \times 11 = 9702$.

> **(b)** Work out the HCF (highest common factor) of $A$ and $B$.  

**Answer boxes** (1 mark, rule `all`):

- HCF = **33**
  - Common wrong answer **9702**: That's the LCM. For the HCF take the lower power of each shared prime.
  - Common wrong answer **3234**: Only primes that are in both numbers go in the HCF: leave out any prime that's in just one of them.

**Mark scheme:**

- B1 for $3 \times 11$ or 33

**Explanation:** The HCF uses only the primes in both numbers (3 and 11), each with its lower power: $3 \times 11 = 33$.

---

## 6. Paper 1 · NPF3 · hard · 2 marks

<sub>Template `mb1-number-and-factors-from-products`, seed 6</sub>

> $A = 2^{x} \times 5^{2} \times 7^{2}$  
> $B = 2^{3} \times 3 \times 5^{y}$  
> where $x$ and $y$ are whole numbers with $x > 3$ and $y > 2$.  
>
> Work out the HCF (highest common factor) of $A$ and $B$.  

**Answer boxes** (2 marks, rule `final`):

- Working: the primes that are factors of both $A$ and $B$ **{2, 5}**
- HCF = **200**
  - Common wrong answer **29400**: Only primes that are in both numbers go in the HCF: leave out any prime that's in just one of them.

**Mark scheme:**

- M1 for the common primes 2 and 5 (the other primes are in only one of the numbers)
- A1 for $2^{3} \times 5^{2}$ or 200

**Explanation:** The HCF uses only the primes in both numbers: 2 and 5. Take the lower power of each. Since $x > 3$, the lower power of 2 is 3; since $y > 2$, the lower power of 5 is 2. So the HCF is $2^{3} \times 5^{2} = 200$.

---

## 7. Paper 1 · NPF6 · easy · 1 mark

<sub>Template `mb1-number-and-factors-number-kinds`, seed 6</sub>

> Here is a list of numbers:  
> $-\frac{5}{4}$,   $\sqrt{4}$,   $1 + \sqrt{15}$,   $0.75$,   $-8$  
>
> From the list, write down the natural number.  

**Answer boxes** (1 mark, rule `all`):

- Natural number: **2**
  - Common wrong answer **-8**: Natural numbers are the counting numbers 1, 2, 3, …, so negative numbers aren't natural.

**Mark scheme:**

- B1 for $\sqrt{4}$ ($= 2$)

**Explanation:** Natural numbers are the counting numbers 1, 2, 3, …; negatives, fractions and decimals that aren't whole aren't natural. $\sqrt{4} = 2$, a whole number. So the answer is $\sqrt{4}$ ($= 2$).

---

## 8. Paper 1 · NPF6 · hard · 1 mark

<sub>Template `mb1-number-and-factors-number-kinds`, seed 7</sub>

> Here is a list of numbers:  
> $-12$,   $2\pi$,   $\sqrt{11}$,   $\frac{9}{8}$,   $3.14$,   $\sqrt{4}$  
>
> From the list, write down all the rational numbers.  

**Answer boxes** (1 mark, rule `all`):

- Numbers: **{-12, 9/8, 3.14, 2}**
  - Common wrong answer **{-12, 9/8, 2}**: $3.14$ belongs in the list too: 3.14 is a terminating decimal, $\frac{314}{100}$, so it is rational (it is close to $\pi$, but it isn't $\pi$).
  - Common wrong answer **{-12, 9/8, 3.14}**: $\sqrt{4}$ belongs in the list too: $\sqrt{4} = 2$, a whole number.

**Mark scheme:**

- B1 for $-12$, $\frac{9}{8}$, $3.14$, $\sqrt{4}$ ($= 2$) (all of them and no others, in any order)

**Explanation:** A rational number can be written as a fraction of two integers: that includes every integer, every terminating decimal and the root of a square number. 3.14 is a terminating decimal, $\frac{314}{100}$, so it is rational (it is close to $\pi$, but it isn't $\pi$). $\sqrt{4} = 2$, a whole number. So the answer is $-12$, $\frac{9}{8}$, $3.14$, $\sqrt{4}$ ($= 2$).

---

## 9. Paper 1 · NPF8 · medium · 2 marks

<sub>Template `mb1-number-and-factors-order-of-operations`, seed 8</sub>

> Work out $45 - 3 \times (5 - 8)^{2}$  

**Answer boxes** (2 marks, rule `final`):

- Working: $(5 - 8)^{2} =$ **9**
- Answer: **18** (must be a single number)
  - Common wrong answer **72**: A negative number squared is positive: $(-3)^{2} = 9$, not $-9$.

**Mark scheme:**

- M1 for $(5 - 8)^{2} = 9$
- A1 for 18 cao

**Explanation:** Brackets first: $5 - 8 = -3$. Then the power: $(-3)^{2} = 9$. Then multiply: $3 \times 9 = 27$. Finally $45 - 27 = 18$.

---

## 10. Paper 2 · NPF5 · medium · 3 marks

<sub>Template `mb2-number-and-factors-same-remainder`, seed 8</sub>

> A library has $N$ books.  
> When the books are put into piles of 32 or 88, there are always 5 books left over.  
> $N$ is the smallest number for which this is true, and $N$ is more than 5.  
>
> Find the value of $N$.  
> Show your working clearly.  

**Answer boxes** (3 marks, rule `final`):

- Working: 32, 88 as products of prime factors **(2^5, 2^3 × 11)**
- Working: the LCM of 32, 88 **352**
- $N =$ **357** (must be a single number)
  - Common wrong answer **352**: 352 is the LCM: every one of those piles would be full, with none left over. Add the 5 left over.
  - Common wrong answer **2821**: $32 \times 88 + 5$ works, but it isn't the smallest: use the LCM, not the product.
  - Common wrong answer **160**: Multiplying 32 by the remainder doesn't help: $N - 5$ must be a multiple of every group size.
  - Common wrong answer **440**: Multiplying 88 by the remainder doesn't help: $N - 5$ must be a multiple of every group size.

**Mark scheme:**

- M1 for $32 = 2^{5}$, $88 = 2^{3} \times 11$
- A1 for the LCM, $2^{5} \times 11 = 352$
- A1 for 357 cao

**Explanation:** $N - 5$ has no books left over for any of the group sizes, so it is a common multiple of 32, 88. $N$ is the smallest, so $N - 5$ is the lowest common multiple. $32 = 2^{5}$, $88 = 2^{3} \times 11$. The LCM takes the highest power of every prime: $2^{5} \times 11 = 352$. So $N = 352 + 5 = 357$.

---

## 11. Paper 2 · NPF1 + NPF3 · easy · 4 marks

<sub>Template `mb2-number-and-factors-factorise-then-hcf-lcm`, seed 3</sub>

> **(a)** Express 135 as a product of its prime factors.  

**Answer boxes** (2 marks, rule `all`):

- $135 =$ **3^3 × 5** (must be a product of primes)

**Mark scheme:**

- B2 for $3^{3} \times 5$ in any order

**Explanation:** Divide by primes until you reach 1: $135 = 3^{3} \times 5$.

> **(b)** $B = 2^{3} \times 3^{2} \times 5^{2}$  
> Work out the HCF (highest common factor) of 135 and $B$.  

**Answer boxes** (1 mark, rule `all`):

- HCF = **45**
  - Common wrong answer **5400**: That's the LCM. For the HCF take only the shared primes, each with its lower power.

**Mark scheme:**

- B1 for $3^{2} \times 5$ or 45

**Explanation:** From (a), $135 = 3^{3} \times 5$. The primes in both are 3 and 5; take the lower power of each: $3^{2} \times 5 = 45$.

> **(c)** Work out the LCM (lowest common multiple) of 135 and $B$.  

**Answer boxes** (1 mark, rule `all`):

- LCM = **5400**
  - Common wrong answer **45**: That's the HCF. For the LCM take every prime, each with its higher power.

**Mark scheme:**

- B1 for $2^{3} \times 3^{3} \times 5^{2}$ or 5400

**Explanation:** Take every prime in either number with its higher power: $2^{3} \times 3^{3} \times 5^{2} = 5400$.

---

## Feedback

_Owner's comments go here (date, question number, what to change)._

| Date | # | Comment | Change made |
|---|---|---|---|
| 2026-12-07 | all | Owner delegated the check to Claude ("you check and then go ahead"). | Claude reviewed 10 samples per difficulty per template against `docs/content-review.md`. Fixed: fractions not in lowest terms (#7–8 pattern), "+ 0" and answers of 0 in order of operations (#9 pattern), "1 books left over" (#10 pattern), HCF equal to the number itself (#11 pattern), wrong HCF in the hard unknown-powers version (#6 pattern). Details per template in `review-log.json`. |

**Sign-off:** signed off 2026-12-07 by Claude on the owner's instruction. All seven templates approved.
