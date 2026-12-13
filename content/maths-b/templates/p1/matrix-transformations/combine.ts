// MT1, MT3, MT4: the matrix of a transformation, combinations and the inverse (pattern catalogue:
// matrix-transformations.md).
// Easy: the matrix of a described transformation (B2), then the image of a point (B1).
// Medium: shape A → B by T₁, B → C by T₂; the matrix of the single transformation A → C (M1 the
// order T₂T₁, A1).
// Hard: A → B under M, B → C under N (numbers); the matrix P that maps C back to A:
// P = (NM)⁻¹ (M1 NM, M1 inverse, A1). M has determinant ±1 or ±2 and N ±1, so P has whole or half entries.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { REFLECTIONS, ROTATIONS, enlargement, inverse, matLatex, matSpec, mul, type M, type Transformation } from "../../../lib/matrices";

type Params = { t1: number; t2: number; k: number; px: number; py: number; e: number[]; f: number[]; shape: number };

const SHAPES = ["triangle", "quadrilateral", "shape"];
const all = (k: number): Transformation[] => [...REFLECTIONS, ...ROTATIONS, enlargement(k)];
/** [a, b, c, d] with a = ±1 and ad − bc = det: d = (det + bc)/a is always whole. */
const unimodular = (a: number, b: number, c: number, det: number) => [a, b, c, (det + b * c) / a];
const same = (a: M, b: M) => a.flat().join() === b.flat().join();

