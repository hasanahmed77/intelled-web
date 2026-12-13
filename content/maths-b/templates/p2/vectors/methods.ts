// V1, V2, V4 on Paper 2 (pattern catalogue: vectors.md).
// Easy: position vectors of A and B: AB as a column vector (B1), its magnitude to 3 s.f. (M1 A1) and
// the position vector of the midpoint (B1).
// Medium: AC is parallel to OB with a given magnitude: |OB| (B1), then OC (M1 AC, M1, A1).
// Hard: in triangle OAB, M on OB and N on AB divide them in given ratios; AM and ON meet at X:
// AM (B1), ON (M1 A1), and OX by comparing coefficients (M1 M1 working, A1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";
import { matLatex, matSpec } from "../../../lib/matrices";
import { gcd } from "../../../lib/number";
import { comboExpr, comboTex, q, qadd, qdiv, qmul, qnum, qTex, qText, type Combo } from "../../../lib/vectors";

type Params = { x1: number; y1: number; x2: number; y2: number; p: number; r: number; s: number; t: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const expr = (c: Combo) => ({ type: "expression" as const, value: comboExpr(c), variables: ["a", "b"] });
const vec = (name: string) => `\\overrightarrow{${name}}`;
const col = (x: number, y: number) => matLatex([[x], [y]]);
const DIRS: Array<[number, number]> = [[3, 4], [4, 3], [5, 12], [12, 5], [8, 15], [15, 8], [7, 24], [24, 7]];

export default defineTemplate<Params>({
  id: "mb2-vectors-methods",
  subject: "maths-b",
  paper: 2,
  topic: "vectors",
  specRefs: ["8A", "8B", "8C", "8D", "8E", "8F", "8G", "8H", "8I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "V1, V2, V4: position vectors and magnitudes, a vector parallel to another with a given length, intersecting lines by comparing coefficients",
  pick: (rng, difficulty) =>
    difficulty === "easy"
      ? { x1: rng.int(-9, 9), y1: rng.int(-9, 9), x2: rng.int(-9, 9), y2: rng.int(-9, 9), p: 0, r: 0, s: 0, t: 0 }
      : difficulty === "medium"
        ? { x1: rng.int(-9, 9), y1: rng.int(-9, 9), x2: rng.int(0, DIRS.length - 1), y2: rng.int(0, 3), p: rng.int(2, 4), r: rng.int(0, 1), s: 0, t: 0 }
        : { x1: rng.int(1, 4), y1: rng.int(1, 4), x2: 0, y2: 0, p: 0, r: rng.int(1, 4), s: rng.int(1, 4), t: 0 },
  accept: ({ x1, y1, x2, y2, r, s }, difficulty) => {
    if (difficulty === "easy") {
      const [dx, dy] = [x2 - x1, y2 - y1];
      return dx !== 0 && dy !== 0 && !Number.isInteger(Math.sqrt(dx * dx + dy * dy));
    }
    if (difficulty === "medium") return x1 !== 0 && y1 !== 0;
    return gcd(x1, y1) === 1 && gcd(r, s) === 1 && !(x1 === y1 && r === s);
  },
  build: ({ x1, y1, x2, y2, p, r, s }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const [dx, dy] = [x2 - x1, y2 - y1];
      const mag = Math.hypot(dx, dy);
      const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
      const stem = `The point \\(A\\) has position vector \\(${col(x1, y1)}\\) and the point \\(B\\) has position vector \\(${col(x2, y2)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${vec("AB")}\\) as a column vector.`,
          boxes: [{ id: "ab", label: "", answer: matSpec([[dx], [dy]]), commonErrors: [{ match: matSpec([[-dx], [-dy]]), feedback: `\\(${vec("AB")} = \\mathbf{b} - \\mathbf{a}\\): the end point minus the start point.` }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${col(dx, dy)}\\)`],
          explanation: `\\(${vec("AB")} = ${vec("OB")} - ${vec("OA")} = ${col(x2, y2)} - ${col(x1, y1)} = ${col(dx, dy)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(|${vec("AB")}|\\), giving your answer to 3 significant figures.`,
          boxes: [{ id: "m", label: "", answer: three(mag) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sqrt{(${dx})^{2} + (${dy})^{2}}\\)`, `A1 for awrt ${s3(mag)}`],
          explanation: `\\(|${vec("AB")}| = \\sqrt{(${dx})^{2} + (${dy})^{2}} = \\sqrt{${dx * dx + dy * dy}} = ${s3(mag)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "\\(M\\) is the midpoint of \\(AB\\)\nFind the position vector of \\(M\\) as a column vector.",
          boxes: [{ id: "om", label: "", answer: matSpec([[mx], [my]]) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${col(mx, my)}\\)`],
          explanation: `\\(${vec("OM")} = ${vec("OA")} + \\frac{1}{2}${vec("AB")} = ${col(x1, y1)} + \\frac{1}{2}${col(dx, dy)} = ${col(mx, my)}\\)`
        }
      );
      return { stem, parts };
    }
    if (difficulty === "medium") {
      // OB from a Pythagorean direction with signs; AC = ±(p)·OB
      const [ux, uy] = DIRS[x2];
      const [sx, sy] = [[1, 1], [1, -1], [-1, 1], [-1, -1]][y2];
      const [bx, by] = [sx * ux, sy * uy];
      const L = Math.hypot(bx, by);
      const k = r === 0 ? p : -p;
      const [acx, acy] = [k * bx, k * by];
      const [cx, cy] = [x1 + acx, y1 + acy];
      const stem = `\\(O\\) is the origin, \\(${vec("OA")} = ${col(x1, y1)}\\) and \\(${vec("OB")} = ${col(bx, by)}\\)\n\\(${vec("AC")}\\) is parallel to \\(${vec("OB")}\\) and points in the ${r === 0 ? "same" : "opposite"} direction.\n\\(|${vec("AC")}| = ${p * L}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(|${vec("OB")}|\\)`,
          boxes: [{ id: "ob", label: "", answer: { type: "number", value: L } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${L}`],
          explanation: `\\(|${vec("OB")}| = \\sqrt{(${bx})^{2} + (${by})^{2}} = ${L}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(${vec("OC")}\\) as a column vector.`,
          boxes: [
            { id: "ac", label: `Working: \\(${vec("AC")}\\) as a column vector`, answer: matSpec([[acx], [acy]]) },
            { id: "oc", label: `\\(${vec("OC")} =\\)`, answer: matSpec([[cx], [cy]]), commonErrors: [{ match: matSpec([[x1 - acx], [y1 - acy]]), feedback: `Check the direction of \\(${vec("AC")}\\).` }] }
          ],
          rule: { kind: "final", final: "oc", marks: 3, method: [{ box: "ac", marks: 2 }] },
          markScheme: [`M1 for \\(${vec("AC")} = ${k}${vec("OB")}\\) (\\(${p * L} \\div ${L} = ${p}\\), ${r === 0 ? "same" : "opposite"} direction)`, `M1 for \\(${col(acx, acy)}\\)`, `A1 for \\(${col(cx, cy)}\\)`],
          explanation: `\\(|${vec("AC")}| \\div |${vec("OB")}| = ${p * L} \\div ${L} = ${p}\\), so \\(${vec("AC")} = ${k}${vec("OB")} = ${col(acx, acy)}\\)\n\\(${vec("OC")} = ${vec("OA")} + ${vec("AC")} = ${col(x1, y1)} + ${col(acx, acy)} = ${col(cx, cy)}\\)`
        }
      );
      return { stem, parts };
    }
    // hard: OM : MB = x1 : y1, AN : NB = r : s; AM and ON meet at X
    const m = q(x1, x1 + y1);
    const na = q(s, r + s);
    const nb = q(r, r + s);
    const lambda = qdiv(q(1), qadd(na, qdiv(nb, m)));
    const mu = qdiv(qmul(lambda, nb), m);
    const am: Combo = [[q(-1), "a"], [m, "b"]];
    const on: Combo = [[na, "a"], [nb, "b"]];
    const ox: Combo = [[qmul(lambda, na), "a"], [qmul(lambda, nb), "b"]];
    const A: Vec = [6, 0];
    const B: Vec = [2, 4.5];
    const at = (c: Combo): Vec => [qnum(c[0][0]) * A[0] + qnum(c[1][0]) * B[0], qnum(c[0][0]) * A[1] + qnum(c[1][0]) * B[1]];
    const svg = renderFigure({
      points: { O: [0, 0], A, B, M: at([[q(0), "a"], [m, "b"]]), N: at(on), X: at(ox) },
      polygons: [["O", "A", "B"]],
      segments: [{ from: "A", to: "M" }, { from: "O", to: "N" }]
    });
    const stem = `\\(OAB\\) is a triangle with \\(${vec("OA")} = \\mathbf{a}\\) and \\(${vec("OB")} = \\mathbf{b}\\)\n\\(M\\) is the point on \\(OB\\) with \\(OM : MB = ${x1} : ${y1}\\), and \\(N\\) is the point on \\(AB\\) with \\(AN : NB = ${r} : ${s}\\)\nThe lines \\(AM\\) and \\(ON\\) meet at the point \\(X\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Find \\(${vec("AM")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\)`,
        boxes: [{ id: "am", label: `\\(${vec("AM")} =\\)`, answer: expr(am) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${comboTex(am)}\\)`],
        explanation: `\\(${vec("OM")} = ${qTex(m)}\\mathbf{b}\\), so \\(${vec("AM")} = ${vec("AO")} + ${vec("OM")} = ${comboTex(am)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Find \\(${vec("ON")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\), in its simplest form.`,
        boxes: [{ id: "on", label: `\\(${vec("ON")} =\\)`, answer: expr(on) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\mathbf{a} + \\frac{${r}}{${r + s}}(\\mathbf{b} - \\mathbf{a})\\)`, `A1 for \\(${comboTex(on)}\\)`],
        explanation: `\\(${vec("ON")} = ${vec("OA")} + \\frac{${r}}{${r + s}}${vec("AB")} = \\mathbf{a} + \\frac{${r}}{${r + s}}(\\mathbf{b} - \\mathbf{a}) = ${comboTex(on)}\\)`
      },
      {
        id: "c",
        label: "(c)",
        stem: `Find \\(${vec("OX")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\), in its simplest form.`,
        boxes: [
          { id: "l", label: `Working: the number \\(\\lambda\\) with \\(${vec("OX")} = \\lambda${vec("ON")}\\)`, answer: { type: "exact", value: qText(lambda) } },
          { id: "ox", label: `\\(${vec("OX")} =\\)`, answer: expr(ox), commonErrors: [{ match: expr(on), feedback: `\\(X\\) is part of the way along \\(ON\\), not at \\(N\\).` }] }
        ],
        rule: { kind: "final", final: "ox", marks: 4, method: [{ box: "l", marks: 2 }] },
        markScheme: [
          `M1 for \\(${vec("OX")} = \\lambda${vec("ON")}\\) and \\(${vec("OX")} = \\mathbf{a} + \\mu${vec("AM")}\\)`,
          `M1 for equating coefficients and solving: \\(\\lambda = ${qTex(lambda)}\\)`,
          `A1 A1 for \\(${comboTex(ox)}\\)`
        ],
        explanation: `\\(${vec("OX")} = \\lambda${vec("ON")} = ${qTex(na)}\\lambda\\mathbf{a} + ${qTex(nb)}\\lambda\\mathbf{b}\\)\nAlso \\(${vec("OX")} = \\mathbf{a} + \\mu${vec("AM")} = (1 - \\mu)\\mathbf{a} + ${qTex(m)}\\mu\\mathbf{b}\\)\nCompare: \\(${qTex(na)}\\lambda = 1 - \\mu\\) and \\(${qTex(nb)}\\lambda = ${qTex(m)}\\mu\\)\nSo \\(\\mu = ${qTex(mu)}\\) and \\(\\lambda = ${qTex(lambda)}\\), giving \\(${vec("OX")} = ${comboTex(ox)}\\)`
      }
    );
    return { stem, diagram: { svg, alt: `Triangle OAB with M on OB and N on AB; the lines AM and ON cross at X.` }, parts };
  }
});
