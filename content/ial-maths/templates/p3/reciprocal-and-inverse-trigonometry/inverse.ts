// RT3: inverse trigonometric functions: exact values, domain and range, equations (pattern catalogue: reciprocal-and-inverse-trigonometry.md).
// Spec: 3E arcsin, arccos and arctan.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec, InequalitySpec } from "@/features/marking/types";
import { fracLatex, gcd, type Pattern } from "../../../lib/common";

/**
 * easy: two exact values in radians.
 * medium: f(x) = a arccos(x/b) (or arcsin) + c: the largest possible domain and the range... with whole multiples of pi.
 * hard: solve a arcfn(bx + c) = d pi exactly.
 */
type Params = { i: number; j: number; fn: number; a: number; b: number; c: number };

type Val = { fn: string; v: string; L: string; n: number; d: number };
const S = [["1/2", "\\frac{1}{2}"], ["sqrt(2)/2", "\\frac{\\sqrt{2}}{2}"], ["sqrt(3)/2", "\\frac{\\sqrt{3}}{2}"]];
const VALS: Val[] = [];
for (const s of [1, -1]) {
  const m = (v: string, L: string) => (s > 0 ? [v, L] : [`-${v}`, `-${L}`]);
  S.forEach(([v, L], i) => {
    const [d, dd] = [[6, 4, 3][i], [3, 4, 6][i]];
    const [vv, LL] = m(v, L);
    VALS.push({ fn: "arcsin", v: vv, L: LL, n: s, d });
    VALS.push({ fn: "arccos", v: vv, L: LL, n: s > 0 ? 1 : dd - 1, d: dd });
  });
  for (const [v, L, d] of [["sqrt(3)/3", "\\frac{\\sqrt{3}}{3}", 6], ["1", "1", 4], ["sqrt(3)", "\\sqrt{3}", 3]] as const) {
    const [vv, LL] = m(v, L);
    VALS.push({ fn: "arctan", v: vv, L: LL, n: s, d });
  }
}
const piL = (n: number, d: number) => {
  const g = gcd(n, d) || 1;
  const [a, b] = [Math.abs(n) / g, d / g];
  if (a === 0) return "0";
  const top = a === 1 ? "\\pi" : `${a}\\pi`;
  return `${n < 0 ? "-" : ""}${b === 1 ? top : `\\frac{${top}}{${b}}`}`;
};
const pi = (n: number, d: number): ExactSpec => ({ type: "exact", value: `${n}*pi/${d}` });
const ineq = (variable: string, value: string): InequalitySpec => ({ type: "inequality", variable, value, ...(variable === "y" ? { aliases: ["f(x)"] } : {}) });
const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    return { i: rng.int(0, VALS.length - 1), j: rng.int(0, VALS.length - 1), fn: rng.int(0, 1), a: rng.int(2, 6), b: rng.int(2, 6), c: rng.pick([-1, 1]) * rng.int(1, 6) };
  },
  accept: (v, difficulty) => difficulty !== "easy" || VALS[v.i].fn !== VALS[v.j].fn,
  build(v, difficulty) {
    const A = VALS[v.i], B = VALS[v.j];
    if (difficulty === "easy") {
      const part = (t: Val, id: string) => {
        const slips = t.fn === "arccos" && t.n === t.d - 1 && t.d !== 2 ? [{ match: pi(-1, t.d), feedback: "\\(\\arccos\\) gives angles from \\(0\\) to \\(\\pi\\), never negative ones." }] : [];
        const f = t.fn.slice(3);
        return {
          id, label: `(${id})`, stem: `Find the exact value of \\(\\${t.fn}\\left(${t.L}\\right)\\) in radians.`,
          boxes: [{ id: "v", label: "", answer: pi(t.n, t.d), commonErrors: slips }],
          rule: { kind: "all" as const, marks: 1 },
          markScheme: [`B1 (1 mark) for \\(${piL(t.n, t.d)}\\)`],
          explanation: `\\(\\${f}\\left(${piL(t.n, t.d)}\\right) = ${t.L}\\), and \\(${piL(t.n, t.d)}\\) is in the range of \\(\\${t.fn}\\) (${t.fn === "arcsin" ? "\\(-\\frac{\\pi}{2}\\) to \\(\\frac{\\pi}{2}\\)" : t.fn === "arccos" ? "\\(0\\) to \\(\\pi\\)" : "between \\(-\\frac{\\pi}{2}\\) and \\(\\frac{\\pi}{2}\\)"}). So the value is \\(${piL(t.n, t.d)}\\).`
        };
      };
      return { stem: "", parts: [part(A, "a"), part(B, "b")] };
    }
    if (difficulty === "medium") {
      const cosine = v.fn === 0;
      const f = cosine ? "arccos" : "arcsin";
      // f(x) = a arcfn(bx + c): domain (-1 - c)/b .. (1 - c)/b
      const lo = [-1 - v.c, v.b] as const, hi = [1 - v.c, v.b] as const;
      const val = (r: readonly [number, number]) => `${r[0]}/${r[1]}`;
      const [n1, n2, d] = cosine ? [0, v.a, 1] : [-v.a, v.a, 2];
      return {
        stem: `\\(f(x) = ${v.a}\\${f}(${v.b}x ${sg(v.c)})\\), with the largest possible domain.`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the domain of \\(f\\).",
            boxes: [{ id: "d", label: "", answer: ineq("x", `${val(lo)} <= x <= ${val(hi)}`) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(-1 \\le ${v.b}x ${sg(v.c)} \\le 1\\)`, `A1 (2 marks) for \\(${fracLatex(...lo)} \\le x \\le ${fracLatex(...hi)}\\)`],
            explanation: `\\(\\${f}\\) only takes inputs from \\(-1\\) to \\(1\\), so \\(-1 \\le ${v.b}x ${sg(v.c)} \\le 1\\). This gives \\(${fracLatex(...lo)} \\le x \\le ${fracLatex(...hi)}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Find the range of \\(f\\), in terms of \\(\\pi\\).",
            boxes: [{ id: "r", label: "", answer: ineq("y", `${n1}*pi/${d} <= y <= ${n2}*pi/${d}`) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for multiplying the range of \\(\\${f}\\) by \\(${v.a}\\)`, `A1 (2 marks) for \\(${piL(n1, d)} \\le f(x) \\le ${piL(n2, d)}\\)`],
            explanation: `\\(\\${f}\\) gives values from \\(${cosine ? "0" : "-\\frac{\\pi}{2}"}\\) to \\(${cosine ? "\\pi" : "\\frac{\\pi}{2}"}\\). Multiply by \\(${v.a}\\): \\(${piL(n1, d)} \\le f(x) \\le ${piL(n2, d)}\\).`
          }
        ]
      };
    }
    const f = A.fn.slice(3);
    const rhs = piL(v.a * A.n, A.d);
    return {
      stem: `Solve \\(${v.a}\\${A.fn}(${v.b}x ${sg(v.c)}) = ${rhs}\\), giving \\(x\\) as an exact value.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "u", label: `Exact value of \\(${v.b}x ${sg(v.c)}\\):`, answer: { type: "exact", value: A.v } },
          { id: "x", label: "\\(x =\\)", answer: { type: "exact", value: `(${A.v} - (${v.c}))/${v.b}` } }
        ],
        rule: { kind: "final", final: "x", marks: 3, method: [{ box: "u", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(${v.b}x ${sg(v.c)} = \\${f}\\left(${piL(A.n, A.d)}\\right) = ${A.L}\\)`, `A1 (3 in all) for \\(x = \\frac{1}{${v.b}}\\left(${A.L} ${sg(-v.c)}\\right)\\) or an equal exact value`],
        explanation: `Divide by \\(${v.a}\\): \\(\\${A.fn}(${v.b}x ${sg(v.c)}) = ${piL(A.n, A.d)}\\). Take \\(\\${f}\\) of both sides: \\(${v.b}x ${sg(v.c)} = ${A.L}\\). So \\(x = \\frac{1}{${v.b}}\\left(${A.L} ${sg(-v.c)}\\right)\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-inverse-trig",
  subject: "ial-maths", paper: 3, topic: "reciprocal-and-inverse-trigonometry", specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "RT3: inverse trig values, domain and range, equations",
  ...pattern
});
