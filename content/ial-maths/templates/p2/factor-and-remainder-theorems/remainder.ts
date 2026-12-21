// FR1: the remainder theorem (pattern catalogue: factor-and-remainder-theorems.md).
// Spec: 2B The factor and remainder theorems.
import { defineTemplate } from "@/features/content/template";
import { Q, add, exactQ, fracLatex, mul, polyLatex, type Pattern } from "../../../lib/common";

/** easy: ÷ (x − a). medium: ÷ (x + a). hard: ÷ (px + q), a fraction to substitute. */
type Params = { f: number[]; p: number; q: number };

const at = (f: number[], x: [number, number]) => f.reduce<[number, number]>((acc, c) => add(mul(acc, x), Q(c)), Q(0));

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const lead = difficulty === "hard" ? rng.pick([2, 3, 4]) : rng.pick([1, 2, 3]);
    const f = [lead, rng.int(-7, 7), rng.int(-9, 9), rng.int(-12, 12)];
    if (difficulty === "easy") return { f, p: 1, q: -rng.int(1, 4) };
    if (difficulty === "medium") return { f, p: 1, q: rng.int(1, 4) };
    return { f, p: rng.pick([2, 3]), q: rng.pick([-1, 1]) * rng.pick([1, 2, 5]) };
  },
  accept(v, difficulty) {
    if (v.f[1] === 0 || v.f[2] === 0) return false;
    const r = at(v.f, Q(-v.q, v.p));
    const w = at(v.f, Q(v.q, v.p));
    if (r[0] === 0 || (r[0] === w[0] && r[1] === w[1])) return false;
    return difficulty !== "hard" || (v.q % v.p !== 0 && r[1] > 1);
  },
  build(v) {
    const x = Q(-v.q, v.p);
    const r = at(v.f, x);
    const wrong = at(v.f, Q(v.q, v.p));
    const div = polyLatex([v.p, v.q]);
    const xL = fracLatex(x[0], x[1]);
    return {
      stem: `\\(f(x) = ${polyLatex(v.f)}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Using the remainder theorem, work out what is left over when \\(f(x)\\) is divided by \\((${div})\\).`,
          boxes: [{ id: "r", label: "Remainder:", answer: exactQ(r), commonErrors: [{ match: exactQ(wrong), feedback: `\\(${div} = 0\\) when \\(x = ${xL}\\): substitute that value.` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for finding \\(f\\left(${xL}\\right)\\)`, `A1 (2 marks) for \\(${fracLatex(r[0], r[1])}\\)`],
          explanation: `The remainder on dividing by \\((${div})\\) is \\(f\\left(${xL}\\right)\\), since \\(${div} = 0\\) when \\(x = ${xL}\\). \\(f\\left(${xL}\\right) = ${fracLatex(r[0], r[1])}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-factor-remainder-remainder",
  subject: "ial-maths",
  paper: 2,
  topic: "factor-and-remainder-theorems",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FR1: remainder by the remainder theorem",
  ...pattern
});
