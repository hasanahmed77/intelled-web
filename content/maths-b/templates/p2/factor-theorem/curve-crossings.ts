// FT1 + FT4 on Paper 2: a curve y = f(x) with a cubic f; show a factor, find where the curve crosses
// the x-axis, and where it crosses the y-axis (pattern catalogue: factor-theorem.md; May 2025 P2R
// Q11(a)(b), May 2025 P2 Q10(a)(b)).
// (a) M1 the value substituted, A1 f(value) = 0. (b) M2 the quadratic factor (working box), M1 A1
// all three x-coordinates. (c) B1 the y-intercept.
// Easy: three monic factors. Medium: one other factor is (2x ± b) or (3x ± b). Hard: the given factor
// is (2x ± b) or (3x ± b).
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import { product, rootsOf, showFactorPart, solvePart, type Lin } from "../../../lib/cubics";

type Params = { g: Lin; o: Lin[] };

const PEARSON = ["2,9,-11,-30", "1,0,-3,-2", "6,17,6,-8", "10,29,-5,-6", "2,-1,-5,-2"];

export default defineTemplate<Params>({
  id: "mb2-factor-theorem-curve-crossings",
  subject: "maths-b",
  paper: 2,
  topic: "factor-theorem",
  specRefs: ["3D", "3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT1 + FT4: show a factor, then find where a cubic curve crosses the axes",
  pick: (rng, difficulty) => {
    const lin = (a: number): Lin => [a, rng.int(-6, 6)];
    if (difficulty === "easy") return { g: lin(1), o: [lin(1), lin(1)] };
    if (difficulty === "medium") return { g: lin(1), o: [lin(rng.pick([2, 3])), lin(1)] };
    return { g: lin(rng.pick([2, 3])), o: [lin(rng.pick([1, 2])), lin(1)] };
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
    return {
      stem: `The curve C has equation \\(y = f(x)\\), where\n\\(f(x) = ${polyLatex(f)}\\)`,
      parts: [
        showFactorPart("f", f, g),
        solvePart("Hence find, with algebraic working, all the \\(x\\)-coordinates where C meets the \\(x\\)-axis.", g, o),
        {
          id: "c",
          label: "(c)",
          stem: "Write down the coordinates of the point where C crosses the \\(y\\)-axis.",
          boxes: [{ id: "ans", answer: { type: "tuple", items: [{ type: "number", value: 0 }, { type: "number", value: f[3] }] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\((0, ${f[3]})\\)`],
          explanation: `On the \\(y\\)-axis \\(x = 0\\), and \\(f(0) = ${f[3]}\\) (the constant term). So C crosses the \\(y\\)-axis at \\((0, ${f[3]})\\).`
        }
      ]
    };
  }
});
