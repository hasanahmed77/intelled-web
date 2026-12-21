// PC3: where a line meets a cubic, by algebra (pattern catalogue: polynomials-and-curve-sketching.md).
// Spec: 1F Polynomials (factorising cubics); 1G intersections of curves.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { joinTerms, polyLatex, polyMul, type Pattern } from "../../../lib/common";

/**
 * Curve y = x (x − a)(x − b) (expanded); line y = m x + c.
 * easy/hard: c = 0 (through the origin), so x = 0 is a root; medium: the line passes through
 * a given point of the curve at x = r, and c ≠ 0.
 */
type Params = { a: number; b: number; m: number; r: number };

function gcd(a: number, b: number): number { return b === 0 ? Math.abs(a) : gcd(b, a % b); }
function simplifySurd(n: number): [number, number] {
  let out = 1, rest = n;
  for (let f = 2; f * f <= rest; f++) while (rest % (f * f) === 0) { out *= f; rest /= f * f; }
  return [out, rest];
}
const cubic = (v: Params) => polyMul(polyMul([1, 0], [1, -v.a]), [1, -v.b]);
const curveAt = (v: Params, x: number) => x * (x - v.a) * (x - v.b);
/** The line: through the origin (r = 0) or through (r, curve(r)) with gradient m. */
const line = (v: Params): [number, number] => [v.m, curveAt(v, v.r) - v.m * v.r];

