// NPF1 then NPF3 (pattern catalogue: number-and-factors.md): write a number as a product of
// primes, then use it with a second number given in index form for the HCF and the LCM.
// A Paper 2 style multi-part question.
import { defineTemplate } from "@/features/content/template";
import { factorise, hcfOf, indexLatex, lcmOf, numberSpec, primeSpec, primesOf, valueOf, type Factorisation } from "../../../lib/number";

type Params = { a: number; b: Factorisation };

const RANGES = { easy: [40, 150], medium: [150, 600], hard: [150, 600] } as const;

export default defineTemplate<Params>({
  id: "mb2-number-and-factors-factorise-then-hcf-lcm",
  subject: "maths-b",
  paper: 2,
  topic: "number-and-factors",
  specRefs: ["1B"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "NPF1 + NPF3: a number as a product of primes, then the HCF and LCM with a number given in index form",
  pick: (rng, difficulty) => {
    const [min, max] = RANGES[difficulty];
    const a = rng.int(min, max);
    const primes = rng.shuffle(difficulty === "easy" ? [2, 3, 5] : [2, 3, 5, 7]).slice(0, 3);
    const b: Factorisation = {};
    for (const p of primes) b[p] = rng.int(1, 3);
    return { a, b };
  },
  accept: ({ a, b }) => {
    const fa = factorise(a);
    const count = primesOf(fa).reduce((n, p) => n + fa[p], 0);
    const h = hcfOf(fa, b);
    const shared = primesOf(h);
    // a has 3+ prime factors, no prime above 11, shares two primes with b, and a shared power differs
    return (
      count >= 3 &&
      primesOf(fa).every((p) => p <= 11) &&
      shared.length >= 2 &&
      shared.some((p) => fa[p] !== b[p]) &&
      valueOf(b) !== a &&
      // neither number a factor of the other: the HCF isn't one of them
      valueOf(h) !== a &&
      valueOf(h) !== valueOf(b) &&
      valueOf(lcmOf(fa, b)) <= 100_000
    );
  },
  build: ({ a, b }) => {
    const fa = factorise(a);
    const h = hcfOf(fa, b);
    const l = lcmOf(fa, b);
    const hv = valueOf(h);
    const lv = valueOf(l);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Express ${a} as a product of its prime factors.`,
          boxes: [{ id: "answer", label: `\\(${a} =\\)`, answer: primeSpec(a) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${indexLatex(fa)}\\) in any order`],
          explanation: `Divide by primes until you reach 1: \\(${a} = ${indexLatex(fa)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `\\(B = ${indexLatex(b)}\\)\nWork out the HCF (highest common factor) of ${a} and \\(B\\).`,
          boxes: [
            {
              id: "answer",
              label: "HCF =",
              answer: numberSpec(hv),
              commonErrors: lv !== hv ? [{ match: numberSpec(lv), feedback: "That's the LCM. For the HCF take only the shared primes, each with its lower power." }] : []
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${indexLatex(h)}\\) or ${hv}`],
          explanation: `From (a), \\(${a} = ${indexLatex(fa)}\\). The primes in both are ${primesOf(h).join(" and ")}; take the lower power of each: \\(${indexLatex(h)} = ${hv}\\).`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Work out the LCM (lowest common multiple) of ${a} and \\(B\\).`,
          boxes: [
            {
              id: "answer",
              label: "LCM =",
              answer: numberSpec(lv),
              commonErrors: [{ match: numberSpec(hv), feedback: "That's the HCF. For the LCM take every prime, each with its higher power." }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${indexLatex(l)}\\) or ${lv}`],
          explanation: `Take every prime in either number with its higher power: \\(${indexLatex(l)} = ${lv}\\).`
        }
      ]
    };
  }
});
