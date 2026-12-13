// MX3, MX4: determinants, inverses and matrix equations (pattern catalogue: matrices.md).
// Easy: the determinant (B1) and the inverse (M1 A1) of a whole-number 2 × 2 matrix with
// determinant ±1 or ±2.
// Medium: AX = C: find X = A⁻¹C (M1 the inverse, M1 A⁻¹C in that order, A1).
// Hard: a matrix with x in one entry and a given determinant: x (M1 A1), then the inverse (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { det, inverse, matLatex, matSpec, mul, type M } from "../../../lib/matrices";
import { coef } from "../../../lib/equations";

type Params = { e: number[]; c: number[]; x: number };

const sq = (e: number[]): M => [[e[0], e[1]], [e[2], e[3]]];
const br = (n: number) => (n < 0 ? `(${n})` : String(n));

export default defineTemplate<Params>({
  id: "mb1-matrices-inverse",
  subject: "maths-b",
  paper: 1,
  topic: "matrices",
  specRefs: ["5D", "5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MX3, MX4: determinant and inverse of a 2 × 2 matrix; X from AX = C; an unknown entry from the determinant",
  pick: (rng) => ({
    e: [rng.int(-6, 7), rng.int(-6, 7), rng.int(-6, 7), rng.int(-6, 7)],
    c: [rng.int(-9, 9), rng.int(-9, 9), rng.int(-9, 9), rng.int(-9, 9)],
    x: rng.int(-5, 6)
  }),
  accept: ({ e, c, x }, difficulty) => {
    if (e.filter((v) => v === 0).length > 1) return false;
    const d = det(sq(e));
    if (difficulty === "easy") return [1, -1, 2, -2, 3, -3, 4, 5].includes(d) && Math.abs(d) <= 5;
    if (difficulty === "medium") {
      // X = A⁻¹C has whole-number entries: build C = A X, so any A with det ±1..±3 and small X
      return [1, -1, 2, -2, 3, -3].includes(d) && c.filter((v) => v === 0).length <= 1;
    }
    // hard: top-left entry is x; det = x·e3 − e1·e2 must be non-zero, x ≠ 0, e3 ≠ 0
    return x !== 0 && Math.abs(e[3]) >= 2 && x * e[3] - e[1] * e[2] !== 0 && Math.abs(x * e[3] - e[1] * e[2]) <= 12;
  },
  build: ({ e, c, x }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const A = sq(e);
      const d = det(A);
      const inv = inverse(A);
      stem = `\\(\\mathbf{A} = ${matLatex(A)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the determinant of \\(\\mathbf{A}\\)",
          boxes: [{ id: "d", label: "", answer: { type: "number", value: d }, commonErrors: e[0] * e[3] + e[1] * e[2] === d ? [] : [{ match: { type: "number", value: e[0] * e[3] + e[1] * e[2] }, feedback: "The determinant of \\(\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}\\) is \\(ad - bc\\): subtract, don't add." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${d}`],
          explanation: `\\(${br(e[0])} \\times ${br(e[3])} - ${br(e[1])} \\times ${br(e[2])} = ${d}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(\\mathbf{A}^{-1}\\)",
          boxes: [{ id: "inv", label: "", answer: matSpec(inv) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${matLatex([[e[3], -e[1]], [-e[2], e[0]]])}\\) or dividing by ${d}`, `A1 for \\(${matLatex(inv)}\\)`],
          explanation: `Swap the leading diagonal, change the signs of the other two entries, and divide by the determinant ${d}:\n\\(\\mathbf{A}^{-1} = ${d === 1 ? "" : `\\frac{1}{${d}}`}${matLatex([[e[3], -e[1]], [-e[2], e[0]]])} = ${matLatex(inv)}\\)`
        }
      );
    } else if (difficulty === "medium") {
      const A = sq(e);
      const X = [[c[0] % 5, c[1] % 5], [c[2] % 5, c[3] % 5]].map((r) => r.map((v) => v + 0));
      const C = mul(A, X);
      const inv = inverse(A);
      stem = `\\(\\mathbf{A} = ${matLatex(A)}\\) and \\(\\mathbf{C} = ${matLatex(C)}\\)\n\\(\\mathbf{X}\\) is a \\(2 \\times 2\\) matrix such that \\(\\mathbf{AX} = \\mathbf{C}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the matrix \\(\\mathbf{X}\\). Show your working.",
        boxes: [
          { id: "inv", label: "Working: \\(\\mathbf{A}^{-1} =\\)", answer: matSpec(inv) },
          { id: "x", label: "\\(\\mathbf{X} =\\)", answer: matSpec(X), commonErrors: (() => { const w = mul(C, inv.map((r) => r.map(([p, q]) => p / q))); return w.flat().every((v) => Number.isInteger(v)) && w.flat().join() !== X.flat().join() ? [{ match: matSpec(w), feedback: "\\(\\mathbf{X} = \\mathbf{A}^{-1}\\mathbf{C}\\): the inverse goes on the left, because \\(\\mathbf{A}\\) is on the left of \\(\\mathbf{X}\\)." }] : []; })() }
        ],
        rule: { kind: "final", final: "x", marks: 3, method: [{ box: "inv", marks: 1 }] },
        markScheme: [`M1 for \\(\\mathbf{A}^{-1} = ${matLatex(inv)}\\)`, "M1 for \\(\\mathbf{X} = \\mathbf{A}^{-1}\\mathbf{C}\\) (inverse on the left)", `A1 for \\(${matLatex(X)}\\)`],
        explanation: `\\(\\det \\mathbf{A} = ${det(A)}\\), so \\(\\mathbf{A}^{-1} = ${matLatex(inv)}\\)\nMultiply both sides of \\(\\mathbf{AX} = \\mathbf{C}\\) on the left by \\(\\mathbf{A}^{-1}\\): \\(\\mathbf{X} = \\mathbf{A}^{-1}\\mathbf{C} = ${matLatex(X)}\\)`
      });
    } else {
      const A: M = [[x, e[1]], [e[2], e[3]]];
      const d = det(A);
      const inv = inverse(A);
      stem = `\\(\\mathbf{B} = ${matLatex([["x", e[1]], [e[2], e[3]]])}\\), where \\(x\\) is a constant.\nThe determinant of \\(\\mathbf{B}\\) is ${d}`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(x\\)",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "number", value: x } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${coef(e[3])}x - ${br(e[1] * e[2])} = ${d}\\) (oe)`, `A1 for \\(x = ${x}\\)`],
          explanation: `\\(${coef(e[3])}x - ${br(e[1])} \\times ${br(e[2])} = ${d}\\)\n\\(${coef(e[3])}x = ${d + e[1] * e[2]}\\), so \\(x = ${x}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(\\mathbf{B}^{-1}\\)",
          boxes: [{ id: "inv", label: "", answer: matSpec(inv) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{1}{${d}}${matLatex([[e[3], -e[1]], [-e[2], x]])}\\) (oe)`, `A1 for \\(${matLatex(inv)}\\)`],
          explanation: `\\(\\mathbf{B}^{-1} = \\frac{1}{${d}}${matLatex([[e[3], -e[1]], [-e[2], x]])} = ${matLatex(inv)}\\)`
        }
      );
    }
    return { stem, parts };
  }
});
