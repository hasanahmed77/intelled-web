// V1, V3, V4 on Paper 1 (pattern catalogue: vectors.md).
// Easy: column vectors p and q: hp + kq (M1 A1) and the magnitude of p + q, exact (M1 A1).
// Medium: OA = ka, OB = lb, P on AB with AP : PB = m : n: AB (B1) and OP (M1 A1) in terms of a and b.
// Hard: quadrilateral OABC with OA, OC and AB given; P on CB with CP : PB = m : n: CB (M1 A1),
// OP (M1 A1), then X with OX = ca + yb parallel to OP: y (M1 working, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";
import { matLatex, matSpec } from "../../../lib/matrices";
import { gcd } from "../../../lib/number";
import { simplifyRoot } from "../../../lib/surds";
import { comboExpr, comboTex, q, qadd, qdiv, qmul, qnum, qsub, qTex, qText, type Combo, type Q } from "../../../lib/vectors";

type Params = { x1: number; y1: number; x2: number; y2: number; h: number; k: number; m: number; n: number; r: number; s: number };

const expr = (c: Combo) => ({ type: "expression" as const, value: comboExpr(c), variables: ["a", "b"] });
const vec = (name: string) => `\\overrightarrow{${name}}`;
const nz = (v: number) => v !== 0;

/** Hard-level geometry: OA = x1·a, OC = x2·b, AB = r·a + s·b, CP : PB = m : n. */
function hard({ x1, x2, r, s, m, n }: Params) {
  const cb: Combo = [[q(x1 + r), "a"], [q(s - x2), "b"]];
  const t = q(m, m + n);
  const u: Q = qmul(t, q(x1 + r));
  const v: Q = qadd(q(x2), qmul(t, q(s - x2)));
  // X: OX = c·a + y·b parallel to OP, with c and y whole numbers
  const [un, ud] = u;
  const [vn, vd] = v;
  const g = gcd(Math.abs(un * vd), Math.abs(ud * vn)) || 1;
  const c = (un * vd) / g;
  const y = (ud * vn) / g;
  const factor = qdiv(q(c), u);
  return { cb, u, v, c, y, factor };
}

/** Screen-free positions: a = (1, 0), b = (0.35, 1). */
const posA = (ka: number, kb: number): Vec => [ka + 0.35 * kb, kb];
const cross = (o: Vec, p: Vec, r: Vec) => (p[0] - o[0]) * (r[1] - o[1]) - (p[1] - o[1]) * (r[0] - o[0]);

