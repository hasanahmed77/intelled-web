// SC1, SC3: similar triangles and congruence conditions (pattern catalogue: similarity-and-congruence.md).
// Easy: triangles ABC and PQR are similar (angles marked equal): a missing side (M1 scale factor, A1)
// and the scale factor (B1).
// Medium: D on AB, E on AC with DE parallel to BC: BC from AD, DB, DE (M1 AB/AD, A1); or DB from
// AD, DE, BC.
// Hard: AB parallel to CD, AD and BC cross at X: a length (M1 A1), the condition that proves two
// triangles congruent in a second set-up (B1 text), and the ratio of areas (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; c: number; k: number; v: number };

const fmt = (v: number) => String(Number(v.toPrecision(10)));
/** Scale factors as fractions with small denominators (k/2, k/3, k/4). */
const KS = [1.5, 2, 2.5, 3, 4, 0.5, 1.25, 1.75, 2.25];

const CONGRUENT = [
  { cond: "SSS", setup: "\\(PQ = XY\\), \\(QR = YZ\\) and \\(PR = XZ\\)" },
  { cond: "SAS", setup: "\\(PQ = XY\\), \\(PR = XZ\\) and angle \\(QPR\\) = angle \\(YXZ\\)" },
  { cond: "ASA", setup: "angle \\(PQR\\) = angle \\(XYZ\\), angle \\(QPR\\) = angle \\(YXZ\\) and \\(PQ = XY\\)" },
  { cond: "RHS", setup: "angle \\(PQR\\) = angle \\(XYZ\\) = \\(90^{\\circ}\\), \\(PR = XZ\\) and \\(QR = YZ\\)" }
];

