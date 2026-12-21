// QD3: conditions on the discriminant (pattern catalogue: quadratics.md).
// Spec: 1C Quadratic functions, the discriminant (1.4).
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec, SetSpec } from "@/features/marking/types";
import { Q, exactQ, expr, fracLatex, joinTerms, polyLatex, valueQ, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/** Coefficients linear in k: [k coefficient, constant]. */
type Lin = [number, number];
type Params = {
  kind: "equal" | "range" | "line";
  /** quadratic a x² + b x + c = 0 (for "line", the combined one) */
  a: Lin;
  b: Lin;
  c: Lin;
  /** "none": no real roots; "two": two distinct real roots; "equal": equal roots */
  want: "none" | "two" | "equal";
  /** line: y = kx + d meets y = px² + qx + r */
  line?: { d: number; p: number; q: number; r: number };
};

/** "2k - 5", or "4 - k" when k's coefficient is negative. */
const linL = ([m, c]: Lin, k = "k") => (m < 0 && c > 0 ? joinTerms([[c, ""], [m, k]]) : joinTerms([[m, k], [c, ""]]));
const linV = ([m, c]: Lin) => `(${m}*k + ${c})`;
/** b² − 4ac as a polynomial in k [k², k, 1]. */
function disc(v: Params): [number, number, number] {
  const [bm, bc] = v.b;
  const [am, ac] = v.a;
  const [cm, cc] = v.c;
  return [bm * bm - 4 * am * cm, 2 * bm * bc - 4 * (am * cc + ac * cm), bc * bc - 4 * ac * cc];
}
/** Rational roots of the discriminant (sorted), or null. */
function roots(v: Params): Rat[] | null {
  const [A, B, C] = disc(v);
  if (A === 0) return B === 0 ? null : [Q(-C, B)]; // linear in k (k only in a or c): one value
  const d = B * B - 4 * A * C;
  const s = Math.round(Math.sqrt(d));
  if (d <= 0 || s * s !== d) return null;
  const r = [Q(-B - s, 2 * A), Q(-B + s, 2 * A)];
  return r.sort((x, y) => x[0] / x[1] - y[0] / y[1]);
}
const rl = (r: Rat) => fracLatex(r[0], r[1]);
const rv = (r: Rat) => (r[1] === 1 ? `${r[0]}` : `${r[0]}/${r[1]}`);

/** x-quadratic in LaTeX with k-coefficients, e.g. "x^{2} + (k - 3)x + 2k = 0". */
function quadL(v: Params) {
  const coef = (l: Lin, body: string, first: boolean) => {
    if (l[0] === 0) {
      if (l[1] === 0) return "";
      const mag = Math.abs(l[1]) === 1 && body ? "" : `${Math.abs(l[1])}`;
      return first ? `${l[1] < 0 ? "-" : ""}${mag}${body}` : ` ${l[1] < 0 ? "-" : "+"} ${mag}${body}`;
    }
    if (l[1] === 0) {
      const mag = Math.abs(l[0]) === 1 ? "" : `${Math.abs(l[0])}`;
      return first ? `${l[0] < 0 ? "-" : ""}${mag}k${body}` : ` ${l[0] < 0 ? "-" : "+"} ${mag}k${body}`;
    }
    const inner = linL(l);
    return first ? (body ? `(${inner})${body}` : inner) : body ? ` + (${inner})${body}` : ` ${l[1] < 0 && l[0] > 0 ? "+" : "+"} ${inner}`.replace("+ -", "- ");
  };
  return `${coef(v.a, "x^{2}", true)}${coef(v.b, "x", false)}${coef(v.c, "", false)} = 0`;
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      // equal roots: x² + kx + c (c a square) or kx² + bx + c
      if (rng.bool()) return { kind: "equal", a: [0, rng.pick([1, 1, 4, 9])], b: [1, 0], c: [0, rng.pick([1, 4, 9, 16, 25, 36])], want: "equal" };
      const b = rng.pick([-1, 1]) * rng.int(2, 12);
      return { kind: "equal", a: [1, 0], b: [0, b], c: [0, rng.pick([1, 2, 3, 4, 6, 8, 9])], want: "equal" };
    }
    if (difficulty === "medium") {
      // k in two coefficients, a constant
      return {
        kind: "range",
        a: [0, rng.pick([1, 1, 2])],
        b: [rng.pick([1, 2]), rng.int(-6, 6)],
        c: [rng.pick([-3, -2, -1, 1, 2, 3]), rng.int(-6, 6)],
        want: rng.pick(["none", "two"] as const)
      };
    }
    // line y = kx + d and curve y = px² + qx + r: px² + (q − k)x + (r − d) = 0
    const p = rng.pick([1, 1, 2, 3]);
    const q = rng.int(-6, 6);
    const r = rng.int(-6, 9);
    const d = rng.int(-6, 6);
    return { kind: "line", a: [0, p], b: [-1, q], c: [0, r - d], want: rng.pick(["none", "two"] as const), line: { d, p, q, r } };
  },
  accept(v) {
    const rs = roots(v);
    if (!rs) return false;
    if (rs.some((r) => r[1] > 4 || Math.abs(r[0] / r[1]) > 30)) return false;
    if (v.kind === "line") return v.c[1] > 0 && v.line!.d !== 0; // c > 0 gives k values both sides
    if (v.kind === "range") {
      // a constant, so no k makes it a linear equation; D must open upwards
      return disc(v)[0] > 0 && rs[0][0] !== 0 && rs[1][0] !== 0;
    }
    return rs.every((r) => r[0] !== 0);
  },
  build(v) {
    const D = disc(v);
    const rs = roots(v)!;
    const [lo, hi] = rs.length === 2 ? rs : [rs[0], rs[0]];
    const kDisc = expr(`${linV(v.b)}^2 - 4*${linV(v.a)}*${linV(v.c)}`, ["k"]);
    const crit: SetSpec = { type: "set", items: rs.map(valueQ) };
    const inside: InequalitySpec = { type: "inequality", variable: "k", value: `${rv(lo)} < k < ${rv(hi)}` };
    const outside: InequalitySpec = { type: "inequality", variable: "k", value: `k < ${rv(lo)} or k > ${rv(hi)}` };
    const DL = polyLatex(D, "k");
    const condition = { none: "b^{2} - 4ac < 0", two: "b^{2} - 4ac > 0", equal: "b^{2} - 4ac = 0" }[v.want];

    if (v.kind === "equal") {
      const eqL = quadL(v);
      return {
        stem: `The equation \\(${eqL}\\), where \\(k\\) is a constant, has equal roots.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: rs.length === 2 ? "Find the possible values of \\(k\\)." : "Find the value of \\(k\\).",
            boxes: [
              { id: "disc", label: "\\(b^{2} - 4ac\\) in terms of \\(k\\):", answer: kDisc },
              rs.length === 2 && rs[0][0] * rs[1][1] === -rs[1][0] * rs[0][1]
                ? { id: "k", label: "\\(k =\\)", answer: { type: "set" as const, items: rs.map(exactQ) }, commonErrors: [{ match: { type: "set" as const, items: [exactQ(hi)] }, feedback: "A square root has two signs: there are two values of \\(k\\)." }] }
                : { id: "k", label: "\\(k =\\)", answer: { type: "set" as const, items: rs.map(exactQ) } }
            ],
            rule: { kind: "final", final: "k", marks: 3, method: [{ box: "disc", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(${condition}\\) used: \\(${DL} = 0\\)`, `${rs.length === 2 ? "A1 A1" : "M1 A1"} (3 marks in all) for \\(k = ${rs.map(rl).join("\\) and \\(k = ")}\\)`],
            explanation: `Equal roots means \\(${condition}\\). Here \\(a = ${linL(v.a)}\\), \\(b = ${linL(v.b)}\\), \\(c = ${linL(v.c)}\\), so \\(${DL} = 0\\), giving \\(k = ${rs.map(rl).join("\\) or \\(k = ")}\\).`
          }
        ]
      };
    }

    const want = v.want;
    const region = want === "none" ? inside : outside;
    const wrong = want === "none" ? outside : inside;
    const regionL = want === "none" ? `${rl(lo)} < k < ${rl(hi)}` : `k < ${rl(lo)} \\text{ or } k > ${rl(hi)}`;
    const stem =
      v.kind === "line"
        ? `The line \\(l\\) is \\(y = kx ${v.line!.d < 0 ? "-" : "+"} ${Math.abs(v.line!.d)}\\), with \\(k\\) a constant, and the curve \\(C\\) is \\(y = ${polyLatex([v.line!.p, v.line!.q, v.line!.r])}\\).\n\\(l\\) and \\(C\\) ${want === "none" ? "never intersect" : "cross at two different points"}.\nFind, as an inequality, every value of \\(k\\) for which this happens.`
        : `The equation \\(${quadL(v)}\\), where \\(k\\) is a constant, has ${want === "none" ? "no real roots" : "two distinct real roots"}.\nFind, as an inequality, every value of \\(k\\) for which this happens.`;
    const combined = v.kind === "line" ? `Setting \\(kx ${v.line!.d < 0 ? "-" : "+"} ${Math.abs(v.line!.d)} = ${polyLatex([v.line!.p, v.line!.q, v.line!.r])}\\) gives \\(${quadL(v)}\\). ` : "";
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [
            { id: "disc", label: `\\(b^{2} - 4ac\\) in terms of \\(k\\)${v.kind === "line" ? " (for the equation in \\(x\\))" : ""}:`, answer: kDisc },
            { id: "crit", label: "Critical values of \\(k\\):", answer: crit },
            { id: "k", label: "Range of \\(k\\):", answer: region, commonErrors: [{ match: wrong, feedback: `For ${want === "none" ? "no real roots \\(b^{2} - 4ac < 0\\): the values between" : "two roots \\(b^{2} - 4ac > 0\\): the values outside"} the critical values, since \\(${DL}\\) is a positive quadratic in \\(k\\).` }] }
          ],
          rule: { kind: "final", final: "k", marks: v.kind === "line" ? 5 : 4, method: v.kind === "line" ? [{ box: "disc", marks: 2 }, { box: "crit", marks: 1 }] : [{ box: "disc", marks: 1 }, { box: "crit", marks: 1 }] },
          markScheme: [
            ...(v.kind === "line" ? ["M1 (1 mark) for equating the line and curve to get one quadratic in \\(x\\)"] : []),
            `M1 for \\(${condition}\\) with \\(${DL}\\) (in the working box${v.kind === "line" ? ": 2 marks with the line above" : ": 1 mark"})`,
            `M1 (1 mark) for the critical values \\(k = ${rl(lo)}\\) and \\(k = ${rl(hi)}\\)`,
            `A1 for \\(${regionL}\\) (full marks)`
          ],
          explanation: `${combined}For ${want === "none" ? "no real roots" : "two distinct real roots"} we need \\(${condition}\\): with \\(a = ${linL(v.a)}\\), \\(b = ${linL(v.b)}\\), \\(c = ${linL(v.c)}\\) this is \\(${DL} ${want === "none" ? "<" : ">"} 0\\). The critical values are \\(k = ${rl(lo)}\\) and \\(k = ${rl(hi)}\\). The quadratic in \\(k\\) is ${want === "none" ? "negative between" : "positive outside"} them, so \\(${regionL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-quadratics-discriminant",
  subject: "ial-maths",
  paper: 1,
  topic: "quadratics",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "QD3: discriminant conditions on an unknown k",
  ...pattern
});
