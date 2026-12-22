// AS3 + SE1: Σ notation, recurrence relations, periodic sequences (pattern catalogue: sequences-and-arithmetic-series.md).
// Spec: 2D Arithmetic series, Σ notation; 2E Sequences given by a recurrence relation.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: evaluate Σ_{r=1}^{n} (a + b r).
 * medium: u_{n+1} = k uₙ + c with u₁ given and u₃ given: find k (two values), then u₄ for the positive k.
 * hard: a periodic sequence u_{n+1} = p − uₙ or u_{n+1} = p / uₙ (period 2), or u_{n+1} = 1/(1 − uₙ) (period 3): sum over many terms.
 */
type Params = { a: number; b: number; n: number; k: number; c: number; u1: number; kind: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    return {
      a: rng.int(-9, 15),
      b: rng.pick([-1, 1]) * rng.int(2, 7),
      n: difficulty === "hard" ? rng.int(20, 99) : rng.int(12, 40),
      k: rng.int(2, 6),
      c: rng.int(-6, 6),
      u1: rng.pick([-1, 1]) * rng.int(2, 7),
      kind: rng.int(0, 2)
    };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.c !== 0;
    if (difficulty === "hard") return v.kind !== 2 || (v.u1 !== 1 && v.u1 !== 0);
    return v.a !== 0;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const first = v.a + v.b, last = v.a + v.b * v.n;
      const sum = (v.n * (first + last)) / 2;
      const termL = `${v.a} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}r`;
      return {
        stem: `Evaluate \\(\\displaystyle\\sum_{r=1}^{${v.n}} (${termL})\\).`.replace("\\displaystyle", ""),
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "t", label: "First and last terms:", answer: { type: "tuple", items: [exactQ(Q(first)), exactQ(Q(last))] } },
              { id: "s", label: "Sum:", answer: { type: "number", value: sum }, commonErrors: [{ match: { type: "number", value: sum + v.a }, feedback: "The sum starts at \\(r = 1\\), not \\(r = 0\\)." }] }
            ],
            rule: { kind: "final", final: "s", marks: 3, method: [{ box: "t", marks: 1 }] },
            markScheme: [`M1 (1 mark) for the first term \\(${first}\\) and the last term \\(${last}\\)`, `M1 A1 (3 in all) for \\(\\frac{${v.n}}{2}(${first} + ${last}) = ${sum}\\)`],
            explanation: `The terms form an arithmetic series: \\(r = 1\\) gives \\(${first}\\) and \\(r = ${v.n}\\) gives \\(${last}\\), with \\(${v.n}\\) terms. Sum \\(= \\frac{${v.n}}{2}(${first} + ${last}) = ${sum}\\).`.replace(/\+ -/g, "- ")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // u2 = k u1 + c, u3 = k u2 + c = k² u1 + k c + c: quadratic u1 k² + c k + (c − u3) = 0, roots k and k2 = −c/u1 − k
      const u3 = v.k * v.k * v.u1 + v.k * v.c + v.c;
      const k2 = Q(-v.c - v.k * v.u1, v.u1);
      const u4 = v.k * u3 + v.c;
      const cL = `${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}`;
      return {
        stem: `A sequence is defined by \\(u_{1} = ${v.u1}\\), \\(u_{n+1} = ku_{n} ${cL}\\), where \\(k\\) is a constant. Given that \\(u_{3} = ${u3}\\):`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the possible values of \\(k\\).",
            boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "set", items: [exactQ(Q(v.k)), exactQ(k2)] } }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 (on the paper) for \\(u_{2} = ${v.u1}k ${cL}\\) and \\(u_{3} = k(${v.u1}k ${cL}) ${cL}\\)`, `M1 A1 A1 (4 marks) for solving \\(${v.u1}k^{2} ${cL}k ${v.c - u3 < 0 ? "-" : "+"} ${Math.abs(v.c - u3)} = 0\\): \\(k = ${v.k}\\) or \\(k = ${fracLatex(k2[0], k2[1])}\\)`],
            explanation: `\\(u_{2} = ${v.u1}k ${cL}\\), so \\(u_{3} = k(${v.u1}k ${cL}) ${cL} = ${u3}\\), which gives \\(${v.u1}k^{2} ${cL}k ${v.c - u3 < 0 ? "-" : "+"} ${Math.abs(v.c - u3)} = 0\\). So \\(k = ${v.k}\\) or \\(k = ${fracLatex(k2[0], k2[1])}\\).`.replace(/1k/g, "k").replace(/-1k/g, "-k")
          },
          {
            id: "b",
            label: "(b)",
            stem: `Using \\(k = ${v.k}\\), find \\(u_{4}\\).`,
            boxes: [{ id: "u4", label: "\\(u_{4} =\\)", answer: { type: "number", value: u4 } }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(u_{4} = ${v.k} \\times ${u3 < 0 ? `(${u3})` : u3} ${cL} = ${u4}\\)`],
            explanation: `\\(u_{4} = ${v.k} \\times ${u3 < 0 ? `(${u3})` : u3} ${cL} = ${u4}\\).`
          }
        ]
      };
    }
    // periodic sequences
    const N = v.n;
    let rule: string, terms: [number, number][], period: number;
    if (v.kind === 0) {
      const p = v.k + 3;
      rule = `u_{n+1} = ${p} - u_{n}`;
      terms = [Q(v.u1), Q(p - v.u1)];
      period = 2;
    } else if (v.kind === 1) {
      const p = v.u1 * v.k * (v.u1 < 0 ? -1 : 1);
      rule = `u_{n+1} = \\frac{${p}}{u_{n}}`;
      terms = [Q(v.u1), Q(p, v.u1)];
      period = 2;
    } else {
      rule = "u_{n+1} = \\frac{1}{1 - u_{n}}";
      const t2 = Q(1, 1 - v.u1);
      const t3 = Q(t2[1], t2[1] - t2[0]); // 1/(1 − t2)
      terms = [Q(v.u1), t2, t3];
      period = 3;
    }
    const cyc = terms.reduce<[number, number]>((s, t) => [s[0] * t[1] + t[0] * s[1], s[1] * t[1]], Q(0));
    const full = Math.floor(N / period), rest = N % period;
    let total: [number, number] = [cyc[0] * full, cyc[1]];
    for (let i = 0; i < rest; i++) total = [total[0] * terms[i][1] + terms[i][0] * total[1], total[1] * terms[i][1]];
    const g = (x: number, y: number): number => (y === 0 ? Math.abs(x) : g(y, x % y));
    const gg = g(total[0], total[1]) || 1;
    total = [total[0] / gg, total[1] / gg];
    if (total[1] < 0) total = [-total[0], -total[1]];
    const L = (r: [number, number]) => fracLatex(r[0] * Math.sign(r[1]), Math.abs(r[1]));
    return {
      stem: `A sequence is defined by \\(u_{1} = ${v.u1}\\), \\(${rule}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find \\(\\sum_{r=1}^{${N}} u_{r}\\).`,
          boxes: [
            { id: "p", label: "The sequence repeats every … terms:", answer: { type: "number", value: period } },
            { id: "s", label: "Sum:", answer: exactQ(total) }
          ],
          rule: { kind: "final", final: "s", marks: 3, method: [{ box: "p", marks: 1 }] },
          markScheme: [`B1 (1 mark) for seeing the sequence repeat every ${period} terms: \\(${terms.map(L).join(", ")}, \\ldots\\)`, `M1 A1 (3 in all) for \\(${full} \\times ${cyc[0] * cyc[1] < 0 ? `\\left(${L(cyc)}\\right)` : L(cyc)}${rest ? ` + ${terms.slice(0, rest).map(L).join(" + ")}` : ""} = ${L(total)}\\)`],
          explanation: `The terms go \\(${terms.map(L).join(", ")}, ${L(terms[0])}, \\ldots\\): they repeat every ${period}. Each block of ${period} adds up to \\(${L(cyc)}\\). \\(${N} = ${period} \\times ${full}${rest ? ` + ${rest}` : ""}\\), so the sum is \\(${full} \\times ${cyc[0] * cyc[1] < 0 ? `\\left(${L(cyc)}\\right)` : L(cyc)}${rest ? ` + ${terms.slice(0, rest).map(L).join(" + ")}` : ""} = ${L(total)}\\).`.replace(/\+ -/g, "- ")
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-sequences-sigma-recurrence",
  subject: "ial-maths",
  paper: 2,
  topic: "sequences-and-arithmetic-series",
  specRefs: ["2D", "2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS3 + SE1: sigma notation, recurrences, periodic sums",
  ...neatly(pattern)
});
