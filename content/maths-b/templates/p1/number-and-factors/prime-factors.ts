// NPF1: write a number as a product of prime factors (pattern catalogue: number-and-factors.md).
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { expandedLatex, factorise, indexLatex, primeSpec, primesOf, valueOf, type Factorisation } from "../../../lib/number";

type Params = { n: number };

const SMALL = [2, 3, 5, 7];

function pickFactors(rng: Rng, difficulty: Difficulty): Factorisation {
  if (difficulty === "easy") {
    const [p, q] = rng.shuffle(SMALL).slice(0, 2);
    return { [p]: rng.int(1, p === 2 ? 5 : 3), [q]: rng.int(1, 2) };
  }
  if (difficulty === "medium") {
    const [p, q, r] = rng.shuffle(SMALL).slice(0, 3);
    return rng.int(0, 2) > 0 ? { [p]: rng.int(1, 3), [q]: rng.int(1, 2), [r]: 1 } : { [p]: 3, [q]: rng.int(1, 2) };
  }
  const big = rng.pick([11, 13, 17, 19]);
  const [p, q] = rng.shuffle([2, 3, 5]).slice(0, 2);
  return rng.bool() ? { [p]: rng.int(2, 5), [q]: rng.int(1, 3), [big]: 1 } : { 2: rng.int(3, 6), 3: rng.int(2, 4), [rng.pick([5, 7])]: 1 };
}

const RANGES = { easy: [12, 150], medium: [100, 500], hard: [500, 2000] } as const;

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-prime-factors",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF1: write a number as a product of prime factors",
  pick: (rng, difficulty) => ({ n: valueOf(pickFactors(rng, difficulty)) }),
  accept: ({ n }, difficulty) => {
    const [min, max] = RANGES[difficulty];
    const f = factorise(n);
    const count = primesOf(f).reduce((sum, p) => sum + f[p], 0);
    // at least three prime factors, so there is something to do
    return n >= min && n <= max && count >= 3;
  },
  build: ({ n }) => {
    const f = factorise(n);
    const primes = primesOf(f);
    const smallest = primes[0];
    // the divisions: n ÷ p, ... down to 1
    const steps: string[] = [];
    let rest = n;
    for (const p of primes) {
      for (let k = 0; k < f[p]; k += 1) {
        steps.push(`\\(${rest} \\div ${p} = ${rest / p}\\)`);
        rest /= p;
      }
    }
    const lost = n / smallest;
    const commonErrors =
      lost >= 2
        ? [{ match: primeSpec(lost), feedback: `Those primes multiply to ${lost}, not ${n}: a factor of ${smallest} has gone missing. Multiply your answer out to check it.` }]
        : [];
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write \\(${n}\\) as a product of its prime factors.`,
          boxes: [{ id: "n", label: `\\(${n} =\\)`, answer: primeSpec(n), commonErrors }],
          rule: { kind: "all", marks: 2 },
          markScheme: [
            `B2 for \\(${indexLatex(f)}\\) in any order (\\(${expandedLatex(f)}\\) is also fine)`,
            "No marks for a product that includes a number that isn't prime, such as 4 or 9"
          ],
          explanation: `Keep dividing by the smallest prime that goes in exactly: ${steps.join(", ")}. The primes you divided by are the prime factors: \\(${n} = ${expandedLatex(f)} = ${indexLatex(f)}\\).`
        }
      ]
    };
  }
});