export default defineTemplate<Params>({
  id: "mb1-matrix-transformations-combine",
  subject: "maths-b",
  paper: 1,
  topic: "matrix-transformations",
  specRefs: ["5F", "5G", "8L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT1, MT3, MT4: the matrix of a transformation, the matrix of a combination, the matrix that maps back",
  pick: (rng, difficulty) => ({
    t1: rng.int(0, 7),
    t2: rng.int(0, 7),
    k: rng.pick([-3, -2, 2, 3, 4, 5]),
    px: rng.int(-6, 6),
    py: rng.int(-6, 6),
    e: difficulty === "hard" ? unimodular(rng.pick([1, -1]), rng.int(-3, 3), rng.int(-3, 3), rng.pick([1, -1, 2, -2])) : [0, 0, 0, 0],
    f: difficulty === "hard" ? unimodular(rng.pick([1, -1]), rng.int(-3, 3), rng.int(-3, 3), rng.pick([1, -1])) : [0, 0, 0, 0],
    shape: rng.int(0, SHAPES.length - 1)
  }),
  accept: ({ t1, t2, px, py, e, f, k }, difficulty) => {
    if (difficulty === "easy") return px !== 0 && py !== 0 && px !== py && px !== -py;
    if (difficulty === "medium") {
      const ts = all(k);
      // two different transformations; the combination is not the identity
      return t1 !== t2 && !same(mul(ts[t2].matrix, ts[t1].matrix), [[1, 0], [0, 1]]);
    }
    const Mm: M = [[e[0], e[1]], [e[2], e[3]]];
    const Nm: M = [[f[0], f[1]], [f[2], f[3]]];
    const d1 = Mm[0][0] * Mm[1][1] - Mm[0][1] * Mm[1][0];
    const d2 = Nm[0][0] * Nm[1][1] - Nm[0][1] * Nm[1][0];
    // determinants ±1 or ±2 (built by unimodular), small entries, and neither matrix is diagonal
    return [1, -1, 2, -2].includes(d1) && [1, -1].includes(d2) && [...e, ...f].every((v) => Math.abs(v) <= 7) && !same(Mm, Nm) && e[1] !== 0 && f[1] !== 0 && e[2] !== 0 && f[2] !== 0;
  },
  build: ({ t1, t2, k, px, py, e, f, shape }, difficulty) => {
    const ts = all(k);
    const name = SHAPES[shape];
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const t = ts[t1];
      const img = mul(t.matrix, [[px], [py]]);
      const wrong: M = [[t.matrix[0][0], t.matrix[1][0]], [t.matrix[0][1], t.matrix[1][1]]];
      stem = `The transformation \\(T\\) is ${t.words}.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the matrix that represents \\(T\\)",
          boxes: [{ id: "m", label: "", answer: matSpec(t.matrix), commonErrors: same(wrong, t.matrix) ? [] : [{ match: matSpec(wrong), feedback: "The images of \\((1, 0)\\) and \\((0, 1)\\) are the columns of the matrix, not the rows." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${matLatex(t.matrix)}\\) (B1 for one column correct)`],
          explanation: `\\(T\\) sends \\((1, 0)\\) to \\((${t.matrix[0][0]}, ${t.matrix[1][0]})\\) and \\((0, 1)\\) to \\((${t.matrix[0][1]}, ${t.matrix[1][1]})\\); these are the columns:\n\\(${matLatex(t.matrix)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the coordinates of the image of the point \\((${px}, ${py})\\) under \\(T\\)`,
          boxes: [{ id: "img", label: "", answer: { type: "tuple", items: [{ type: "number", value: img[0][0] }, { type: "number", value: img[1][0] }] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\((${img[0][0]}, ${img[1][0]})\\)`],
          explanation: `\\(${matLatex(t.matrix)}${matLatex([[px], [py]])} = ${matLatex(img)}\\), so the image is \\((${img[0][0]}, ${img[1][0]})\\)`
        }
      );
    } else if (difficulty === "medium") {
      const [a, b] = [ts[t1], ts[t2]];
      const N = mul(b.matrix, a.matrix);
      const wrong = mul(a.matrix, b.matrix);
      stem = `${name[0].toUpperCase()}${name.slice(1)} \\(A\\) is mapped onto ${name} \\(B\\) by ${a.words}.\nThen \\(B\\) is mapped onto ${name} \\(C\\) by ${b.words}.\nA single matrix \\(\\mathbf{N}\\) maps \\(A\\) directly onto \\(C\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the matrix \\(\\mathbf{N}\\). Show your working.",
        boxes: [{ id: "n", label: "\\(\\mathbf{N} =\\)", answer: matSpec(N), commonErrors: same(wrong, N) ? [] : [{ match: matSpec(wrong), feedback: "The first transformation goes on the right: \\(\\mathbf{N}\\) is (second matrix) × (first matrix)." }] }],
        rule: { kind: "all", marks: 3 },
        markScheme: [`M1 for \\(${matLatex(a.matrix)}\\) or \\(${matLatex(b.matrix)}\\)`, `M1 for \\(${matLatex(b.matrix)}${matLatex(a.matrix)}\\) (the second on the left)`, `A1 for \\(${matLatex(N)}\\)`],
        explanation: `First matrix \\(${matLatex(a.matrix)}\\), second matrix \\(${matLatex(b.matrix)}\\)\nThe first transformation is applied first, so it goes on the right:\n\\(\\mathbf{N} = ${matLatex(b.matrix)}${matLatex(a.matrix)} = ${matLatex(N)}\\)`
      });
    } else {
      const Mm: M = [[e[0], e[1]], [e[2], e[3]]];
      const Nm: M = [[f[0], f[1]], [f[2], f[3]]];
      const NM = mul(Nm, Mm);
      const P = inverse(NM);
      stem = `${name[0].toUpperCase()}${name.slice(1)} \\(A\\) is transformed to ${name} \\(B\\) by the matrix \\(\\mathbf{M} = ${matLatex(Mm)}\\)\n${name[0].toUpperCase()}${name.slice(1)} \\(B\\) is transformed to ${name} \\(C\\) by the matrix \\(\\mathbf{N} = ${matLatex(Nm)}\\)\n${name[0].toUpperCase()}${name.slice(1)} \\(C\\) is transformed to ${name} \\(A\\) by the matrix \\(\\mathbf{P}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the matrix \\(\\mathbf{P}\\). Show your working.",
        boxes: [
          { id: "nm", label: "Working: the matrix that maps \\(A\\) to \\(C\\)", answer: matSpec(NM) },
          { id: "p", label: "\\(\\mathbf{P} =\\)", answer: matSpec(P) }
        ],
        rule: { kind: "final", final: "p", marks: 3, method: [{ box: "nm", marks: 1 }] },
        markScheme: [`M1 for \\(\\mathbf{NM} = ${matLatex(NM)}\\)`, "M1 for the inverse of their \\(\\mathbf{NM}\\)", `A1 for \\(${matLatex(P)}\\)`],
        explanation: `\\(A\\) to \\(C\\) is \\(\\mathbf{M}\\) then \\(\\mathbf{N}\\): \\(\\mathbf{NM} = ${matLatex(NM)}\\)\n\\(\\mathbf{P}\\) undoes this, so \\(\\mathbf{P} = (\\mathbf{NM})^{-1} = ${matLatex(P)}\\)`
      });
    }
    return { stem, parts };
  }
});