export default defineTemplate<Params>({
  id: "mb1-similarity-and-congruence-triangles",
  subject: "maths-b",
  paper: 1,
  topic: "similarity-and-congruence",
  specRefs: ["6G", "6H", "6I", "6J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC1, SC3: missing sides of similar triangles, parallel lines in a triangle, and congruence conditions",
  pick: (rng) => ({ a: rng.int(3, 16), b: rng.int(3, 16), c: rng.int(3, 16), k: rng.int(0, KS.length - 1), v: rng.int(0, 3) }),
  accept: ({ a, b, c, k, v }, difficulty) => {
    // a triangle with sides a, b, c, the scaled sides at most two decimal places
    const s = KS[k];
    if (difficulty === "medium" && v % 2 === 1 && !Number.isInteger(((b * (a + c)) / a) * 100)) return false;
    if (difficulty === "hard" && ![1.5, 2, 2.5, 3, 4, 0.5].includes(s)) return false;
    if (difficulty === "easy") {
      // not too flat and no tiny sides, so the drawing and its labels stay readable
      const p = (a + b + c) / 2;
      const area = Math.sqrt(p * (p - a) * (p - b) * (p - c));
      if (Math.min(a, b, c) < 5 || area / Math.max(a, b, c) ** 2 < 0.2) return false;
    }
    return a + b > c + 1 && a + c > b + 1 && b + c > a + 1 && a !== b && b !== c && [a, b, c].every((x) => Number.isInteger(x * s * 4));
  },
  build: ({ a, b, c, k, v }, difficulty) => {
    const s = KS[k];
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure;
    let alt: string;
    if (difficulty === "easy") {
      // ABC sides AB = a, BC = b, AC = c; PQR = s × ABC; given AB, BC, PQ → find QR; ask s too
      const triangle = (x0: number, sc: number) => {
        // place A at (x0, 0), B at (x0 + a·sc, 0), C from the side lengths
        const ax = (a * a + c * c - b * b) / (2 * a);
        const ay = Math.sqrt(Math.max(c * c - ax * ax, 0.5));
        return { A: [x0, 0] as [number, number], B: [x0 + a * sc, 0] as [number, number], C: [x0 + ax * sc, ay * sc] as [number, number] };
      };
      const t1 = triangle(0, 1);
      const t2 = triangle(a + 3, s);
      figure = {
        points: { A: t1.A, B: t1.B, C: t1.C, P: t2.A, Q: t2.B, R: t2.C },
        polygons: [["A", "B", "C"], ["P", "Q", "R"]],
        sideLabels: [{ from: "B", to: "A", text: `${a} cm` }, { from: "C", to: "B", text: `${b} cm` }, { from: "Q", to: "P", text: `${fmt(a * s)} cm` }]
      };
      alt = `Two triangles: ABC with AB = ${a} cm and BC = ${b} cm, and a ${s > 1 ? "larger" : "smaller"} triangle PQR with PQ = ${fmt(a * s)} cm.`;
      stem = `Triangle \\(ABC\\) is similar to triangle \\(PQR\\), with \\(A\\), \\(B\\) and \\(C\\) matching \\(P\\), \\(Q\\) and \\(R\\)\n\\(AB = ${a}\\) cm, \\(BC = ${b}\\) cm and \\(PQ = ${fmt(a * s)}\\) cm`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the scale factor of the enlargement that maps triangle \\(ABC\\) onto triangle \\(PQR\\)",
          boxes: [{ id: "k", label: "", answer: { type: "number", value: s } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt(s)} (oe)`],
          explanation: `\\(\\frac{PQ}{AB} = \\frac{${fmt(a * s)}}{${a}} = ${fmt(s)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the length of \\(QR\\)",
          boxes: [{ id: "qr", label: "", answer: { type: "number", value: b * s }, commonErrors: [{ match: { type: "number", value: b / s }, feedback: "\\(PQR\\) is the image, so multiply by the scale factor." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${b} \\times ${fmt(s)}\\)`, `A1 for ${fmt(b * s)}`],
          explanation: `\\(QR = BC \\times ${fmt(s)} = ${b} \\times ${fmt(s)} = ${fmt(b * s)}\\) cm`
        }
      );
    } else if (difficulty === "medium") {
      // AD = a, DB = c (so AB = a + c); DE = b; BC = b(a + c)/a. Keep BC to 2 d.p.
      const AB = a + c;
      const BC = (b * AB) / a;
      figure = {
        points: { A: [3, 6], B: [0, 0], C: [8, 0], D: [3 - (3 * a) / AB, 6 - (6 * a) / AB], E: [3 + (5 * a) / AB, 6 - (6 * a) / AB] },
        polygons: [["A", "B", "C"]],
        segments: [{ from: "D", to: "E" }],
        sideLabels: v % 2 === 0 ? [{ from: "A", to: "D", text: `${a} cm` }, { from: "D", to: "B", text: `${c} cm` }, { from: "E", to: "D", text: `${b} cm` }] : [{ from: "A", to: "D", text: `${a} cm` }, { from: "E", to: "D", text: `${b} cm` }, { from: "C", to: "B", text: `${fmt(BC)} cm` }]
      };
      alt = `Triangle ABC with D on AB and E on AC, and DE parallel to BC.`;
      if (v % 2 === 0) {
        stem = `\\(D\\) is a point on \\(AB\\) and \\(E\\) is a point on \\(AC\\) of triangle \\(ABC\\), with \\(DE\\) parallel to \\(BC\\)\n\\(AD = ${a}\\) cm, \\(DB = ${c}\\) cm and \\(DE = ${b}\\) cm`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the length of \\(BC\\)",
          boxes: [{ id: "bc", label: "", answer: { type: "number", value: BC, accuracy: Number.isInteger(BC * 100) ? { kind: "exact" } : { kind: "sf", sf: 3 } }, commonErrors: [{ match: { type: "number", value: (b * c) / a, accuracy: { kind: "sf", sf: 3 } }, feedback: `The scale factor is \\(\\frac{AB}{AD}\\), and \\(AB = ${a} + ${c}\\)` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${AB}}{${a}}\\) (oe)`, `A1 for ${Number.isInteger(BC * 100) ? fmt(BC) : BC.toPrecision(3)}`],
          explanation: `Triangles \\(ADE\\) and \\(ABC\\) are similar (\\(DE\\) is parallel to \\(BC\\)).\n\\(AB = ${a} + ${c} = ${AB}\\), so the scale factor is \\(\\frac{${AB}}{${a}}\\)\n\\(BC = ${b} \\times \\frac{${AB}}{${a}} = ${Number.isInteger(BC * 100) ? fmt(BC) : BC.toPrecision(3)}\\) cm`
        });
      } else {
        // find DB from AD, DE, BC (BC shown exactly: only when it terminates)
        stem = `\\(D\\) is a point on \\(AB\\) and \\(E\\) is a point on \\(AC\\) of triangle \\(ABC\\), with \\(DE\\) parallel to \\(BC\\)\n\\(AD = ${a}\\) cm, \\(DE = ${b}\\) cm and \\(BC = ${fmt(BC)}\\) cm`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the length of \\(DB\\)",
          boxes: [
            { id: "ab", label: "Working: the length of \\(AB\\)", answer: { type: "number", value: AB } },
            { id: "db", label: "\\(DB =\\)", answer: { type: "number", value: c }, commonErrors: [{ match: { type: "number", value: AB }, feedback: "That is \\(AB\\); subtract \\(AD\\) to get \\(DB\\)." }] }
          ],
          rule: { kind: "final", final: "db", marks: 3, method: [{ box: "ab", marks: 2 }] },
          markScheme: [`M1 for the scale factor \\(\\frac{${fmt(BC)}}{${b}}\\) (oe)`, `M1 for \\(AB = ${a} \\times\\) scale factor \\(= ${AB}\\)`, `A1 for ${c}`],
          explanation: `Triangles \\(ADE\\) and \\(ABC\\) are similar. Scale factor \\(= \\frac{${fmt(BC)}}{${b}}\\)\n\\(AB = ${a} \\times \\frac{${fmt(BC)}}{${b}} = ${AB}\\)\n\\(DB = ${AB} - ${a} = ${c}\\) cm`
        });
      }
    } else {
      // AB ∥ CD; AD and BC cross at X. AX = a, XD = a·s, AB = b → CD = b·s
      const CD = b * s;
      figure = {
        points: {},
        segments: [{ from: "A", to: "B" }, { from: "A", to: "D" }, { from: "B", to: "C" }, { from: "C", to: "D" }],
        sideLabels: [{ from: "A", to: "B", text: `${b} cm` }]
      };
      // recompute C and D so that X divides AD and BC in the ratio 1 : s
      const X: [number, number] = [1.5, 2.5];
      const A: [number, number] = [0, 4];
      const B: [number, number] = [3, 4];
      const D: [number, number] = [X[0] + (X[0] - A[0]) * s, X[1] + (X[1] - A[1]) * s];
      const C: [number, number] = [X[0] + (X[0] - B[0]) * s, X[1] + (X[1] - B[1]) * s];
      figure.points = { A, B, X, C, D };
      alt = `Lines AB and CD are parallel; AD and BC cross at X between them. AB = ${b} cm.`;
      const con = CONGRUENT[v];
      stem = `\\(AB\\) is parallel to \\(CD\\). The straight lines \\(AD\\) and \\(BC\\) cross at \\(X\\)\n\\(AB = ${b}\\) cm, \\(AX = ${a}\\) cm and \\(XD = ${fmt(a * s)}\\) cm`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the length of \\(CD\\)",
          boxes: [{ id: "cd", label: "", answer: { type: "number", value: CD } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the scale factor \\(\\frac{${fmt(a * s)}}{${a}}\\) (oe), triangles \\(ABX\\) and \\(DCX\\) similar`, `A1 for ${fmt(CD)}`],
          explanation: `Angle \\(BAX\\) = angle \\(CDX\\) (alternate angles) and the angles at \\(X\\) are vertically opposite, so triangles \\(ABX\\) and \\(DCX\\) are similar.\nScale factor \\(= \\frac{${fmt(a * s)}}{${a}} = ${fmt(s)}\\), so \\(CD = ${b} \\times ${fmt(s)} = ${fmt(CD)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the area of triangle \\(DCX\\) as a multiple of the area of triangle \\(ABX\\)",
          boxes: [{ id: "r", label: "", answer: { type: "number", value: s * s } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt(s * s)} (oe)`],
          explanation: `Areas scale by the square of the length scale factor: \\(${fmt(s)}^{2} = ${fmt(s * s)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `In two other triangles \\(PQR\\) and \\(XYZ\\), ${con.setup}.\nWrite down the condition that shows the triangles are congruent (SSS, SAS, ASA or RHS).`,
          boxes: [{ id: "cond", label: "", answer: { type: "text", accept: [con.cond] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${con.cond}`],
          explanation: `${con.cond === "RHS" ? "A right angle, the hypotenuse and another side" : con.cond === "SSS" ? "Three pairs of equal sides" : con.cond === "SAS" ? "Two sides and the angle between them" : "Two angles and the side between them"}: ${con.cond}.`
        }
      );
    }
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
