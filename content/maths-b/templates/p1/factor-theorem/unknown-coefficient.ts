// FT5 + FT3 (+ FT6 on Hard): a cubic with an unknown x coefficient a and a given factor; find a,
// factorise the cubic, and (Hard) solve the cubic in a bracket such as (2y + 1)
// (pattern catalogue: factor-theorem.md; Nov 2025 P1 Q27, Nov 2026 P1 Q23(a)).
// (a) M1 f(root) in terms of a (working box), A1 a. (b) M2 the quadratic factor, A1 the brackets.
// (c) M1 the values of the bracket (the roots of f), A1 the values of y.
// Easy: the factor is (x ± k). Medium and Hard: the factor is (2x ± b) or (3x ± b).
import { defineTemplate } from "@/features/content/template";
import type { QuestionPart } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import {
  factorisePart,
  linLatex,
  product,
  ratLatex,
  ratValue,
  rootItems,
  rootOf,
  rootsOf,
  valueAt,
  type Lin
} from "../../../lib/cubics";

type Params = { g: Lin; o: Lin[]; m: number; n: number };

const PEARSON = ["2,9,-11,-30", "1,0,-3,-2", "6,17,6,-8", "10,29,-5,-6", "2,-1,-5,-2", "1,-7,2,40"];

/** f with the x coefficient written as a. */
function withA(f: number[]): string {
  const [c3, c2, , c0] = f;
  const head = polyLatex([c3, c2, 0, 0]);
  return `${head} + ax ${c0 < 0 ? "-" : "+"} ${Math.abs(c0)}`;
}

export default defineTemplate<Params>({
  id: "mb1-factor-theorem-unknown-coefficient",
  subject: "maths-b",
  paper: 1,
  topic: "factor-theorem",
  specRefs: ["3D", "3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT5 + FT3 (+ FT6): find an unknown coefficient, factorise, then solve a cubic in a bracket",
  pick: (rng, difficulty) => {
    const lin = (a: number): Lin => [a, rng.int(-6, 6)];
    const g = lin(difficulty === "easy" ? 1 : rng.pick([2, 3]));
    return { g, o: [lin(1), lin(rng.pick([1, 1, 2, 3]))], m: rng.pick([2, 3, 4]), n: rng.pick([-3, -2, -1, 1, 2, 3]) };
  },
  accept: ({ g, o, m, n }, difficulty) => {
    const all = [g, ...o];
    if (all.some(([a, b]) => b === 0 || gcd(a, b) !== 1)) return false;
    if (rootsOf(all).length !== 3) return false;
    const f = product(all);
    if (!f.every((c) => c !== 0 && Math.abs(c) <= 60) || PEARSON.includes(f.join(","))) return false;
    if (difficulty !== "hard") return true;
    // y = (root − n)/m: keep the y values simple (denominator at most 6)
    return gcd(m, n) === 1 && rootsOf(all).every(([p, q]) => q * m / gcd(p - n * q, q * m) <= 6);
  },
  build: ({ g, o, m, n }, difficulty) => {
    const all = [g, ...o];
    const f = product(all);
    const r = rootOf(g);
    const known = valueAt([f[0], f[1], 0, f[3]], r);
    const fr = `${ratValue(known)} + (${ratValue(r)})*a`;
    const knownL = ratLatex(known);
    const rL = ratLatex(r);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Use the factor theorem to find the value of \\(a\\).`,
        boxes: [
          { id: "fr", label: `Working: \\(f\\left(${rL}\\right)\\) in terms of \\(a\\)`, answer: { type: "expression", value: fr, variables: ["a"] } },
          { id: "ans", label: "\\(a =\\)", answer: { type: "number", value: f[2] } }
        ],
        rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "fr", marks: 1 }] },
        markScheme: [`M1 for \\(f\\left(${rL}\\right) = ${knownL} ${r[0] < 0 ? "-" : "+"} ${ratLatex([Math.abs(r[0]), r[1]])}a\\)`, `A1 for \\(a = ${f[2]}\\)`],
        explanation:
          `\\(${linLatex(g)}\\) is a factor, so \\(f\\left(${rL}\\right) = 0\\).\n` +
          `\\(f\\left(${rL}\\right) = ${knownL} ${r[0] < 0 ? "-" : "+"} ${ratLatex([Math.abs(r[0]), r[1]])}a = 0\\), so \\(a = ${f[2]}\\).`
      },
      factorisePart("f", g, o, 3)
    ];
    parts[1] = { ...parts[1], stem: `Hence write \\(${polyLatex(f)}\\) as a product of three linear factors, showing your working.` };

    let stem = `\\(${linLatex(g)}\\) is a factor of \\(f(x) = ${withA(f)}\\), where \\(a\\) is a constant.`;
    if (difficulty === "hard") {
      const inner = polyLatex([m, n], "y");
      const roots = rootsOf(all);
      const ys = roots.map(([p, q]): [number, number] => {
        const num = p - n * q;
        const den = q * m;
        const k = gcd(num, den);
        return [num / k, den / k];
      });
      const coeff = (c: number, power: number, first: boolean) => {
        const sign = c < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
        const a = Math.abs(c);
        if (power === 0) return `${sign}${a}`;
        return `${sign}${a === 1 ? "" : a}(${inner})${power > 1 ? `^{${power}}` : ""}`;
      };
      const eq = f.map((c, i) => coeff(c, 3 - i, i === 0)).join("");
      parts.push({
        id: "c",
        label: "(c)",
        stem: `Hence find every value of \\(y\\) for which \\(${eq} = 0\\), showing your working.`,
        boxes: [
          { id: "inner", label: `Working: the possible values of \\(${inner}\\)`, answer: { type: "set", items: rootItems(roots) } },
          { id: "ans", label: "\\(y =\\)", answer: { type: "set", items: rootItems(ys) } }
        ],
        rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "inner", marks: 1 }] },
        markScheme: [`M1 for \\(${inner} = ${roots.map(ratLatex).join(", \\ ")}\\)`, `A1 for \\(y = ${ys.map(ratLatex).join(", \\ ")}\\)`],
        explanation:
          `This is \\(f(${inner}) = 0\\), so \\(${inner}\\) is one of the solutions of \\(f(x) = 0\\): \\(${roots.map(ratLatex).join(", \\ ")}\\).\n` +
          roots.map((rt, i) => `\\(${inner} = ${ratLatex(rt)}\\) gives \\(y = ${ratLatex(ys[i])}\\)`).join("\n")
      });
    }
    return { stem, parts };
  }
});
