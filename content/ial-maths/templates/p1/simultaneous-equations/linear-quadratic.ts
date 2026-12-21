// SQ1: one linear and one quadratic equation (pattern catalogue: simultaneous-equations.md).
// Spec: 1D Simultaneous equations, one linear and one quadratic (1.6).
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec, SetSpec, TupleSpec } from "@/features/marking/types";
import { Q, add, exactQ, fracLatex, joinTerms, mul, polyLatex, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/**
 * Line y = m x + c, shown as `lineL`. Quadratic α x² + β xy + γ y² + δ x = K.
 * Substituting gives A x² + B x + C = 0.
 */
type Params = { m: number; c: number; lineForm: "y" | "sum" | "general"; al: number; be: number; ga: number; de: number; K: number };

function quad(v: Params): [number, number, number] {
  const A = v.al + v.be * v.m + v.ga * v.m * v.m;
  const B = v.be * v.c + 2 * v.ga * v.m * v.c + v.de;
  const C = v.ga * v.c * v.c - v.K;
  return [A, B, C];
}
function gcd(a: number, b: number): number { return b === 0 ? Math.abs(a) : gcd(b, a % b); }
function reduced(q: [number, number, number]): [number, number, number] {
  let g = gcd(gcd(q[0], q[1]), q[2]);
  if (q[0] < 0) g = -g;
  return [q[0] / g, q[1] / g, q[2] / g];
}
function simplifySurd(n: number): [number, number] {
  let out = 1, rest = n;
  for (let f = 2; f * f <= rest; f++) while (rest % (f * f) === 0) { out *= f; rest /= f * f; }
  return [out, rest];
}
type Sol = { xL: string; yL: string; x: ExactSpec; y: ExactSpec };
/** Both solutions, rational or surd. */
function solutions(v: Params): Sol[] | null {
  const [A, B, C] = reduced(quad(v));
  if (A === 0) return null;
  const D = B * B - 4 * A * C;
  if (D <= 0) return null;
  const s = Math.round(Math.sqrt(D));
  if (s * s === D) {
    return [-1, 1].map((sg) => {
      const x = Q(-B + sg * s, 2 * A);
      const y = add(mul(Q(v.m), x), Q(v.c));
      return { xL: fracLatex(x[0], x[1]), yL: fracLatex(y[0], y[1]), x: exactQ(x), y: exactQ(y) };
    });
  }
  const [q, r] = simplifySurd(D);
  const g = gcd(gcd(B, q), 2 * A);
  const [p0, q0, d0] = [-B / g, q / g, (2 * A) / g];
  if (d0 !== 1) return null; // keep surd answers in the form p + q√r
  return [-1, 1].map((sg) => {
    const xs = `${p0} + (${sg * q0})*sqrt(${r})`;
    const yP = v.m * p0 + v.c;
    const yQ = v.m * sg * q0;
    const term = (P: number, Qc: number) => `${P === 0 ? "" : P}${Qc === 0 ? "" : ` ${Qc < 0 ? "-" : "+"} ${Math.abs(Qc) === 1 ? "" : Math.abs(Qc)}\\sqrt{${r}}`}`.replace(/^ \+ /, "").replace(/^ - /, "-");
    return {
      xL: term(p0, sg * q0),
      yL: term(yP, yQ),
      x: { type: "exact", value: xs, simplestSurd: true },
      y: { type: "exact", value: `${yP} + (${yQ})*sqrt(${r})`, simplestSurd: true }
    };
  });
}
function lineL(v: Params): string {
  if (v.lineForm === "y") return `y = ${joinTerms([[v.m, "x"], [v.c, ""]])}`;
  if (v.lineForm === "sum") return `${joinTerms([[1, "y"], [-v.m, "x"]])} = ${v.c}`;
  return `${joinTerms([[v.m, "x"], [-1, "y"]])} = ${-v.c}`;
}
function quadEqL(v: Params): string {
  return `${joinTerms([[v.al, "x^{2}"], [v.be, "xy"], [v.ga, "y^{2}"], [v.de, "x"]])} = ${v.K}`;
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const m = difficulty === "easy" ? rng.pick([1, -1]) : rng.pick([-3, -2, 2, 3]);
    const c = rng.int(-6, 6);
    const lineForm = difficulty === "easy" ? "y" : rng.pick(["sum", "general"] as const);
    const al = rng.pick([1, 2, 3]);
    const be = difficulty === "easy" ? 0 : rng.pick([-2, -1, 1, 2]);
    const ga = rng.pick([1, -1, 2]);
    if (difficulty === "hard") return { m, c, lineForm, al, be, ga, de: rng.int(-6, 6), K: rng.int(-20, 30) };
    // choose the x roots, then δ and K so that the quadratic has them
    const A = al + be * m + ga * m * m;
    const x1 = rng.int(-5, 5);
    const x2 = difficulty === "easy" ? rng.int(-5, 5) : rng.int(-9, 9) / (A === 0 ? 1 : A);
    const sum = x1 + x2;
    const prod = x1 * x2;
    const de = Math.round(-A * sum - be * c - 2 * ga * m * c);
    const K = Math.round(ga * c * c - A * prod);
    return { m, c, lineForm, al, be, ga, de, K };
  },
  accept(v, difficulty) {
    const [A] = quad(v);
    if (A === 0) return false;
    const sols = solutions(v);
    if (!sols) return false;
    if (sols[0].xL === sols[1].xL) return false;
    if ((difficulty === "hard") !== sols[0].x.value.includes("sqrt")) return false;
    return sols.every((s) => s.xL.length < 30 && s.yL.length < 30);
  },
  build(v) {
    const [A, B, C] = reduced(quad(v));
    const sols = solutions(v)!;
    const surd = sols[0].x.value.includes("sqrt");
    const xs: SetSpec = { type: "set", items: sols.map((s) => s.x) };
    const mixed: TupleSpec = { type: "tuple", items: [sols[0].x, sols[1].y] };
    const subst = v.lineForm === "y" ? "" : `Rearrange the linear equation: \\(y = ${joinTerms([[v.m, "x"], [v.c, ""]])}\\). `;
    return {
      stem: `Solve the simultaneous equations\n\\(${lineL(v)}\\)\n\\(${quadEqL(v)}\\)${surd ? "\nGive your answers as simplified surds." : ""}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Show your algebra.",
          boxes: [
            { id: "quad", label: "Quadratic equation in \\(x\\):", answer: { type: "equation", value: `${polyLatex([A, B, C]).replace(/x\^\{2\}/g, "x^2")} = 0`, variables: ["x"] } },
            { id: "xs", label: "Values of \\(x\\):", answer: xs },
            { id: "s1", label: "Solution with the smaller \\(x\\): \\((x, y) =\\)", answer: { type: "tuple", items: [sols[0].x, sols[0].y] }, commonErrors: sols[0].yL !== sols[1].yL ? [{ match: mixed, feedback: "Each \\(x\\) has its own \\(y\\): substitute this \\(x\\) into the linear equation." }] : undefined },
            { id: "s2", label: "Solution with the larger \\(x\\): \\((x, y) =\\)", answer: { type: "tuple", items: [sols[1].x, sols[1].y] } }
          ],
          rule: { kind: "final", final: ["s1", "s2"], marks: 6, method: [{ box: "quad", marks: 2 }, { box: "xs", marks: 2 }] },
          markScheme: [
            `M1 A1 (2 marks) for substituting for \\(y\\) and reaching \\(${polyLatex([A, B, C])} = 0\\)`,
            `M1 A1 (2 more) for solving it: \\(x = ${sols.map((s) => s.xL).join("\\) or \\(x = ")}\\)`,
            `dM1 A1 (6 in all) for both pairs \\((${sols[0].xL}, ${sols[0].yL})\\) and \\((${sols[1].xL}, ${sols[1].yL})\\)`
          ],
          explanation: `${subst}Substitute \\(y = ${joinTerms([[v.m, "x"], [v.c, ""]])}\\) into \\(${quadEqL(v)}\\), expand and collect terms: \\(${polyLatex([A, B, C])} = 0\\). ${surd ? "The quadratic formula gives" : "Solving it gives"} \\(x = ${sols.map((s) => s.xL).join("\\) or \\(x = ")}\\). Put each back into the linear equation for \\(y\\): \\((${sols[0].xL}, ${sols[0].yL})\\) and \\((${sols[1].xL}, ${sols[1].yL})\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-simultaneous-equations-linear-quadratic",
  subject: "ial-maths",
  paper: 1,
  topic: "simultaneous-equations",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SQ1: one linear and one quadratic equation",
  ...pattern
});