/** cubic − line = (x − r)(x² + p x + q); returns [p, q]. */
function quadFactor(v: Params): [number, number] {
  const [c3, c2, c1, c0] = cubic(v);
  const [m, c] = line(v);
  const d = [c3, c2, c1 - m, c0 - c]; // synthetic division by (x − r)
  const p = d[1] + v.r * d[0];
  const q = d[2] + v.r * p;
  return [p, q];
}
/** Roots of x² + p x + q as [engine text, LaTeX]. */
function quadRoots([p, q]: [number, number]): Array<[string, string]> | null {
  const D = p * p - 4 * q;
  if (D < 0) return null;
  const s = Math.round(Math.sqrt(D));
  if (s * s === D) {
    if ((-p + s) % 2 !== 0) {
      return [-1, 1].map((sg) => [`${-p + sg * s}/2`, `\\frac{${-p + sg * s}}{2}`]);
    }
    return [-1, 1].map((sg) => [`${(-p + sg * s) / 2}`, `${(-p + sg * s) / 2}`]);
  }
  const [k, r] = simplifySurd(D);
  const g = gcd(gcd(p, k), 2);
  const [a, b, d] = [-p / g, k / g, 2 / g];
  return [-1, 1].map((sg) => {
    const num = `${a === 0 ? "" : a}${sg < 0 ? (a === 0 ? "-" : " - ") : a === 0 ? "" : " + "}${b === 1 ? "" : b}\\sqrt{${r}}`;
    return [`(${a} + ${sg * b}*sqrt(${r}))/${d}`, d === 1 ? num : `\\frac{${num}}{${d}}`];
  });
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const a = rng.int(-5, 5);
    const b = rng.int(-5, 5);
    if (difficulty === "medium") return { a, b, m: rng.int(-6, 6), r: rng.pick([-3, -2, -1, 1, 2, 3]) };
    return { a, b, m: rng.int(-8, 12), r: 0 };
  },
  accept(v, difficulty) {
    if (v.a === v.b || v.a === 0 || v.b === 0 || v.m === 0) return false;
    if (difficulty === "medium" && line(v)[1] === 0) return false; // a line not through the origin
    const rs = quadRoots(quadFactor(v));
    if (!rs) return false;
    const values = [String(v.r), ...rs.map((r) => r[0])];
    if (new Set(values).size !== 3) return false; // three different points
    const surd = rs[0][0].includes("sqrt");
    if (difficulty === "hard") return surd;
    return !surd && !rs[0][0].includes("/");
  },
  build(v, difficulty) {
    const [p, q] = quadFactor(v);
    const rs = quadRoots([p, q])!;
    const [m, c] = line(v);
    const curveL = polyLatex(cubic(v));
    const lineL = joinTerms([[m, "x"], [c, ""]]);
    const [c3, c2, c1, c0] = cubic(v);
    const diff = [c3, c2, c1 - m, c0 - c];
    const quadL = polyLatex([1, p, q]);
    const factorL = v.r === 0 ? `x(${quadL})` : `(x ${v.r < 0 ? "+" : "-"} ${Math.abs(v.r)})(${quadL})`;
    const items: ExactSpec[] = [{ type: "exact", value: String(v.r) }, ...rs.map(([t]): ExactSpec => ({ type: "exact", value: t, simplestSurd: true }))];
    const given = difficulty === "medium" ? `\n\\(l\\) passes through the point \\((${v.r}, ${curveAt(v, v.r)})\\) on \\(C\\).` : "";
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${curveL}\\) and the line \\(l\\) has equation \\(y = ${lineL}\\).${given}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Showing your algebra, find the exact values of \\(x\\) at which \\(C\\) and \\(l\\) intersect${difficulty === "medium" ? ` (all three, including \\(x = ${v.r}\\))` : ""}.`,
          boxes: [
            { id: "cubic", label: "Cubic equation (all terms on one side):", answer: { type: "equation", value: `${diff[0]}*x^3 + ${diff[1]}*x^2 + ${diff[2]}*x + ${diff[3]} = 0`, variables: ["x"] } },
            { id: "quad", label: `Quadratic factor \\(= 0\\) (after taking out ${v.r === 0 ? "\\(x\\)" : `\\((x ${v.r < 0 ? "+" : "-"} ${Math.abs(v.r)})\\)`}):`, answer: { type: "equation", value: `x^2 + ${p}*x + ${q} = 0`, variables: ["x"] } },
            {
              id: "xs",
              label: "All three \\(x\\) coordinates:",
              answer: { type: "set", items },
              commonErrors: [{ match: { type: "set", items: items.slice(1) }, feedback: v.r === 0 ? "Dividing by \\(x\\) loses the root \\(x = 0\\): take \\(x\\) out as a factor instead." : `\\(x = ${v.r}\\) is also an intersection.` }]
            }
          ],
          rule: { kind: "final", final: "xs", marks: 5, method: [{ box: "cubic", marks: 1 }, { box: "quad", marks: 1 }] },
          markScheme: [
            `M1 (1 mark) for equating and collecting: \\(${polyLatex(diff)} = 0\\)`,
            `M1 (1 mark) for the factor: \\(${factorL} = 0\\)`,
            `M1 A1 A1 (5 in all) for \\(x = ${v.r}\\), \\(x = ${rs.map((r) => r[1]).join("\\), \\(x = ")}\\)${difficulty === "hard" ? " (exact, simplified surds)" : ""}`
          ],
          explanation: `Set \\(${curveL} = ${lineL}\\) and collect terms: \\(${polyLatex(diff)} = 0\\). ${v.r === 0 ? "Every term has a factor \\(x\\)" : `\\(x = ${v.r}\\) is a root (the given point), so \\((x ${v.r < 0 ? "+" : "-"} ${Math.abs(v.r)})\\) is a factor`}: \\(${factorL} = 0\\). Solving \\(${quadL} = 0\\) gives \\(x = ${rs.map((r) => r[1]).join("\\) or \\(x = ")}\\). So the \\(x\\) coordinates are \\(${v.r}\\), \\(${rs.map((r) => r[1]).join("\\) and \\(")}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-polynomials-and-curve-sketching-cubic-intersections",
  subject: "ial-maths",
  paper: 1,
  topic: "polynomials-and-curve-sketching",
  specRefs: ["1F", "1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PC3: where a line meets a cubic",
  ...pattern
});
