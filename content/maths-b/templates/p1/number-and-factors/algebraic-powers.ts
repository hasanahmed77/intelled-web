// NPF4: HCF and LCM of numbers whose prime powers involve x, then the least multiplier
// for a square (pattern catalogue: number-and-factors.md). B1 each; (a) and (b) must stay
// as products of primes (Pearson: "do not isw", 2² not 4).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";

/** A power ax + b of x (a may be 0). */
type Power = { a: number; b: number };

type Params = {
  p: number;
  q: number;
  r: number;
  /** D = p^dp × q^(x + ds), E = p^ep × q^(x + es), F = p^fp × q^(2x + fu) × r^(x + fv) */
  dp: number;
  ds: number;
  ep: number;
  es: number;
  fp: number;
  fu: number;
  fv: number;
};

/** "x + 1", "2x", "x" for LaTeX; "(x+1)" style for the marking engine. */
function powerLatex({ a, b }: Power): string {
  const xPart = a === 0 ? "" : a === 1 ? "x" : `${a}x`;
  if (!xPart) return `${b}`;
  return b === 0 ? xPart : `${xPart} + ${b}`;
}

/** The same power for the marking engine, kept readable: it is also shown as the answer. */
function powerValue({ a, b }: Power): string {
  if (a === 0) return `${b}`;
  const xPart = a === 1 ? "x" : `${a}x`;
  return b === 0 ? (a === 1 ? "x" : `(${xPart})`) : `(${xPart}+${b})`;
}

type Factor = [prime: number, power: Power];

const latex = (factors: Factor[]) =>
  factors
    .map(([prime, power]) => {
      const text = powerLatex(power);
      return text === "1" ? `${prime}` : `${prime}^{${text}}`;
    })
    .join(" \\times ");

const spec = (factors: Factor[], form?: ExpressionSpec["form"]): ExpressionSpec => ({
  type: "expression",
  value: factors.map(([prime, power]) => (power.a === 0 && power.b === 1 ? `${prime}` : `${prime}^${powerValue(power)}`)).join(" × "),
  variables: ["x"],
  ...(form ? { form } : {})
});

