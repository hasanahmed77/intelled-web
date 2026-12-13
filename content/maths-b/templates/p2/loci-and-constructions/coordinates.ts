// LC2, LC4 on Paper 2: loci with coordinates (pattern catalogue: loci-and-constructions.md).
// Easy: the locus of points the same distance from A and B is the perpendicular bisector of AB:
// its midpoint (B1), gradient (B1) and equation (M1 A1).
// Medium: the point on the x-axis (or y-axis) the same distance from A and B (M1 equation, A1), and
// that distance to 3 s.f. (B1).
// Hard: the locus of points r units from A as an equation (B1), and where it crosses the y-axis
// (M1 substitute x = 0, A1 both, 3 s.f.).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { a: number[]; b: number[]; r: number; axis: number };

const fmt = (v: number) => String(Number(v.toPrecision(10)));
const br = (v: number) => (v < 0 ? `(${v})` : String(v));
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (n: number, d: number) => {
  const g = gcd(n, d) * Math.sign(d);
  const [p, q] = [n / g, d / g];
  return q === 1 ? String(p) : `${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}`;
};
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb2-loci-and-constructions-coordinates",
  subject: "maths-b",
  paper: 2,
  topic: "loci-and-constructions",
  specRefs: ["6M", "6N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LC2, LC4: loci described with coordinates: the perpendicular bisector, equidistant points on an axis, a circle",
  pick: (rng) => ({ a: [rng.int(-6, 6), rng.int(-6, 6)], b: [rng.int(-6, 8), rng.int(-6, 8)], r: rng.int(3, 9), axis: rng.int(0, 1) }),
  accept: ({ a, b, r }, difficulty) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    if (dx === 0 || dy === 0 || (dx + dy) % 2 !== 0 || Math.abs(dx) % 2 !== 0) return false;
    if (difficulty === "hard") return r > Math.abs(a[0]) + 1;
    return true;
  },
  build: ({ a, b, r, axis }, difficulty) => {
    const parts: QuestionPart[] = [];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let stem = `\\(A\\) is the point \\((${a[0]}, ${a[1]})\\) and \\(B\\) is the point \\((${b[0]}, ${b[1]})\\)`;
    if (difficulty === "easy") {
      // perpendicular gradient −dx/dy; line y − My = m(x − Mx) → dy·y = −dx·x + (dx·Mx + dy·My)
      const c = dx * M[0] + dy * M[1];
      const m = frac(-dx, dy);
      // y = mx + c written properly: no "1x", no "+ -3"
      const mx = -dx / dy === 1 ? "x" : -dx / dy === -1 ? "-x" : `${m}x`;
      const line = `y = ${mx}${c === 0 ? "" : c / dy > 0 ? ` + ${frac(c, dy)}` : ` - ${frac(-c, dy)}`}`;
      stem += `\nThe locus \\(L\\) is the set of points that are the same distance from \\(A\\) as from \\(B\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the coordinates of the midpoint of \\(AB\\)",
          boxes: [{ id: "m", label: "", answer: { type: "tuple", items: M.map((v) => ({ type: "number" as const, value: v })) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\((${fmt(M[0])}, ${fmt(M[1])})\\)`],
          explanation: `\\(\\left(\\frac{${a[0]} + ${br(b[0])}}{2}, \\frac{${a[1]} + ${br(b[1])}}{2}\\right) = (${fmt(M[0])}, ${fmt(M[1])})\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find an equation of \\(L\\)",
          boxes: [
            { id: "g", label: "Working: the gradient of \\(L\\)", answer: { type: "number", value: -dx / dy } },
            { id: "eq", label: "Equation:", answer: { type: "equation", value: `${dy}*y = ${-dx}*x + ${c}`, variables: ["x", "y"] } }
          ],
          rule: { kind: "final", final: "eq", marks: 3, method: [{ box: "g", marks: 1 }] },
          markScheme: [`M1 for the gradient of \\(AB\\), \\(${frac(dy, dx)}\\), and the perpendicular gradient \\(${m}\\)`, `M1 for a line through \\((${fmt(M[0])}, ${fmt(M[1])})\\) with their perpendicular gradient`, `A1 for \\(${line}\\) (oe)`],
          explanation: `Points the same distance from \\(A\\) and \\(B\\) lie on the perpendicular bisector of \\(AB\\).\nGradient of \\(AB = ${frac(dy, dx)}\\), so the gradient of \\(L\\) is \\(${m}\\)\n\\(L\\) goes through the midpoint \\((${fmt(M[0])}, ${fmt(M[1])})\\): \\(${line}\\)`
        }
      );
      return { stem, parts };
    }
    if (difficulty === "medium") {
      // on the x-axis (axis 0): (x − a0)² + a1² = (x − b0)² + b1² → x = (b0² + b1² − a0² − a1²) / (2(b0 − a0))
      const sq = b[0] ** 2 + b[1] ** 2 - a[0] ** 2 - a[1] ** 2;
      const onX = axis === 0;
      const v = onX ? sq / (2 * dx) : sq / (2 * dy);
      const P = onX ? [v, 0] : [0, v];
      const d = Math.hypot(P[0] - a[0], P[1] - a[1]);
      const name = onX ? "x" : "y";
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `The point \\(P\\) is on the \\(${name}\\)-axis and is the same distance from \\(A\\) as from \\(B\\). Find the coordinates of \\(P\\)`,
          boxes: [
            { id: "eq", label: `Working: an equation in \\(${name}\\)`, answer: { type: "equation", value: onX ? `(x - ${br(a[0])})^2 + ${a[1] ** 2} = (x - ${br(b[0])})^2 + ${b[1] ** 2}` : `${a[0] ** 2} + (y - ${br(a[1])})^2 = ${b[0] ** 2} + (y - ${br(b[1])})^2`, variables: [name] } },
            { id: "p", label: "\\(P =\\)", answer: { type: "tuple", items: P.map((c) => ({ type: "number" as const, value: c })) } }
          ],
          rule: { kind: "final", final: "p", marks: 3, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for \\(PA^{2} = PB^{2}\\) with \\(P = ${onX ? "(x, 0)" : "(0, y)"}\\)`, `M1 for a linear equation in \\(${name}\\)`, `A1 for \\((${fmt(P[0])}, ${fmt(P[1])})\\)`],
          explanation: onX
            ? `Let \\(P = (x, 0)\\). \\(PA^{2} = PB^{2}\\): \\((x - ${br(a[0])})^{2} + ${br(a[1])}^{2} = (x - ${br(b[0])})^{2} + ${br(b[1])}^{2}\\)\nThe \\(x^{2}\\) terms cancel: \\(${2 * dx}x = ${sq}\\), so \\(x = ${fmt(v)}\\)`
            : `Let \\(P = (0, y)\\). \\(PA^{2} = PB^{2}\\): \\(${br(a[0])}^{2} + (y - ${br(a[1])})^{2} = ${br(b[0])}^{2} + (y - ${br(b[1])})^{2}\\)\nThe \\(y^{2}\\) terms cancel: \\(${2 * dy}y = ${sq}\\), so \\(y = ${fmt(v)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the distance \\(PA\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "d", label: "", answer: three(d) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for awrt ${s3(d)} (ft their \\(P\\))`],
          explanation: `\\(PA = \\sqrt{(${fmt(P[0])} - ${br(a[0])})^{2} + (${fmt(P[1])} - ${br(a[1])})^{2}} = ${s3(d)}\\)`
        }
      );
      return { stem, parts };
    }
    // hard: circle centre A radius r; crosses the y-axis where a0² + (y − a1)² = r²
    const h = Math.sqrt(r * r - a[0] ** 2);
    const ys = [a[1] - h, a[1] + h];
    stem = `\\(A\\) is the point \\((${a[0]}, ${a[1]})\\)\nThe locus \\(C\\) is the set of points that are ${r} units from \\(A\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Write down an equation of \\(C\\)",
        boxes: [{ id: "eq", label: "", answer: { type: "equation", value: `(x - ${br(a[0])})^2 + (y - ${br(a[1])})^2 = ${r * r}`, variables: ["x", "y"] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\((x - ${br(a[0])})^{2} + (y - ${br(a[1])})^{2} = ${r * r}\\) (oe)`],
        explanation: `Every point \\((x, y)\\) on \\(C\\) is ${r} units from \\(A\\): by Pythagoras, \\((x - ${br(a[0])})^{2} + (y - ${br(a[1])})^{2} = ${r}^{2}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "\\(C\\) crosses the \\(y\\)-axis at two points. Find their \\(y\\)-coordinates, giving your answers to 3 significant figures.",
        boxes: [{ id: "ys", label: "", answer: { type: "set", items: ys.map(three) } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${br(a[0])}^{2} + (y - ${br(a[1])})^{2} = ${r * r}\\)`, `A1 for awrt ${ys.map(s3).join(" and ")}`],
        explanation: `On the \\(y\\)-axis \\(x = 0\\): \\(${a[0] ** 2} + (y - ${br(a[1])})^{2} = ${r * r}\\)\n\\(y - ${br(a[1])} = \\pm\\sqrt{${r * r - a[0] ** 2}}\\), so \\(y = ${ys.map(s3).join("\\) or \\(")}\\)`
      }
    );
    return { stem, parts };
  }
});
