// NPF3: HCF and LCM of numbers given as prime products (pattern catalogue: number-and-factors.md).
// Easy: one of them (B1). Medium: LCM then HCF (B1 each). Hard: unknown powers with
// conditions, HCF only (M1 for the common primes, A1).
import { defineTemplate } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { hcfOf, indexLatex, lcmOf, numberSpec, primesOf, valueOf, type Factorisation } from "../../../lib/number";

type Params = {
  a: Factorisation;
  b: Factorisation;
  ask: "hcf" | "lcm" | "both";
  /** Hard: one prime in each number has an unknown power, larger than the other number's power. */
  unknown?: { inA: number; inB: number };
};

const PRIMES = [2, 3, 5, 7, 11];

function unique(errors: Array<{ match: NumberSpec; feedback: string }>, answer: number) {
  return errors.filter((e, i) => e.match.value !== answer && errors.findIndex((o) => o.match.value === e.match.value) === i);
}

/** Lowest power of every prime in either number, a missing prime counted at its power in the other: the "kept a prime that isn't shared" HCF. */
function hcfKeepingAll(a: Factorisation, b: Factorisation): number {
  const all = [...new Set([...primesOf(a), ...primesOf(b)])];
  return all.reduce((acc, p) => acc * p ** Math.min(a[p] ?? b[p], b[p] ?? a[p]), 1);
}

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-from-products",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF3: HCF and LCM of two numbers written in index form (hard: unknown powers)",
  pick: (rng, difficulty) => {
    const pool = difficulty === "medium" ? PRIMES : PRIMES.slice(0, 4);
    const [p, q, r, s] = rng.shuffle(pool);
    const maxPower = difficulty === "medium" ? 5 : 3;
    // p and q in both, r only in a, s only in b
    const a: Factorisation = { [p]: rng.int(1, maxPower), [q]: rng.int(1, maxPower), [r]: rng.int(1, 2) };
    const b: Factorisation = { [p]: rng.int(1, maxPower), [q]: rng.int(1, maxPower), [s]: rng.int(1, 2) };
    if (difficulty !== "hard") return { a, b, ask: difficulty === "easy" ? rng.pick(["hcf", "lcm"] as const) : "both" };
    // the unknown power in a is on p, in b on q; the other number's power is the lower one
    // stored powers for x and y are above the conditions, so the HCF works out from the known ones
    a[p] = b[p] + 2;
    b[q] = a[q] + 2;
    return { a, b, ask: "hcf", unknown: { inA: p, inB: q } };
  },
  accept: ({ a, b, ask, unknown }, difficulty) => {
    const [p, q] = primesOf(a).filter((x) => b[x]);
    if (unknown) {
      // the known powers that end up in the HCF: at least 2 so the conditions matter
      const low = [b[unknown.inA], a[unknown.inB]];
      return low.every((k) => k >= 2 && k <= 3) && valueOf(hcfOf(a, b)) <= 2000;
    }
    // a shared prime with different powers, so lowest vs highest matters
    const differs = a[p] !== b[p] || a[q] !== b[q];
    const l = valueOf(lcmOf(a, b));
    const limit = difficulty === "easy" ? 5000 : 500_000;
    return differs && l <= limit;
  },
  build: ({ a, b, ask, unknown }) => {
    const h = hcfOf(a, b);
    const l = lcmOf(a, b);
    const hv = valueOf(h);
    const lv = valueOf(l);
    const shared = primesOf(h);

    if (unknown) {
      const { inA, inB } = unknown;
      const show = (f: Factorisation, letter: string, prime: number) =>
        primesOf(f)
          .map((x) => (x === prime ? `${x}^{${letter}}` : f[x] === 1 ? `${x}` : `${x}^{${f[x]}}`))
          .join(" \\times ");
      const lowA = b[inA];
      const lowB = a[inB];
      const keepAll = hcfKeepingAll(a, b);
      const errors = unique(
        [
          {
            match: numberSpec(keepAll),
            feedback: "Only primes that are in both numbers go in the HCF: leave out any prime that's in just one of them."
          }
        ],
        hv
      );
      return {
        stem: `\\(A = ${show(a, "x", inA)}\\)\n\\(B = ${show(b, "y", inB)}\\)\nwhere \\(x\\) and \\(y\\) are whole numbers with \\(x > ${lowA}\\) and \\(y > ${lowB}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the HCF (highest common factor) of \\(A\\) and \\(B\\).",
            boxes: [
              {
                id: "primes",
                label: "Working: the primes that are factors of both \\(A\\) and \\(B\\)",
                answer: { type: "set", items: shared.map((x) => numberSpec(x)) }
              },
              { id: "answer", label: "HCF =", answer: numberSpec(hv), commonErrors: errors }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "primes", marks: 1 }] },
            markScheme: [
              `M1 for the common primes ${shared.join(" and ")} (the other primes are in only one of the numbers)`,
              `A1 for \\(${indexLatex(h)}\\) or ${hv}`
            ],
            explanation: `The HCF uses only the primes in both numbers: ${shared.join(" and ")}. Take the lower power of each. Since \\(x > ${lowA}\\), the lower power of ${inA} is ${lowA}; since \\(y > ${lowB}\\), the lower power of ${inB} is ${lowB}. So the HCF is \\(${indexLatex(h)} = ${hv}\\).`
          }
        ]
      };
    }

    const stem = `\\(A = ${indexLatex(a)}\\)\n\\(B = ${indexLatex(b)}\\)`;
    const hcfExplain = `The HCF uses only the primes in both numbers (${shared.join(" and ")}), each with its lower power: \\(${indexLatex(h)} = ${hv}\\).`;
    const lcmExplain = `The LCM uses every prime in either number, each with its higher power: \\(${indexLatex(l)} = ${lv}\\).`;
    const hcfPart = (id: string, label: string) => ({
      id,
      label,
      stem: "Work out the HCF (highest common factor) of \\(A\\) and \\(B\\).",
      boxes: [
        {
          id: "answer",
          label: "HCF =",
          answer: numberSpec(hv),
          commonErrors: unique(
            [
              { match: numberSpec(lv), feedback: "That's the LCM. For the HCF take the lower power of each shared prime." },
              { match: numberSpec(hcfKeepingAll(a, b)), feedback: "Only primes that are in both numbers go in the HCF: leave out any prime that's in just one of them." }
            ],
            hv
          )
        }
      ],
      rule: { kind: "all" as const, marks: 1 },
      markScheme: [`B1 for \\(${indexLatex(h)}\\) or ${hv}`],
      explanation: hcfExplain
    });
    const lcmPart = (id: string, label: string) => ({
      id,
      label,
      stem: "Work out the LCM (lowest common multiple) of \\(A\\) and \\(B\\).",
      boxes: [
        {
          id: "answer",
          label: "LCM =",
          answer: numberSpec(lv),
          commonErrors: unique([{ match: numberSpec(hv), feedback: "That's the HCF. For the LCM take every prime, each with its higher power." }], lv)
        }
      ],
      rule: { kind: "all" as const, marks: 1 },
      markScheme: [`B1 for \\(${indexLatex(l)}\\) or ${lv}`],
      explanation: lcmExplain
    });

    if (ask === "hcf") return { stem, parts: [hcfPart("a", "")] };
    if (ask === "lcm") return { stem, parts: [lcmPart("a", "")] };
    return { stem, parts: [lcmPart("a", "(a)"), hcfPart("b", "(b)")] };
  }
});