const constant = (b: number): Power => ({ a: 0, b });
const lower = (x: Power, y: Power): Power => (x.a === y.a ? { a: x.a, b: Math.min(x.b, y.b) } : x.a < y.a ? x : y);
const higher = (x: Power, y: Power): Power => (x.a === y.a ? { a: x.a, b: Math.max(x.b, y.b) } : x.a > y.a ? x : y);

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-algebraic-powers",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF4: HCF and LCM in terms of x as products of primes; least multiplier to make a square",
  pick: (rng) => {
    const [p, q] = rng.shuffle([2, 3, 5]).slice(0, 2).sort((m, n) => m - n);
    return {
      p,
      q,
      r: rng.pick([7, 11]),
      dp: rng.int(1, 6),
      ds: rng.int(0, 3),
      ep: rng.int(1, 6),
      es: rng.int(0, 3),
      fp: rng.int(1, 5),
      fu: rng.int(0, 3),
      fv: rng.int(0, 3)
    };
  },
  accept: (v) => {
    // the lower/higher power matters for every prime, and 2x + fu ≥ x + es for every positive x
    const oddInF = [v.fp % 2, v.fu % 2, v.fv % 2].filter(Boolean).length;
    return v.dp !== v.ep && v.ds !== v.es && v.ep !== v.fp && v.fu >= v.es && oddInF >= 2 && oddInF < 3;
  },
  build: (v, difficulty) => {
    const x = (b: number): Power => ({ a: 1, b });
    const D: Factor[] = [[v.p, constant(v.dp)], [v.q, x(v.ds)]];
    const E: Factor[] = [[v.p, constant(v.ep)], [v.q, x(v.es)]];
    const F: Factor[] = [[v.p, constant(v.fp)], [v.q, { a: 2, b: v.fu }], [v.r, x(v.fv)]];

    const hcfDE: Factor[] = [[v.p, lower(D[0][1], E[0][1])], [v.q, lower(D[1][1], E[1][1])]];
    const lcmDE: Factor[] = [[v.p, higher(D[0][1], E[0][1])], [v.q, higher(D[1][1], E[1][1])]];
    const lcmEF: Factor[] = [[v.p, higher(E[0][1], F[0][1])], [v.q, higher(E[1][1], F[1][1])], [v.r, F[2][1]]];
    const hcfEF: Factor[] = [[v.p, lower(E[0][1], F[0][1])], [v.q, lower(E[1][1], F[1][1])]];

    // (c) x even: a power is odd when its constant is odd
    const odd = (power: Power) => power.b % 2 === 1;
    const fOdd = F.filter(([, power]) => odd(power)).map(([prime]) => prime);
    const k = fOdd.reduce((a, b) => a * b, 1);
    // if x were odd, x + fv flips
    const ifXOdd = F.filter(([, power]) => (power.a % 2 === 1 ? !odd(power) : odd(power)))
      .map(([prime]) => prime)
      .reduce((a, b) => a * b, 1);

    const parts: QuestionPart[] = [
      {
        id: "a",
        label: difficulty === "easy" ? "" : "(a)",
        stem: "Find the HCF (highest common factor) of \\(D\\) and \\(E\\).\nWrite your answer as a product of primes, in terms of \\(x\\).",
        boxes: [
          {
            id: "answer",
            label: "HCF =",
            answer: spec(hcfDE, "prime-factors"),
            commonErrors: [{ match: spec(lcmDE), feedback: "That's the LCM. For the HCF take each prime with its lower power." }]
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [
          lower(D[0][1], E[0][1]).b >= 2
            ? `B1 for \\(${latex(hcfDE)}\\) (it must stay a product of primes: \\(${v.p ** lower(D[0][1], E[0][1]).b}\\) in place of \\(${latex([hcfDE[0]])}\\) isn't accepted)`
            : `B1 for \\(${latex(hcfDE)}\\) (as a product of primes)`
        ],
        explanation: `Both numbers have the primes ${v.p} and ${v.q}. Take the lower power of each: ${v.p}: \\(${latex([D[0]])}\\) and \\(${latex([E[0]])}\\) give \\(${latex([hcfDE[0]])}\\); ${v.q}: \\(${latex([D[1]])}\\) and \\(${latex([E[1]])}\\) give \\(${latex([hcfDE[1]])}\\). So the HCF is \\(${latex(hcfDE)}\\).`
      }
    ];

    if (difficulty !== "easy") {
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Find the LCM (lowest common multiple) of \\(E\\) and \\(F\\).\nWrite your answer as a product of primes, in terms of \\(x\\).",
        boxes: [
          {
            id: "answer",
            label: "LCM =",
            answer: spec(lcmEF, "prime-factors"),
            commonErrors: [
              { match: spec(hcfEF), feedback: "That's the HCF. For the LCM take every prime in either number, each with its higher power." },
              { match: spec(lcmEF.slice(0, 2)), feedback: `The LCM needs every prime in either number: ${v.r} is in \\(F\\), so it goes in too.` }
            ]
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${latex(lcmEF)}\\) (as a product of primes; split powers such as ${v.fu > 0 ? `\\(${v.q}^{2x} \\times ${latex([[v.q, constant(v.fu)]])}\\)` : `\\(${v.r}^{x} \\times ${latex([[v.r, constant(v.fv)]])}\\)`} are fine)`],
        explanation: `Take every prime in either number with its higher power. ${v.p}: \\(${latex([E[0]])}\\) or \\(${latex([F[0]])}\\) gives \\(${latex([lcmEF[0]])}\\). ${v.q}: \\(${latex([E[1]])}\\) or \\(${latex([F[1]])}\\); since \\(x\\) is positive, \\(${powerLatex(F[1][1])} \\ge ${powerLatex(E[1][1])}\\), so \\(${latex([lcmEF[1]])}\\). ${v.r} is only in \\(F\\): \\(${latex([F[2]])}\\). So the LCM is \\(${latex(lcmEF)}\\).`
      });
    }

    if (difficulty === "hard") {
      const errors = [
        { value: ifXOdd, feedback: "Check the powers again with \\(x\\) even: \\(x\\) plus an even number is even, \\(x\\) plus an odd number is odd." },
        { value: v.p * v.q * v.r, feedback: "Only the primes with an odd power need another factor: a prime with an even power is already a square." },
        { value: 1, feedback: "Not every power is even: check each prime's power when \\(x\\) is even." }
      ].filter((e, i, all) => e.value !== k && all.findIndex((o) => o.value === e.value) === i);
      const parity = F.map(([prime, power]) => `\\(${latex([[prime, power]])}\\): the power ${powerLatex(power)} is ${odd(power) ? "odd" : "even"}`);
      parts.push({
        id: "c",
        label: "(c)",
        stem: "Given that \\(x\\) is even, find the smallest positive whole number \\(k\\) for which \\(kF\\) is a square number.",
        boxes: [
          {
            id: "answer",
            label: "\\(k =\\)",
            answer: { type: "number", value: k },
            commonErrors: errors.map((e) => ({ match: { type: "number" as const, value: e.value }, feedback: e.feedback }))
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${k} cao`],
        explanation: `A square number has an even power of every prime. With \\(x\\) even: ${parity.join("; ")}. Multiplying by each prime with an odd power makes every power even, so \\(k = ${fOdd.join(" \\times ")} = ${k}\\).`
      });
    }

    return {
      stem: `${difficulty === "easy" ? "The numbers \\(D\\) and \\(E\\) are" : "The numbers \\(D\\), \\(E\\) and \\(F\\) are"} written as products of primes:\n\\(D = ${latex(D)}\\)\n\\(E = ${latex(E)}\\)${difficulty === "easy" ? "" : `\n\\(F = ${latex(F)}\\)`}\nwhere \\(x\\) is a positive whole number.`,
      parts
    };
  }
});
