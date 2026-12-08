// FT1 + FT3: show that a linear expression is a factor, then factorise the cubic completely
// (pattern catalogue: factor-theorem.md; Nov 2024 P1 Q23, May 2025 P2 Q10(a)(b)).
// (a) M1 the value substituted, A1 f(value) = 0. (b) M2 the quadratic factor (working box), M1 A1
// the three brackets (a correct final answer gets all 4).
// Easy: three monic factors. Medium: the given factor is monic, one other is (2x ± b) or (3x ± b).
// Hard: the given factor is (2x ± b) or (3x ± b).
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import { factorisePart, product, rootsOf, showFactorPart, type Lin } from "../../../lib/cubics";

type Params = { g: Lin; o: Lin[] };

// cubics in Pearson's own questions
const PEARSON = ["2,9,-11,-30", "1,0,-3,-2", "6,17,6,-8", "10,29,-5,-6", "2,-1,-5,-2"];

export default defineTemplate<Params>({
  id: "mb1-factor-theorem-factorise-cubic",
  subject: "maths-b",
  paper: 1,
  topic: "factor-theorem",
  specRefs: ["3D", "3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT1 + FT3: show a factor with the factor theorem, then factorise the cubic completely",
  pick: (rng, difficulty) => {
    const lin = (a: number): Lin => [a, rng.int(-7, 7)];
    if (difficulty === "easy") return { g: lin(1), o: [lin(1), lin(1)] };
    if (difficulty === "medium") return { g: lin(1), o: [lin(rng.pick([2, 3])), lin(1)] };
    return { g: lin(rng.pick([2, 3])), o: [lin(1), lin(rng.pick([1, 1, 2]))] };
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
      stem: `\\(f(x) = ${polyLatex(f)}\\)`,
      parts: [showFactorPart("f", f, g), factorisePart("f", g, o, 4)]
    };
  }
});
