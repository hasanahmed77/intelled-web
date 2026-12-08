// NPF2: HCF and LCM of two whole numbers (pattern catalogue: number-and-factors.md).
// Easy asks for one of them (M1 A1); medium and hard ask for the HCF (M1 A1) then the LCM (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { factorise, gcd, indexLatex, lcm, numberSpec, primeSpec, primesOf, type Factorisation } from "../../../lib/number";

type Params = { a: number; b: number; ask: "hcf" | "lcm" | "both" };

const RANGES = { easy: [12, 60], medium: [12, 150], hard: [100, 400] } as const;

/** Each common prime once: the "forgot the powers" HCF. */
function commonPrimesOnce(fa: Factorisation, fb: Factorisation): number {
  return primesOf(fa)
    .filter((p) => fb[p])
    .reduce((acc, p) => acc * p, 1);
}

function unique(errors: Array<{ match: NumberSpec; feedback: string }>, answer: number) {
  return errors.filter((e, i) => e.match.value !== answer && errors.findIndex((o) => o.match.value === e.match.value) === i);
}

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-hcf-lcm",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF2: HCF and/or LCM of two whole numbers, M1 for both as products of primes",
  pick: (rng, difficulty) => {
    const max = RANGES[difficulty][1];
    const h = difficulty === "hard" ? rng.pick([12, 18, 20, 24, 28, 30, 36]) : rng.pick([4, 6, 6, 9, 10, 12, 14, 15, 18]);
    const a = h * rng.int(2, Math.floor(max / h));
    const b = h * rng.int(2, Math.floor(max / h));
    return { a: Math.min(a, b), b: Math.max(a, b), ask: difficulty === "easy" ? rng.pick(["hcf", "lcm"] as const) : "both" };
  },
  accept: ({ a, b }, difficulty) => {
    const [min, max] = RANGES[difficulty];
    const h = gcd(a, b);
    const fh = factorise(h);
    // a and b in range, neither a factor of the other, HCF with at least two prime factors (not prime)
    return (
      a >= min &&
      b <= max &&
      a !== b &&
      b % a !== 0 &&
      primesOf(fh).reduce((n, p) => n + fh[p], 0) >= 2 &&
      lcm(a, b) <= (difficulty === "hard" ? 5000 : 1000)
    );
  },
  build: ({ a, b, ask }) => {
    const fa = factorise(a);
    const fb = factorise(b);
    const h = gcd(a, b);
    const l = lcm(a, b);
    const fh = factorise(h);
    const fl: Factorisation = factorise(l);
    const working = { type: "tuple" as const, items: [primeSpec(a), primeSpec(b)] };
    const workingBox = { id: "working", label: `Working: \\(${a}\\) and \\(${b}\\) as products of prime factors`, answer: working };
    const factorText = `\\(${a} = ${indexLatex(fa)}\\) and \\(${b} = ${indexLatex(fb)}\\)`;
    const hcfText = `The HCF uses only the primes in both numbers, each with the lower of its two powers: \\(${indexLatex(fh)} = ${h}\\).`;
    const lcmText = `The LCM uses every prime in either number, each with the higher of its two powers: \\(${indexLatex(fl)} = ${l}\\).`;

    const hcfErrors = unique(
      [
        { match: numberSpec(l), feedback: `That's the LCM. The HCF is the biggest number that divides into both, so it can't be bigger than ${a}.` },
        {
          match: numberSpec(commonPrimesOnce(fa, fb)),
          feedback: "Right primes, but some are missing powers: use each common prime as many times as it goes into both numbers (the lower power)."
        }
      ],
      h
    );
    const lcmErrors = unique(
      [
        { match: numberSpec(h), feedback: `That's the HCF. The LCM is a multiple of both numbers, so it can't be smaller than ${b}.` },
        {
          match: numberSpec(a * b),
          feedback: `\\(${a} \\times ${b}\\) is a common multiple, but not the lowest one: the primes they share have been counted twice.`
        }
      ],
      l
    );

    if (ask !== "both") {
      const isHcf = ask === "hcf";
      const name = isHcf ? "Highest Common Factor (HCF)" : "Lowest Common Multiple (LCM)";
      const value = isHcf ? h : l;
      const part: QuestionPart = {
        id: "a",
        label: "",
        stem: `Find the ${name} of ${a} and ${b}.`,
        boxes: [
          workingBox,
          {
            id: "answer",
            label: isHcf ? "HCF =" : "LCM =",
            // Pearson accepts the LCM as a prime product but wants the HCF as a value
            answer: numberSpec(value, isHcf ? "plain" : undefined),
            commonErrors: isHcf ? hcfErrors : lcmErrors
          }
        ],
        rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "working", marks: 1 }] },
        markScheme: [
          `M1 for ${factorText} (correct prime factorisations of both numbers)`,
          isHcf ? `A1 for ${h} cao (as a single number)` : `A1 for ${l} cao (or \\(${indexLatex(fl)}\\))`
        ],
        explanation: `Write both numbers as products of primes: ${factorText}. ${isHcf ? hcfText : lcmText}`
      };
      return { stem: "", parts: [part] };
    }

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Find the Highest Common Factor (HCF) of ${a} and ${b}.`,
          boxes: [workingBox, { id: "answer", label: "HCF =", answer: numberSpec(h, "plain"), commonErrors: hcfErrors }],
          rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "working", marks: 1 }] },
          markScheme: [`M1 for ${factorText}`, `A1 for ${h} cao (as a single number)`],
          explanation: `Write both numbers as products of primes: ${factorText}. ${hcfText}`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the Lowest Common Multiple (LCM) of ${a} and ${b}.`,
          boxes: [{ id: "answer", label: "LCM =", answer: numberSpec(l, "plain"), commonErrors: lcmErrors }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${l} cao (as a single number)`],
          explanation: `From (a), ${factorText}. ${lcmText} A check: \\(\\text{HCF} \\times \\text{LCM} = ${h} \\times ${l} = ${a * b} = ${a} \\times ${b}\\).`
        }
      ]
    };
  }
});
