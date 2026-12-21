// IN2: quadratic inequalities (pattern catalogue: inequalities.md).
// Spec: 1E Linear and quadratic inequalities (1.7).
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { fracLatex, joinTerms, polyLatex, type Pattern } from "../../../lib/common";

/**
 * The inequality is A x² + B x + C  op  0 after rearranging (A > 0).
 * Shown as `left op right` where left − right = A x² + B x + C.
 * Easy/medium: roots p1/q1, p2/q2 rational. Hard: a curve against a line, surd roots.
 */
type Params = { A: number; B: number; C: number; op: "<" | ">" | "<=" | ">="; s: number; e: number; kind: "plain" | "moved" | "curve" };

const OPL = { "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge" } as const;
function gcd(a: number, b: number): number { return b === 0 ? Math.abs(a) : gcd(b, a % b); }
function simplifySurd(n: number): [number, number] {
  let out = 1, rest = n;
  for (let f = 2; f * f <= rest; f++) while (rest % (f * f) === 0) { out *= f; rest /= f * f; }
  return [out, rest];
}
/** Roots as [engine text, LaTeX], smaller first. */
function roots(v: Params): Array<[string, string]> | null {
  const D = v.B * v.B - 4 * v.A * v.C;
  if (D <= 0) return null;
  const s = Math.round(Math.sqrt(D));
  if (s * s === D) {
    return [-1, 1].map((sg) => {
      let p = -v.B + sg * s, q = 2 * v.A;
      const g = gcd(p, q) || 1;
      p /= g; q /= g;
      return [q === 1 ? `${p}` : `${p}/${q}`, fracLatex(p, q)];
    });
  }
  const [k, r] = simplifySurd(D);
  const g = gcd(gcd(v.B, k), 2 * v.A);
  const [p, q, d] = [-v.B / g, k / g, (2 * v.A) / g];
  return [-1, 1].map((sg) => {
    const qs = `${q === 1 ? "" : q}\\sqrt{${r}}`;
    const num = `${p === 0 ? "" : p}${sg < 0 ? (p === 0 ? "-" : " - ") : p === 0 ? "" : " + "}${qs}`;
    return [`(${p} + ${sg * q}*sqrt(${r}))/${d}`, d === 1 ? num : `\\frac{${num}}{${d}}`];
  });
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const op = rng.pick(["<", ">", "<=", ">="] as const);
    if (difficulty === "easy") {
      const [r1, r2] = [rng.int(-8, 8), rng.int(-8, 8)];
      return { A: 1, B: -(r1 + r2), C: r1 * r2, op, s: 0, e: 0, kind: "plain" };
    }
    if (difficulty === "medium") {
      const a = rng.pick([2, 3, 4, 5]);
      const p = rng.int(-9, 9);
      const r2 = rng.int(-6, 6);
      return { A: a, B: -(a * r2 + p), C: p * r2, op, s: rng.int(-6, 6), e: rng.int(-12, 12), kind: "moved" };
    }
    return { A: 1, B: rng.int(-9, 9), C: rng.int(-12, 6), op: rng.pick(["<", ">"] as const), s: rng.int(-4, 4), e: rng.int(-6, 6), kind: "curve" };
  },
  accept(v, difficulty) {
    const rs = roots(v);
    if (!rs || rs[0][0] === rs[1][0]) return false;
    const surd = rs[0][0].includes("sqrt");
    if ((difficulty === "hard") !== surd) return false;
    if (difficulty === "medium") return (v.s !== 0 || v.e !== 0) && rs.some((r) => r[0].includes("/"));
    return v.C !== 0 || difficulty !== "easy";
  },
  build(v) {
    const rs = roots(v)!;
    const [[lo, loL], [hi, hiL]] = rs;
    const inside = v.op === "<" || v.op === "<=";
    const strict = v.op === "<" || v.op === ">";
    const lt = strict ? "<" : "<=";
    const gt = strict ? ">" : ">=";
    const value = inside ? `${lo} ${lt} x ${lt} ${hi}` : `x ${lt} ${lo} or x ${gt} ${hi}`;
    const swapValue = inside ? `x ${lt} ${lo} or x ${gt} ${hi}` : `${lo} ${lt} x ${lt} ${hi}`;
    const regionL = inside ? `${loL} ${OPL[lt]} x ${OPL[lt]} ${hiL}` : `x ${OPL[lt]} ${loL} \\text{ or } x ${OPL[gt]} ${hiL}`;
    const spec: InequalitySpec = { type: "inequality", variable: "x", value };
    const quadL = polyLatex([v.A, v.B, v.C]);
    let stem: string;
    let rearrange = "";
    if (v.kind === "plain") stem = `Find the set of values of \\(x\\) for which\n\\(${quadL} ${OPL[v.op]} 0\\)`;
    else if (v.kind === "moved") {
      const right = joinTerms([[v.s, "x"], [v.e, ""]]);
      const left = polyLatex([v.A, v.B + v.s, v.C + v.e]);
      stem = `Find the set of values of \\(x\\) for which\n\\(${left} ${OPL[v.op]} ${right}\\)`;
      rearrange = `Bring every term to one side: \\(${quadL} ${OPL[v.op]} 0\\). `;
    } else {
      const line = joinTerms([[v.s, "x"], [v.e, ""]]);
      const curve = polyLatex([v.A, v.B + v.s, v.C + v.e]);
      stem = `The curve \\(C\\) has equation \\(y = ${curve}\\) and the line \\(l\\) has equation \\(y = ${line}\\).\nFind the exact set of values of \\(x\\) for which \\(C\\) lies ${inside ? "below" : "above"} \\(l\\).`;
      rearrange = `\\(C\\) is ${inside ? "below" : "above"} \\(l\\) when \\(${curve} ${inside ? "<" : ">"} ${line}\\), that is \\(${quadL} ${OPL[v.op]} 0\\). `;
    }
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [
            { id: "crit", label: "Critical values of \\(x\\):", answer: { type: "set", items: rs.map(([t]) => ({ type: "exact" as const, value: t })) } },
            { id: "x", label: "Set of values:", answer: spec, commonErrors: [{ match: { type: "inequality", variable: "x", value: swapValue }, feedback: `\\(${quadL}\\) is a ∪-shaped quadratic: it is negative between its roots and positive outside them.` }] }
          ],
          rule: { kind: "final", final: "x", marks: v.kind === "plain" ? 3 : 4, method: [{ box: "crit", marks: v.kind === "plain" ? 1 : 2 }] },
          markScheme: [
            `${v.kind === "plain" ? "M1 (1 mark)" : "M1 M1 (2 marks)"} for ${v.kind === "plain" ? "" : "rearranging to \\(" + quadL + " " + OPL[v.op] + " 0\\) and "}the critical values \\(${loL}\\) and \\(${hiL}\\)`,
            `M1 A1 (${v.kind === "plain" ? 3 : 4} in all) for choosing the ${inside ? "inside" : "outside"} region: \\(${regionL}\\)`
          ],
          explanation: `${rearrange}The critical values are the roots of \\(${quadL} = 0\\): \\(x = ${loL}\\) and \\(x = ${hiL}\\). The graph of \\(y = ${quadL}\\) is ∪-shaped, so it is ${inside ? "below the \\(x\\)-axis between" : "above the \\(x\\)-axis outside"} the roots: \\(${regionL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-inequalities-quadratic",
  subject: "ial-maths",
  paper: 1,
  topic: "inequalities",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IN2: quadratic inequalities, including a curve against a line",
  ...pattern
});
