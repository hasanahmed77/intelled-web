// EQ3: form and solve a linear equation from a shape (pattern catalogue: equations.md;
// May 2026 P1R Q6). M1 a correct equation (working box: any correct form), M1 isolating x, A1
// (a correct x gets all 3).
// Easy: perimeter of a rectangle. Medium: the angles of a triangle or a quadrilateral.
// Hard: the area of a trapezium.
import { defineTemplate } from "@/features/content/template";
import { polyLatex, polyValue } from "../../../lib/algebra";

type Params = { x: number; a: number; b: number; c: number; d: number; e: number; f: number; h: number; quad: boolean };

const side = (a: number, b: number) => `(${polyLatex([a, b])})`;

export default defineTemplate<Params>({
  id: "mb1-equations-linear-context",
  subject: "maths-b",
  paper: 1,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ3: form and solve a linear equation from a perimeter, angles or an area",
  pick: (rng) => ({
    x: rng.int(3, 25),
    a: rng.int(1, 4),
    b: rng.int(-6, 12),
    c: rng.int(1, 4),
    d: rng.int(-6, 12),
    e: rng.int(1, 5),
    f: rng.int(-10, 20),
    h: rng.pick([4, 6, 8, 10]),
    quad: rng.bool()
  }),
  accept: ({ x, a, b, c, d, e, f, h }, difficulty) => {
    if (b === 0 || d === 0) return false;
    const s1 = a * x + b;
    const s2 = c * x + d;
    if (s1 <= 0 || s2 <= 0) return false;
    if (difficulty === "easy") return s1 !== s2 && x <= 15;
    if (difficulty === "medium") {
      const s3 = e * x + f;
      return f !== 0 && s3 > 0 && s1 > 0 && x >= 5 && new Set([s1, s2, s3]).size === 3 && s1 < 170 && s2 < 170 && s3 < 170;
    }
    return s1 !== s2 && h % 2 === 0 && x <= 14 && !(a === 1 && b === 10 && h === 5);
  },
  build: ({ x, a, b, c, d, e, f, h, quad }, difficulty) => {
    const s1 = a * x + b;
    const s2 = c * x + d;
    let stem: string;
    let eqValue: string;
    let eqLatex: string;
    let coef: number;
    let rhs: number;
    if (difficulty === "easy") {
      const P = 2 * (s1 + s2);
      stem = `A rectangle has length \\(${side(a, b).slice(1, -1)}\\) cm and width \\(${side(c, d).slice(1, -1)}\\) cm.\nThe perimeter of the rectangle is ${P} cm.\nFind the value of \\(x\\).`;
      eqLatex = `2${side(a, b)} + 2${side(c, d)} = ${P}`;
      eqValue = `2*(${polyValue([a, b])}) + 2*(${polyValue([c, d])}) = ${P}`;
      coef = 2 * (a + c);
      rhs = P - 2 * (b + d);
    } else if (difficulty === "medium") {
      const s3 = e * x + f;
      if (quad) {
        const s4 = 360 - s1 - s2 - s3;
        stem = `The angles of a quadrilateral are \\(${polyLatex([a, b])}\\)°, \\(${polyLatex([c, d])}\\)°, \\(${polyLatex([e, f])}\\)° and ${s4}°.\nFind the value of \\(x\\).`;
        eqLatex = `${polyLatex([a, b])} + ${polyLatex([c, d])} + ${polyLatex([e, f])} + ${s4} = 360`;
        eqValue = `${polyValue([a, b])} + ${polyValue([c, d])} + ${polyValue([e, f])} + ${s4} = 360`;
        coef = a + c + e;
        rhs = 360 - s4 - b - d - f;
      } else {
        const s3b = 180 - s1 - s2;
        stem = `The angles of a triangle are \\(${polyLatex([a, b])}\\)°, \\(${polyLatex([c, d])}\\)° and ${s3b}°.\nFind the value of \\(x\\).`;
        eqLatex = `${polyLatex([a, b])} + ${polyLatex([c, d])} + ${s3b} = 180`;
        eqValue = `${polyValue([a, b])} + ${polyValue([c, d])} + ${s3b} = 180`;
        coef = a + c;
        rhs = 180 - s3b - b - d;
      }
    } else {
      const A = ((s1 + s2) * h) / 2;
      stem = `A trapezium has parallel sides of length \\(${polyLatex([a, b])}\\) cm and \\(${polyLatex([c, d])}\\) cm.\nThe perpendicular distance between the parallel sides is ${h} cm.\nThe area of the trapezium is ${A} cm².\nFind the value of \\(x\\).`;
      eqLatex = `\\frac{1}{2}(${polyLatex([a + c, b + d])}) \\times ${h} = ${A}`;
      eqValue = `1/2*(${polyValue([a, b])} + ${polyValue([c, d])})*${h} = ${A}`;
      coef = ((a + c) * h) / 2;
      rhs = A - ((b + d) * h) / 2;
    }
    // forgetting the ½ in the trapezium area: (sum of parallel sides) × h = A
    const noHalf = difficulty === "hard" ? (((s1 + s2) * h) / 2 - (b + d) * h) / ((a + c) * h) : NaN;
    const commonErrors =
      difficulty === "hard"
        ? [{ match: { type: "number" as const, value: noHalf }, feedback: "The area of a trapezium is half the sum of the parallel sides times the height. Did you forget the \\(\\frac{1}{2}\\)?" }].filter(
            (ce) => ce.match.value !== x && Number.isFinite(ce.match.value)
          )
        : undefined;
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: eqValue, variables: ["x"] } },
            { id: "ans", label: "\\(x =\\)", answer: { type: "number", value: x }, commonErrors: commonErrors?.length ? commonErrors : undefined }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for a correct equation, e.g. \\(${eqLatex}\\)`, `M1 for isolating \\(x\\): \\(${coef}x = ${rhs}\\)`, `A1 for \\(x = ${x}\\)`],
          explanation: `\\(${eqLatex}\\)\nSimplify: \\(${coef}x = ${rhs}\\)\n\\(x = ${x}\\)`
        }
      ]
    };
  }
});
