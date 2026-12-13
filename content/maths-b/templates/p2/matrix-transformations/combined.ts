// MT1, MT3, MT4, MT5 on Paper 2 (pattern catalogue: matrix-transformations.md).
// Easy: T₁ then T₂ (standard transformations): the single matrix (M1 order, A1) and the image of a
// point under it (B1).
// Medium: F → A under N (with an unknown k), A → D under M; F → D under P with det P given:
// k (M1 det P = det M × det N, M1 equation, A1); the image of a vertex of F under M (B1).
// Hard: as Medium, then the matrix that maps D back to F (M1 P = MN, M1 its inverse, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { REFLECTIONS, ROTATIONS, det, enlargement, inverse, matLatex, matSpec, mul, type M, type Transformation } from "../../../lib/matrices";
import { coef } from "../../../lib/equations";

type Params = { t1: number; t2: number; k: number; e: number[]; n: number[]; kk: number; px: number; py: number };

const all = (k: number): Transformation[] => [...REFLECTIONS, ...ROTATIONS, enlargement(k)];
const same = (a: M, b: M) => a.flat().join() === b.flat().join();
const br = (v: number) => (v < 0 ? `(${v})` : String(v));

export default defineTemplate<Params>({
  id: "mb2-matrix-transformations-combined",
  subject: "maths-b",
  paper: 2,
  topic: "matrix-transformations",
  specRefs: ["5F", "5G", "8L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT1, MT3, MT5: a combined transformation; an unknown from the determinant of a product; the matrix that maps back",
  pick: (rng, difficulty) => {
    const base = {
      t1: rng.int(0, 7),
      t2: rng.int(0, 7),
      k: rng.pick([-3, -2, 2, 3, 4]),
      e: [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)],
      n: [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)],
      kk: rng.int(-6, 6),
      px: rng.int(-5, 5),
      py: rng.int(-5, 5)
    };
    if (difficulty !== "hard") return base;
    // det M = ±1 and det N = ±1, built so the entries are whole: M = [[a, b], [c, (s + bc)/a]] with
    // a = ±1; N = [[k, n0], [n1, n2]] with n2 = ±1 and k = (t + n0 n1)/n2
    const a = rng.pick([1, -1]);
    const [b, c] = [rng.int(-3, 3), rng.int(-3, 3)];
    const sM = rng.pick([1, -1]);
    const n2 = rng.pick([1, -1]);
    const tN = rng.pick([1, -1]);
    return { ...base, e: [a, b, c, (sM + b * c) / a], n: [base.n[0], base.n[1], n2], kk: (tN + base.n[0] * base.n[1]) / n2 };
  },
  accept: ({ t1, t2, k, e, n, kk, px, py }, difficulty) => {
    if (px === 0 || py === 0) return false;
    if (difficulty === "easy") {
      const ts = all(k);
      return t1 !== t2 && !same(mul(ts[t2].matrix, ts[t1].matrix), [[1, 0], [0, 1]]);
    }
    const Mm: M = [[e[0], e[1]], [e[2], e[3]]];
    const dM = det(Mm);
    // N = [[kk, n0], [n1, n2]]: det N = kk·n2 − n0·n1 must not be 0; n2 ≠ 0 so k can be found
    const dN = kk * n[2] - n[0] * n[1];
    if (dM === 0 || Math.abs(dM) > 5 || n[2] === 0 || n[0] === 0 || n[1] === 0 || dN === 0 || kk === 0 || e.filter((v) => v === 0).length > 1) return false;
    if (difficulty === "hard") return [1, -1].includes(dM * dN) && Math.abs(kk) <= 12 && e.every((v) => Math.abs(v) <= 9);
    return true;
  },
  build: ({ t1, t2, k, e, n, kk, px, py }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const ts = all(k);
      const [a, b] = [ts[t1], ts[t2]];
      const N = mul(b.matrix, a.matrix);
      const wrong = mul(a.matrix, b.matrix);
      const img = mul(N, [[px], [py]]).map((r) => r[0]);
      stem = `The transformation \\(T_1\\) is ${a.words}.\nThe transformation \\(T_2\\) is ${b.words}.\nThe transformation \\(T\\) is \\(T_1\\) followed by \\(T_2\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the matrix that represents \\(T\\)",
          boxes: [{ id: "n", label: "", answer: matSpec(N), commonErrors: same(wrong, N) ? [] : [{ match: matSpec(wrong), feedback: "\\(T_1\\) is applied first, so its matrix goes on the right." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for \\(${matLatex(a.matrix)}\\) and \\(${matLatex(b.matrix)}\\)`, `M1 for \\(${matLatex(b.matrix)}${matLatex(a.matrix)}\\)`, `A1 for \\(${matLatex(N)}\\)`],
          explanation: `\\(T_1\\): \\(${matLatex(a.matrix)}\\), \\(T_2\\): \\(${matLatex(b.matrix)}\\)\n\\(T = ${matLatex(b.matrix)}${matLatex(a.matrix)} = ${matLatex(N)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the coordinates of the image of the point \\((${px}, ${py})\\) under \\(T\\)`,
          boxes: [{ id: "img", label: "", answer: { type: "tuple", items: img.map((c) => ({ type: "number" as const, value: c })) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\((${img.join(", ")})\\)`],
          explanation: `\\(${matLatex(N)}${matLatex([[px], [py]])} = ${matLatex(img.map((c) => [c]))}\\)`
        }
      );
      return { stem, parts };
    }
    const Mm: M = [[e[0], e[1]], [e[2], e[3]]];
    const Nm: M = [[kk, n[0]], [n[1], n[2]]];
    const P = mul(Mm, Nm);
    const dP = det(P);
    stem = `Triangle \\(F\\) is transformed to triangle \\(A\\) by the matrix \\(\\mathbf{N} = ${matLatex([["k", n[0]], [n[1], n[2]]])}\\), where \\(k\\) is a constant.\nTriangle \\(A\\) is transformed to triangle \\(D\\) by the matrix \\(\\mathbf{M} = ${matLatex(Mm)}\\)\nTriangle \\(F\\) is transformed to triangle \\(D\\) by the matrix \\(\\mathbf{P}\\), and the determinant of \\(\\mathbf{P}\\) is ${dP}`;
    parts.push({
      id: "a",
      label: "(a)",
      stem: "Find the value of \\(k\\)",
      boxes: [
        { id: "eq", label: "Working: an equation in \\(k\\)", answer: { type: "equation", value: `${det(Mm)}*(${n[2]}*k - ${n[0] * n[1]}) = ${dP}`, variables: ["k"] } },
        { id: "k", label: "\\(k =\\)", answer: { type: "number", value: kk } }
      ],
      rule: { kind: "final", final: "k", marks: 3, method: [{ box: "eq", marks: 2 }] },
      markScheme: [`M1 for \\(\\det \\mathbf{M} = ${det(Mm)}\\) and \\(\\det \\mathbf{N} = ${coef(n[2])}k - ${br(n[0] * n[1])}\\)`, `M1 for \\(${det(Mm)}(${coef(n[2])}k - ${br(n[0] * n[1])}) = ${dP}\\)`, `A1 for \\(k = ${kk}\\)`],
      explanation: `\\(\\mathbf{P} = \\mathbf{MN}\\), so \\(\\det \\mathbf{P} = \\det \\mathbf{M} \\times \\det \\mathbf{N}\\)\n\\(\\det \\mathbf{M} = ${det(Mm)}\\), \\(\\det \\mathbf{N} = ${coef(n[2])}k - ${br(n[0] * n[1])}\\)\n\\(${det(Mm)}(${coef(n[2])}k - ${br(n[0] * n[1])}) = ${dP}\\), so \\(${coef(n[2])}k - ${br(n[0] * n[1])} = ${dP / det(Mm)}\\) and \\(k = ${kk}\\)`
    });
    if (difficulty === "medium") {
      const img = mul(Mm, [[px], [py]]).map((r) => r[0]);
      parts.push({
        id: "b",
        label: "(b)",
        stem: `The point \\((${px}, ${py})\\) is a vertex of triangle \\(A\\). Find the coordinates of its image in triangle \\(D\\)`,
        boxes: [{ id: "img", label: "", answer: { type: "tuple", items: img.map((c) => ({ type: "number" as const, value: c })) } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\((${img.join(", ")})\\)`],
        explanation: `\\(${matLatex(Mm)}${matLatex([[px], [py]])} = ${matLatex(img.map((c) => [c]))}\\)`
      });
    } else {
      const inv = inverse(P);
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Find the matrix that maps triangle \\(D\\) onto triangle \\(F\\)",
        boxes: [
          { id: "p", label: "Working: \\(\\mathbf{P} =\\)", answer: matSpec(P) },
          { id: "inv", label: "The matrix:", answer: matSpec(inv) }
        ],
        rule: { kind: "final", final: "inv", marks: 3, method: [{ box: "p", marks: 1 }] },
        markScheme: [`M1 for \\(\\mathbf{P} = \\mathbf{MN} = ${matLatex(P)}\\)`, "M1 for the inverse of their \\(\\mathbf{P}\\)", `A1 for \\(${matLatex(inv)}\\)`],
        explanation: `With \\(k = ${kk}\\): \\(\\mathbf{P} = \\mathbf{MN} = ${matLatex(P)}\\)\n\\(D\\) to \\(F\\) undoes \\(\\mathbf{P}\\): \\(\\mathbf{P}^{-1} = ${matLatex(inv)}\\)`
      });
    }
    return { stem, parts };
  }
});
