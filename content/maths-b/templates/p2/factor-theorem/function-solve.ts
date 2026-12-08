// FT5 + FT4 on Paper 2: h(x) is a cubic with an unknown x² coefficient a and a given factor; find a,
// then solve h(x) = 0 (pattern catalogue: factor-theorem.md; May 2026 P2 Q11(e), Nov 2026 P1 Q23).
// (a) M1 h(root) in terms of a (working box), A1 a. (b) M2 the quadratic factor (working box), M1 A1
// all three solutions.
// Easy: the factor is (x ± k), the other factors monic. Medium: one other factor is (2x ± b) or
// (3x ± b). Hard: the given factor is (2x ± b) or (3x ± b).
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import { linLatex, product, ratLatex, ratValue, rootOf, rootsOf, solvePart, valueAt, type Lin } from "../../../lib/cubics";

type Params = { g: Lin; o: Lin[] };

const PEARSON = ["2,9,-11,-30", "1,0,-3,-2", "6,17,6,-8", "10,29,-5,-6", "2,-1,-5,-2", "1,-7,2,40"];

/** h with the x² coefficient written as a. */
function withA(f: number[]): string {
  const [c3, , c1, c0] = f;
  return `${polyLatex([c3, 0, 0, 0])} + ax^{2}${polyLatex([c1, c0]).replace(/^-/, " - ").replace(/^(?! - )/, " + ")}`;
}

export default defineTemplate<Params>({
  id: "mb2-factor-theorem-function-solve",
  subject: "maths-b",
  paper: 2,
  topic: "factor-theorem",
  specRefs: ["3D", "3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT5 + FT4: find an unknown coefficient with the factor theorem, then solve the cubic",
  pick: (rng, difficulty) => {
    const lin = (a: number): Lin => [a, rng.int(-6, 6)];
    // skip one draw so the cubics differ from curve-crossings for the same seed
    rng.int(0, 9);
    if (difficulty === "easy") {
      const o: Lin[] = [lin(1), lin(1)];
      return { g: lin(1), o };
    }
    if (difficulty === "medium") {
      const o: Lin[] = [lin(1), lin(rng.pick([2, 3]))];
      return { g: lin(1), o };
    }
    const o: Lin[] = [lin(1), lin(rng.pick([1, 2]))];
    return { g: lin(rng.pick([2, 3])), o };
  },
  accept: ({ g, o }) => {
    const all = [g, ...o];
    if (all.some(([a, b]) => b === 0 || gcd(a, b) !== 1)) return false;
    if (rootsOf(all).length !== 3) return false;
    const f = product(all);
    return f.every((c) => c !== 0 && Math.abs(c) <= 80) && !PEARSON.includes(f.join(","));
  },
  build: ({ g, o }) => {
    const f = product([g, ...o]);
    const r = rootOf(g);
    const known = valueAt([f[0], 0, f[2], f[3]], r);
    const r2: [number, number] = [r[0] * r[0], r[1] * r[1]];
    const rL = ratLatex(r);
    const hr = `${ratValue(known)} + (${ratValue(r2)})*a`;
    const hrL = `${ratLatex(known)} + ${r2[0] === 1 && r2[1] === 1 ? "" : ratLatex(r2)}a`;
    return {
      stem: `\\(h(x) = ${withA(f)}\\), where \\(a\\) is a constant.\n\\(${linLatex(g)}\\) is a factor of \\(h(x)\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Use the factor theorem to find the value of \\(a\\).",
          boxes: [
            { id: "hr", label: `Working: \\(h\\left(${rL}\\right)\\) in terms of \\(a\\)`, answer: { type: "expression", value: hr, variables: ["a"] } },
            { id: "ans", label: "\\(a =\\)", answer: { type: "number", value: f[1] } }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "hr", marks: 1 }] },
          markScheme: [`M1 for \\(h\\left(${rL}\\right) = ${hrL}\\)`, `A1 for \\(a = ${f[1]}\\)`],
          explanation:
            `\\(${linLatex(g)}\\) is a factor, so \\(h\\left(${rL}\\right) = 0\\).\n` +
            `\\(h\\left(${rL}\\right) = ${hrL} = 0\\), so \\(a = ${f[1]}\\).\n` +
            `So \\(h(x) = ${polyLatex(f)}\\).`
        },
        solvePart("Hence find all three solutions of \\(h(x) = 0\\), showing your algebra.", g, o)
      ]
    };
  }
});
