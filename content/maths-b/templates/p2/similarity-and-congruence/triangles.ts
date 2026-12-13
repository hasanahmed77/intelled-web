// SC1, SC3 on Paper 2: similar triangles with calculator lengths, and congruence conditions
// (pattern catalogue: similarity-and-congruence.md; spec 6G, 6H, 6I, 6J).
// The congruence part marks the condition only (SSS, SAS, ASA/AAS or RHS); the explanation gives the
// reasons, since a full proof can't be marked automatically (SC3).
// Easy: D on AB, E on AC, DE parallel to BC: BC (M1 scale factor, A1 3 s.f.); a condition (B1).
// Medium: AB parallel to CD, AD and BC cross at X: CD (M1 A1) and BX (M1 A1), each 3 s.f.; a condition (B1).
// Hard: DE parallel to BC with the area of triangle ADE given: the area of DBCE (M1 k², M1 subtract,
// A1 3 s.f.); a condition (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure } from "@/features/content/diagrams/geometry";

type Params = { ad: number; db: number; de: number; bx: number; area: number; v: number };

const s3 = (v: number) => Number(v.toPrecision(3));
/** Written to 3 s.f., keeping zeros at the end. */
const t3 = (v: number) => (Math.abs(v) >= 1000 ? String(s3(v)) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const cm = (v: number) => `${v} cm`;

/** Situations where two triangles are congruent, with every condition that proves it. */
const CONGRUENT = [
  { setup: "\\(PQRS\\) is a parallelogram with diagonal \\(PR\\)", pair: "\\(PQR\\) and \\(RSP\\)", accept: ["SSS", "SAS", "ASA", "AAS"], why: "\\(PQ = RS\\) and \\(QR = SP\\) (opposite sides of a parallelogram), and \\(PR\\) is common to both: SSS. (SAS or ASA with the alternate angles also works.)" },
  { setup: "\\(PQRS\\) is a kite with \\(PQ = PS\\) and \\(RQ = RS\\), and diagonal \\(PR\\)", pair: "\\(PQR\\) and \\(PSR\\)", accept: ["SSS"], why: "\\(PQ = PS\\), \\(RQ = RS\\) (given) and \\(PR\\) is common: SSS." },
  { setup: "The straight lines \\(PQ\\) and \\(RS\\) cross at \\(M\\), which is the midpoint of both", pair: "\\(PMR\\) and \\(QMS\\)", accept: ["SAS"], why: "\\(PM = MQ\\) and \\(RM = MS\\) (\\(M\\) is the midpoint of both), and angle \\(PMR\\) = angle \\(QMS\\) (vertically opposite): SAS." },
  { setup: "Triangle \\(PQR\\) is isosceles with \\(PQ = PR\\), and \\(S\\) is the point on \\(QR\\) where \\(PS\\) is perpendicular to \\(QR\\)", pair: "\\(PQS\\) and \\(PRS\\)", accept: ["RHS"], why: "Both have a right angle at \\(S\\), the hypotenuses \\(PQ = PR\\), and \\(PS\\) is common: RHS." },
  { setup: "\\(PQ\\) is parallel to \\(SR\\) and \\(PQ = SR\\). The straight lines \\(PR\\) and \\(QS\\) cross at \\(M\\)", pair: "\\(PQM\\) and \\(RSM\\)", accept: ["ASA", "AAS"], why: "Angle \\(QPM\\) = angle \\(SRM\\) and angle \\(PQM\\) = angle \\(RSM\\) (alternate angles), and \\(PQ = SR\\): ASA." }
];

/** Triangle ABC with D on AB and E on AC, DE parallel to BC, drawn with AD : AB = t. */
function parallelFigure(t: number, labels: Figure["sideLabels"]): Figure {
  return {
    points: { A: [3, 6], B: [0, 0], C: [8, 0], D: [3 - 3 * t, 6 - 6 * t], E: [3 + 5 * t, 6 - 6 * t] },
    polygons: [["A", "B", "C"]],
    segments: [{ from: "D", to: "E" }],
    sideLabels: labels
  };
}

export default defineTemplate<Params>({
  id: "mb2-similarity-and-congruence-triangles",
  subject: "maths-b",
  paper: 2,
  topic: "similarity-and-congruence",
  specRefs: ["6G", "6H", "6I", "6J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC1, SC3: similar triangles from parallel lines with calculator lengths and areas; which condition proves two triangles congruent",
  // lengths in tenths of a cm
  pick: (rng) => ({ ad: rng.int(30, 90), db: rng.int(20, 80), de: rng.int(25, 95), bx: rng.int(30, 90), area: rng.int(80, 400), v: rng.int(0, CONGRUENT.length - 1) }),
  accept: ({ ad, db, de, bx }) => {
    const t = ad / (ad + db);
    // the scale factor isn't a simple fraction (a calculator question), and the drawing stays readable
    return t > 0.3 && t < 0.75 && ad % 10 !== 0 && de % 10 !== 0 && ad !== bx && Math.abs((ad + db) / ad - Math.round(((ad + db) / ad) * 4) / 4) > 0.01;
  },
  build: ({ ad: adT, db: dbT, de: deT, bx: bxT, area: areaT, v }, difficulty) => {
    const [ad, db, de, bx, area] = [adT / 10, dbT / 10, deT / 10, bxT / 10, areaT / 10];
    const ab = Math.round((ad + db) * 10) / 10;
    const k = ab / ad;
    const con = CONGRUENT[v];
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure;
    let alt: string;
    if (difficulty === "easy" || difficulty === "hard") {
      figure = parallelFigure(ad / ab, difficulty === "easy" ? [{ from: "A", to: "D", text: cm(ad) }, { from: "D", to: "B", text: cm(db) }, { from: "E", to: "D", text: cm(de) }] : [{ from: "A", to: "D", text: cm(ad) }, { from: "D", to: "B", text: cm(db) }]);
      alt = `Triangle ABC with D on AB and E on AC, and DE parallel to BC. AD = ${ad} cm, DB = ${db} cm${difficulty === "easy" ? `, DE = ${de} cm` : ""}.`;
      if (difficulty === "easy") {
        stem = `\\(D\\) is a point on \\(AB\\) and \\(E\\) is a point on \\(AC\\) of triangle \\(ABC\\), with \\(DE\\) parallel to \\(BC\\)\n\\(AD = ${ad}\\) cm, \\(DB = ${db}\\) cm and \\(DE = ${de}\\) cm`;
        parts.push({
          id: "a",
          label: "(a)",
          stem: "Work out the length of \\(BC\\). Give your answer correct to 3 significant figures.",
          boxes: [{ id: "bc", label: "", answer: three(de * k), commonErrors: [{ match: three((de * db) / ad), feedback: `The scale factor is \\(\\frac{AB}{AD}\\), and \\(AB = ${ad} + ${db}\\)` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the scale factor \\(\\frac{${ab}}{${ad}}\\) (oe)`, `A1 for ${t3(de * k)}`],
          explanation: `Triangles \\(ADE\\) and \\(ABC\\) are similar: angle \\(A\\) is shared, and \\(DE\\) is parallel to \\(BC\\), so the corresponding angles are equal.\n\\(AB = ${ad} + ${db} = ${ab}\\), so the scale factor is \\(\\frac{${ab}}{${ad}}\\)\n\\(BC = ${de} \\times \\frac{${ab}}{${ad}} = ${t3(de * k)}\\) cm`
        });
      } else {
        stem = `\\(D\\) is a point on \\(AB\\) and \\(E\\) is a point on \\(AC\\) of triangle \\(ABC\\), with \\(DE\\) parallel to \\(BC\\)\n\\(AD = ${ad}\\) cm and \\(DB = ${db}\\) cm\nThe area of triangle \\(ADE\\) is ${area} cm²`;
        const abc = area * k * k;
        parts.push({
          id: "a",
          label: "(a)",
          stem: "Work out the area of the trapezium \\(DBCE\\). Give your answer correct to 3 significant figures.",
          boxes: [
            { id: "abc", label: "Working: the area of triangle \\(ABC\\) (cm²)", answer: three(abc) },
            { id: "trap", label: "Area of \\(DBCE\\):", answer: three(abc - area), commonErrors: [{ match: three(area * k - area), feedback: "Areas scale by the square of the length scale factor." }, { match: three(abc), feedback: "That is the whole triangle \\(ABC\\). Take away triangle \\(ADE\\)." }] }
          ],
          rule: { kind: "final", final: "trap", marks: 3, method: [{ box: "abc", marks: 2 }] },
          markScheme: [`M1 for the length scale factor \\(\\frac{${ab}}{${ad}}\\) squared`, `M1 for ${area} \\(\\times \\left(\\frac{${ab}}{${ad}}\\right)^{2} - ${area}\\)`, `A1 for ${t3(abc - area)}`],
          explanation: `Triangles \\(ADE\\) and \\(ABC\\) are similar, with length scale factor \\(\\frac{${ab}}{${ad}}\\)\nArea of \\(ABC = ${area} \\times \\left(\\frac{${ab}}{${ad}}\\right)^{2} = ${abc.toFixed(3)}\\ldots\\)\n\\(DBCE = ${abc.toFixed(3)}\\ldots - ${area} = ${t3(abc - area)}\\) cm²`
        });
      }
    } else {
      // AB ∥ CD; AD and BC cross at X; AX = ad, XD = ab (so the scale factor is ab/ad), AB = de, BX = bx
      const X: [number, number] = [1.5, 2.5];
      const A: [number, number] = [0, 4];
      const B: [number, number] = [3, 4];
      const s = Math.min(k, 2.2);
      figure = {
        points: { A, B, X, C: [X[0] + (X[0] - B[0]) * s, X[1] + (X[1] - B[1]) * s], D: [X[0] + (X[0] - A[0]) * s, X[1] + (X[1] - A[1]) * s] },
        segments: [{ from: "A", to: "B" }, { from: "A", to: "D" }, { from: "B", to: "C" }, { from: "C", to: "D" }],
        sideLabels: [{ from: "A", to: "B", text: cm(de) }]
      };
      alt = `Lines AB and CD are parallel; AD and BC cross at X between them. AB = ${de} cm.`;
      const cx = bx * k;
      stem = `\\(AB\\) is parallel to \\(CD\\). The straight lines \\(AD\\) and \\(BC\\) cross at \\(X\\)\n\\(AB = ${de}\\) cm, \\(AX = ${ad}\\) cm, \\(XD = ${ab}\\) cm and \\(CX = ${t3(cx)}\\) cm`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the length of \\(CD\\). Give your answer correct to 3 significant figures.",
          boxes: [{ id: "cd", label: "", answer: three(de * k) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the scale factor \\(\\frac{${ab}}{${ad}}\\) (oe)`, `A1 for ${t3(de * k)}`],
          explanation: `Angle \\(BAX\\) = angle \\(CDX\\) (alternate angles) and the angles at \\(X\\) are vertically opposite, so triangles \\(ABX\\) and \\(DCX\\) are similar.\nScale factor \\(= \\frac{XD}{AX} = \\frac{${ab}}{${ad}}\\)\n\\(CD = ${de} \\times \\frac{${ab}}{${ad}} = ${t3(de * k)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the length of \\(BX\\). Give your answer correct to 3 significant figures.",
          boxes: [{ id: "bx", label: "", answer: three(s3(cx) / k), commonErrors: [{ match: three(s3(cx) * k), feedback: "\\(BX\\) is in the smaller triangle: divide by the scale factor." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${t3(cx)} \\div \\frac{${ab}}{${ad}}\\) (oe)`, `A1 for ${t3(s3(cx) / k)}`],
          explanation: `\\(BX\\) matches \\(CX\\): \\(BX = ${t3(cx)} \\times \\frac{${ad}}{${ab}} = ${t3(s3(cx) / k)}\\) cm`
        }
      );
    }
    parts.push({
      id: String.fromCharCode(97 + parts.length),
      label: `(${String.fromCharCode(97 + parts.length)})`,
      stem: `In a different diagram, ${con.setup.replace(/^The /, "the ").replace(/^Triangle /, "triangle ")}.\nTriangles ${con.pair} are congruent. Write down the condition that proves it (SSS, SAS, ASA or RHS).`,
      boxes: [{ id: "cond", label: "", answer: { type: "text", accept: con.accept } }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${con.accept.join(" or ")}`],
      explanation: con.why
    });
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