export default defineTemplate<Params>({
  id: "mb1-vectors-geometry",
  subject: "maths-b",
  paper: 1,
  topic: "vectors",
  specRefs: ["8A", "8B", "8C", "8D", "8E", "8F", "8G", "8H", "8I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "V1, V3, V4: column vectors and magnitude, vectors along paths in terms of a and b, points dividing a line in a ratio, parallel vectors",
  pick: (rng, difficulty) =>
    difficulty === "easy"
      ? { x1: rng.int(-6, 6), y1: rng.int(-6, 6), x2: rng.int(-6, 6), y2: rng.int(-6, 6), h: rng.int(2, 4), k: rng.pick([-3, -2, -1, 2, 3]), m: 1, n: 1, r: 0, s: 0 }
      : { x1: rng.int(1, 4), y1: 0, x2: rng.int(1, 4), y2: 0, h: 0, k: 0, m: rng.int(1, 5), n: rng.int(1, 5), r: rng.int(-1, 3), s: rng.int(1, 4) },
  accept: (p, difficulty) => {
    const { x1, y1, x2, y2, m, n, r, s } = p;
    if (difficulty === "easy") return [x1, y1, x2, y2].every(nz) && (x1 + x2 !== 0 || y1 + y2 !== 0) && x1 * y2 !== x2 * y1;
    if (gcd(m, n) !== 1) return false;
    if (difficulty === "medium") return true;
    if (m === n || x1 + r === 0 || s === x2) return false;
    const O: Vec = [0, 0];
    const A = posA(x1, 0);
    const B = posA(x1 + r, s);
    const C = posA(0, x2);
    if (![cross(O, A, B), cross(A, B, C), cross(B, C, O), cross(C, O, A)].every((z) => z > 0.3)) return false;
    const { u, v, c, y } = hard(p);
    return u[0] !== 0 && v[0] !== 0 && Math.abs(c) <= 30 && Math.abs(y) <= 30 && Math.abs(c) !== 1;
  },
  build: (p, difficulty) => {
    const { x1, y1, x2, y2, h, k, m, n, r, s } = p;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const res = [h * x1 + k * x2, h * y1 + k * y2];
      const sum = [x1 + x2, y1 + y2];
      const sq = sum[0] ** 2 + sum[1] ** 2;
      const root = simplifyRoot(sq);
      const mag = root.m === 1 ? { type: "number" as const, value: root.k } : { type: "exact" as const, value: `√${sq}` };
      const magTex = root.m === 1 ? `${root.k}` : `\\sqrt{${sq}}${root.k > 1 ? ` = ${root.k}\\sqrt{${root.m}}` : ""}`;
      const kTex = k === -1 ? "-" : k === 1 ? "" : `${k}`;
      const stem = `\\(\\mathbf{p} = ${matLatex([[x1], [y1]])}\\) and \\(\\mathbf{q} = ${matLatex([[x2], [y2]])}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${h}\\mathbf{p} ${k < 0 ? "-" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}\\mathbf{q}\\) as a column vector.`,
          boxes: [{ id: "v", label: "", answer: matSpec([[res[0]], [res[1]]]) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${matLatex([[h * x1], [h * y1]])}\\) or \\(${matLatex([[k * x2], [k * y2]])}\\) seen`, `A1 for \\(${matLatex([[res[0]], [res[1]]])}\\)`],
          explanation: `\\(${h}\\mathbf{p} = ${matLatex([[h * x1], [h * y1]])}\\), \\(${kTex}\\mathbf{q} = ${matLatex([[k * x2], [k * y2]])}\\)\nAdd the components: \\(${matLatex([[res[0]], [res[1]]])}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the magnitude of \\(\\mathbf{p} + \\mathbf{q}\\). Give your answer as an exact value.",
          boxes: [{ id: "mag", label: "\\(|\\mathbf{p} + \\mathbf{q}| =\\)", answer: mag }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\mathbf{p} + \\mathbf{q} = ${matLatex([[sum[0]], [sum[1]]])}\\) and \\(\\sqrt{(${sum[0]})^{2} + (${sum[1]})^{2}}\\)`, `A1 for \\(${magTex}\\)`],
          explanation: `\\(\\mathbf{p} + \\mathbf{q} = ${matLatex([[sum[0]], [sum[1]]])}\\)\n\\(|\\mathbf{p} + \\mathbf{q}| = \\sqrt{(${sum[0]})^{2} + (${sum[1]})^{2}} = ${magTex}\\)`
        }
      );
      return { stem, parts };
    }
    if (difficulty === "medium") {
      // OA = x1·a, OB = x2·b, AP : PB = m : n
      const t = q(m, m + n);
      const ab: Combo = [[q(-x1), "a"], [q(x2), "b"]];
      const op: Combo = [[qmul(q(x1), q(n, m + n)), "a"], [qmul(q(x2), t), "b"]];
      const wrongT = q(m, n);
      const wrong: Combo = [[qsub(q(x1), qmul(q(x1), wrongT)), "a"], [qmul(q(x2), wrongT), "b"]];
      const pts: Record<string, Vec> = { O: [0, 0], A: [6, 0], B: [2, 4] };
      pts.P = [6 + (qnum(t) * (2 - 6)), qnum(t) * 4];
      const svg = renderFigure({ points: pts, polygons: [["O", "A", "B"]] });
      const kTex = (c: number, l: string) => `${c === 1 ? "" : c}\\mathbf{${l}}`;
      const stem = `\\(OAB\\) is a triangle.\n\\(${vec("OA")} = ${kTex(x1, "a")}\\) and \\(${vec("OB")} = ${kTex(x2, "b")}\\)\n\\(P\\) is the point on \\(AB\\) such that \\(AP : PB = ${m} : ${n}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${vec("AB")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\)`,
          boxes: [{ id: "ab", label: `\\(${vec("AB")} =\\)`, answer: expr(ab), commonErrors: [{ match: expr([[q(x1), "a"], [q(-x2), "b"]]), feedback: `That is \\(${vec("BA")}\\): \\(${vec("AB")} = ${vec("AO")} + ${vec("OB")}\\).` }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${comboTex(ab)}\\)`],
          explanation: `\\(${vec("AB")} = ${vec("AO")} + ${vec("OB")} = ${comboTex(ab)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(${vec("OP")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\). Give your answer in its simplest form.`,
          boxes: [{ id: "op", label: `\\(${vec("OP")} =\\)`, answer: expr(op), commonErrors: m === n ? [] : [{ match: expr(wrong), feedback: `\\(AP\\) is \\(\\frac{${m}}{${m + n}}\\) of \\(AB\\), not \\(\\frac{${m}}{${n}}\\).` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${vec("OA")} + \\frac{${m}}{${m + n}}${vec("AB")}\\)`, `A1 for \\(${comboTex(op)}\\)`],
          explanation: `\\(${vec("AP")} = \\frac{${m}}{${m + n}}${vec("AB")}\\)\n\\(${vec("OP")} = ${vec("OA")} + \\frac{${m}}{${m + n}}${vec("AB")} = ${kTex(x1, "a")} + \\frac{${m}}{${m + n}}(${comboTex(ab)}) = ${comboTex(op)}\\)`
        }
      );
      return { stem, diagram: { svg, alt: `Triangle OAB with the point P on AB, ${m} : ${n} of the way from A to B.` }, parts };
    }
    const { cb, u, v, c, y, factor } = hard(p);
    const op: Combo = [[u, "a"], [v, "b"]];
    const t = q(m, m + n);
    const O: Vec = [0, 0];
    const A = posA(x1, 0);
    const B = posA(x1 + r, s);
    const C = posA(0, x2);
    const P: Vec = [C[0] + qnum(t) * (B[0] - C[0]), C[1] + qnum(t) * (B[1] - C[1])];
    const svg = renderFigure({ points: { O, A, B, C, P }, polygons: [["O", "A", "B", "C"]] });
    const one = (c0: number, l: string) => (c0 === 0 ? "" : comboTex([[q(c0), l]]));
    const abTex = comboTex([[q(r), "a"], [q(s), "b"]]);
    const stem = `\\(OABC\\) is a quadrilateral.\n\\(${vec("OA")} = ${one(x1, "a")}\\), \\(${vec("OC")} = ${one(x2, "b")}\\) and \\(${vec("AB")} = ${abTex}\\)\n\\(P\\) is the point on \\(CB\\) such that \\(CP : PB = ${m} : ${n}\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Find \\(${vec("CB")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\)`,
        boxes: [{ id: "cb", label: `\\(${vec("CB")} =\\)`, answer: expr(cb) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${vec("CO")} + ${vec("OA")} + ${vec("AB")}\\)`, `A1 for \\(${comboTex(cb)}\\)`],
        explanation: `\\(${vec("CB")} = ${vec("CO")} + ${vec("OA")} + ${vec("AB")} = ${comboTex([[q(0), "a"], [q(-x2), "b"]])} + ${one(x1, "a")} + ${abTex.startsWith("-") ? `(${abTex})` : abTex} = ${comboTex(cb)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Find \\(${vec("OP")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\). Give your answer in its simplest form.`,
        boxes: [{ id: "op", label: `\\(${vec("OP")} =\\)`, answer: expr(op) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${vec("OC")} + \\frac{${m}}{${m + n}}${vec("CB")}\\) (ft their \\(${vec("CB")}\\))`, `A1 for \\(${comboTex(op)}\\)`],
        explanation: `\\(${vec("OP")} = ${vec("OC")} + \\frac{${m}}{${m + n}}${vec("CB")} = ${one(x2, "b")} + \\frac{${m}}{${m + n}}(${comboTex(cb)}) = ${comboTex(op)}\\)`
      },
      {
        id: "c",
        label: "(c)",
        stem: `The point \\(X\\) is such that \\(${vec("OX")} = ${comboTex([[q(c), "a"]])} + y\\mathbf{b}\\), where \\(y\\) is a number.\n\\(${vec("OX")}\\) is parallel to \\(${vec("OP")}\\)\nFind the value of \\(y\\)`,
        boxes: [
          { id: "k", label: `Working: the number \\(k\\) with \\(${vec("OX")} = k${vec("OP")}\\)`, answer: { type: "exact", value: qText(factor) } },
          { id: "y", label: "\\(y =\\)", answer: { type: "number", value: y } }
        ],
        rule: { kind: "final", final: "y", marks: 2, method: [{ box: "k", marks: 1 }] },
        markScheme: [`M1 for \\(k = ${c} \\div ${qTex(u)} = ${qTex(factor)}\\)`, `A1 for ${y}`],
        explanation: `Parallel vectors are multiples of each other: \\(${vec("OX")} = k${vec("OP")}\\)\nComparing the \\(\\mathbf{a}\\) parts: \\(${qTex(u)}k = ${c}\\), so \\(k = ${qTex(factor)}\\)\n\\(y = ${qTex(factor)} \\times ${qTex(v)} = ${y}\\)`
      }
    );
    return { stem, diagram: { svg, alt: `Quadrilateral OABC with the point P on CB, ${m} : ${n} of the way from C to B.` }, parts };
  }
});
