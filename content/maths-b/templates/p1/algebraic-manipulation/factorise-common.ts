// AM3: factorise fully by taking out the highest common factor (pattern catalogue: algebraic-manipulation.md).
// Pearson: B2 cao, B1 for a correct partial factorisation or for the HCF outside a bracket
// (Nov 2024 P1 Q1, May 2025 P1 Q16(a), May 2025 P1R Q1, Nov 2025 P1 Q17(b), May 2026 P1 Q2, Nov 2026 P1 Q7).
// Our B1 is a box for the HCF; the answer box needs the full factorisation.
// Easy: two terms, HCF a number and one letter. Medium: powers of one letter (2de^5 - 9de^2).
// Hard: two letters with powers in both terms, or three terms.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { gcd, monoLatex } from "../../../lib/algebra";

type Params = { pair: number; h: number; p: number; q: number; i: number; j: number; k: number; l: number; sign: number; three: number };

const PAIRS: [string, string][] = [["a", "b"], ["x", "y"], ["p", "q"], ["d", "w"], ["m", "n"], ["s", "t"]];

type Term = { k: number; u: number; v: number }; // k u^u v^v

const latexT = (t: Term, U: string, V: string) => monoLatex(t.k, [[U, t.u], [V, t.v]]);
/** LaTeX to the plain text the marking engine reads: 3n^{5}(3n - 5) -> 3n^5(3n - 5). */
const plain = (latex: string) => latex.replace(/\{(-?\d+)\}/g, "$1");

function sumLatex(terms: Term[], U: string, V: string): string {
  return terms
    .map((t, i) => {
      const s = latexT({ ...t, k: Math.abs(t.k) }, U, V);
      return i === 0 ? (t.k < 0 ? `-${s}` : s) : t.k < 0 ? ` - ${s}` : ` + ${s}`;
    })
    .join("");
}

export default defineTemplate<Params>({
  id: "mb1-algebraic-manipulation-factorise-common",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-manipulation",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AM3: factorise fully by taking out the highest common factor",
  pick: (rng) => ({
    pair: rng.int(0, PAIRS.length - 1),
    h: rng.int(2, 7), // number in the HCF
    p: rng.int(1, 9), // numbers left in the bracket
    q: rng.int(1, 9),
    i: rng.int(1, 5),
    j: rng.int(1, 5),
    k: rng.int(1, 4),
    l: rng.int(1, 4),
    sign: rng.int(0, 1),
    three: rng.int(1, 9)
  }),
  accept: ({ p, q, i, j, k, l, three }, difficulty) => {
    if (gcd(p, q) !== 1 || p === q) return false;
    if (difficulty === "medium") return i !== j;
    if (difficulty === "hard") return i !== j && k !== l && gcd(gcd(p, q), three) === 1;
    return true;
  },
  build: ({ pair, h, p, q, i, j, k, l, sign, three }, difficulty) => {
    const [U, V] = PAIRS[pair];
    const s = sign ? -1 : 1;
    let hcf: Term;
    let inside: Term[];
    if (difficulty === "easy") {
      // h b (p a ± q): e.g. 7b(4a + 3) = 28ab + 21b
      hcf = { k: h, u: 0, v: 1 };
      inside = [{ k: p, u: 1, v: 0 }, { k: s * q, u: 0, v: 0 }];
    } else if (difficulty === "medium") {
      // h u v^min (p v^(diff) ± q): e.g. de^2(2e^3 - 9)
      const lo = Math.min(i, j) + 1;
      const hi = Math.max(i, j) + 1;
      hcf = { k: h === 2 ? 1 : h, u: 1, v: lo };
      inside = [{ k: p, u: 0, v: hi - lo }, { k: s * q, u: 0, v: 0 }];
    } else {
      // h u^a v^b (p u^.. ± q v^..), e.g. 5p^2q^3(2q - 3p); with `three` odd, a third term
      const a = Math.min(i, j);
      const b = Math.min(k, l);
      hcf = { k: h, u: a, v: b };
      inside = [{ k: p, u: 0, v: 1 }, { k: s * q, u: 1, v: 0 }];
      if (three % 2 === 1) inside.push({ k: three, u: 1, v: 1 });
    }
    const terms = inside.map((t) => ({ k: hcf.k * t.k, u: hcf.u + t.u, v: hcf.v + t.v }));
    const vars = [U, V];
    const answer = plain(`${latexT(hcf, U, V)}(${sumLatex(inside, U, V)})`);
    const ansLatex = `${latexT(hcf, U, V)}(${sumLatex(inside, U, V)})`;
    const n = terms.map((t) => Math.abs(t.k));
    const nums = `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
    const expr: ExpressionSpec = { type: "expression", value: answer, variables: vars, form: "factorised" };
    // a factor with too high a power outside, e.g. de^5(2 - 9e^-3): not equal, so it's a real mistake
    const wrongPower = plain(`${latexT({ ...hcf, v: hcf.v + 1 }, U, V)}(${sumLatex(inside, U, V)})`);
    return {
      stem: `Factorise fully \\(${sumLatex(terms, U, V)}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "hcf", label: "The highest common factor of the terms", answer: { type: "expression", value: plain(latexT(hcf, U, V)), variables: vars } },
            {
              id: "ans",
              label: "Fully factorised",
              answer: expr,
              commonErrors: [
                {
                  match: { type: "expression" as const, value: wrongPower, variables: vars },
                  feedback: `Take out the lowest power of each letter that is in every term, not the highest.`
                }
              ]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "hcf", marks: 1 }] },
          markScheme: [`B1 for the highest common factor, \\(${latexT(hcf, U, V)}\\)`, `B2 for \\(${ansLatex}\\) cao`],
          explanation:
            `The highest common factor is \\(${latexT(hcf, U, V)}\\): ${hcf.k === 1 ? `${nums} have no common factor except 1` : `${hcf.k} is the largest number that divides ${nums}`}, and the lowest power of each letter that is in every term goes outside too.\n` +
            `Divide each term by it: \\(${ansLatex}\\). Check by expanding.`
        }
      ]
    };
  }
});
