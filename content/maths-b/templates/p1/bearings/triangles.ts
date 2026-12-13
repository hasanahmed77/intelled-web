// BR1, BR2, BR3: bearings (pattern catalogue: bearings.md).
// Easy: the bearing of P from Q is given: the bearing of Q from P (M1 ±180, A1).
// Medium: A and B from a lighthouse L by bearing and distance: angle ALB (B1), AB by the cosine rule (M1 A1).
// Hard: a journey A to B to C on two bearings: angle ABC (M1 A1), AC (M1 A1), the bearing of C from A
// (M1 angle BAC, M1 adding to the first bearing, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { t1: number; t2: number; d1: number; d2: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const whole = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 0 } });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** Three-figure bearing text: 50 → "050". */
const fig = (b: number) => String(Math.round(b)).padStart(3, "0");
/** The point d along bearing b from p (x east, y north). */
const go = (p: Vec, b: number, d: number): Vec => [p[0] + d * Math.sin(rad(b)), p[1] + d * Math.cos(rad(b))];
const bearingOf = (from: Vec, to: Vec) => (deg(Math.atan2(to[0] - from[0], to[1] - from[1])) + 360) % 360;

export default defineTemplate<Params>({
  id: "mb1-bearings-triangles",
  subject: "maths-b",
  paper: 1,
  topic: "bearings",
  specRefs: ["9D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BR1, BR2, BR3: back bearings, two bearings from one point, and a two-leg journey",
  pick: (rng) => ({ t1: rng.int(5, 355), t2: rng.int(5, 355), d1: rng.int(30, 250) / 10, d2: rng.int(30, 250) / 10 }),
  accept: ({ t1, t2, d1, d2 }, difficulty) => {
    if (difficulty === "easy") return t1 % 90 !== 0;
    const gap = ((t2 - t1) % 360 + 360) % 360;
    if (d1 > 2 * d2 || d2 > 2 * d1) return false;
    if (difficulty === "medium") return gap >= 30 && gap <= 150;
    // journey turns: angle ABC between 30° and 150°, and the journey bends to the right
    const abc = 180 - gap;
    // angle BAC (opposite BC) acute, so the sine rule gives it directly
    const ac2 = d1 * d1 + d2 * d2 - 2 * d1 * d2 * Math.cos(rad(abc));
    return gap >= 30 && gap <= 150 && d2 * d2 < d1 * d1 + ac2;
  },
  build: ({ t1, t2, d1, d2 }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const back = (t1 + 180) % 360;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the bearing of \\(Q\\) from \\(P\\)",
        boxes: [{ id: "b", label: "", answer: { type: "number", value: back } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${t1} ${t1 >= 180 ? "-" : "+"} 180\\)`, `A1 for ${fig(back)}`],
        explanation: `The bearing back the other way differs by \\(180^{\\circ}\\): \\(${t1} ${t1 >= 180 ? "-" : "+"} 180 = ${back}\\), so the bearing is ${fig(back)}°`
      });
      return { stem: `The bearing of \\(P\\) from \\(Q\\) is ${fig(t1)}°`, parts };
    }
    const gap = ((t2 - t1) % 360 + 360) % 360;
    if (difficulty === "medium") {
      const L: Vec = [0, 0];
      const A = go(L, t1, d1);
      const B = go(L, t2, d2);
      const ab = Math.sqrt(d1 * d1 + d2 * d2 - 2 * d1 * d2 * Math.cos(rad(gap)));
      const scale = 4 / Math.max(d1, d2);
      const svg = renderFigure({
        points: { L, A: [A[0] * scale, A[1] * scale], B: [B[0] * scale, B[1] * scale], N: [0, 2] },
        segments: [{ from: "L", to: "A" }, { from: "L", to: "B" }, { from: "L", to: "N" }],
        sideLabels: [{ from: "L", to: "A", text: `${d1} km` }, { from: "L", to: "B", text: `${d2} km` }]
      });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the size of angle \\(ALB\\)",
          boxes: [{ id: "x", label: "", answer: { type: "number", value: gap } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${gap}`],
          explanation: `Both bearings are measured clockwise from north at \\(L\\): \\(${t2} - ${t1} = ${gap}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the distance between the boats, giving your answer to 3 significant figures.",
          boxes: [{ id: "ab", label: "", answer: three(ab) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${d1}^{2} + ${d2}^{2} - 2 \\times ${d1} \\times ${d2} \\times \\cos ${gap}^{\\circ}\\)`, `A1 for awrt ${s3(ab)}`],
          explanation: `Cosine rule in triangle \\(ALB\\): \\(AB^{2} = ${d1}^{2} + ${d2}^{2} - 2 \\times ${d1} \\times ${d2} \\times \\cos ${gap}^{\\circ}\\)\n\\(AB = ${s3(ab)}\\) km`
        }
      );
      return {
        stem: `Two boats, \\(A\\) and \\(B\\), and a lighthouse \\(L\\) are in the same horizontal plane.\n\\(A\\) is ${d1} km from \\(L\\) on a bearing of ${fig(t1)}°, and \\(B\\) is ${d2} km from \\(L\\) on a bearing of ${fig(t2)}°`,
        diagram: { svg, alt: `A lighthouse L with north marked; boat A is ${d1} km away on a bearing of ${fig(t1)} degrees and boat B ${d2} km away on a bearing of ${fig(t2)} degrees.` },
        parts
      };
    }
    // journey: A → B on bearing t1 for d1, then B → C on bearing t2 for d2
    const A: Vec = [0, 0];
    const B = go(A, t1, d1);
    const C = go(B, t2, d2);
    const abc = 180 - gap;
    const ac = Math.sqrt(d1 * d1 + d2 * d2 - 2 * d1 * d2 * Math.cos(rad(abc)));
    const bac = deg(Math.asin((d2 * Math.sin(rad(abc))) / ac));
    const bearing = bearingOf(A, C);
    const scale = 4 / Math.max(d1 + d2, 1);
    const at = (p: Vec): Vec => [p[0] * scale, p[1] * scale];
    const svg = renderFigure({
      points: { A, B: at(B), C: at(C), N: [0, 1.5] },
      segments: [{ from: "A", to: "B" }, { from: "B", to: "C" }, { from: "A", to: "C", dashed: true }, { from: "A", to: "N" }],
      sideLabels: [{ from: "A", to: "B", text: `${d1} km` }, { from: "B", to: "C", text: `${d2} km` }]
    });
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Work out the size of angle \\(ABC\\)",
        boxes: [{ id: "abc", label: "", answer: { type: "number", value: abc } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for the back bearing \\(${(t1 + 180) % 360}\\) or co-interior angles with the north lines`, `A1 for ${abc}`],
        explanation: `At \\(B\\), the bearing back to \\(A\\) is \\(${(t1 + 180) % 360}^{\\circ}\\) and the bearing on to \\(C\\) is \\(${t2}^{\\circ}\\)\nAngle \\(ABC = ${abc}^{\\circ}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Calculate the distance \\(AC\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "ac", label: "", answer: three(ac) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${d1}^{2} + ${d2}^{2} - 2 \\times ${d1} \\times ${d2} \\times \\cos ${abc}^{\\circ}\\)`, `A1 for awrt ${s3(ac)}`],
        explanation: `\\(AC^{2} = ${d1}^{2} + ${d2}^{2} - 2 \\times ${d1} \\times ${d2} \\times \\cos ${abc}^{\\circ}\\), so \\(AC = ${s3(ac)}\\) km`
      },
      {
        id: "c",
        label: "(c)",
        stem: "Calculate the bearing of \\(C\\) from \\(A\\), giving your answer to the nearest degree.",
        boxes: [
          { id: "bac", label: "Working: angle \\(BAC\\)", answer: { type: "number", value: Number(bac.toFixed(1)), accuracy: { kind: "range", min: bac - 0.6, max: bac + 0.6 } } },
          { id: "br", label: "Bearing:", answer: whole(bearing) }
        ],
        rule: { kind: "final", final: "br", marks: 3, method: [{ box: "bac", marks: 1 }] },
        markScheme: [`M1 for \\(\\sin BAC = \\frac{${d2} \\sin ${abc}^{\\circ}}{AC}\\), angle \\(BAC = ${bac.toFixed(1)}^{\\circ}\\)`, `M1 for \\(${t1} + \\) their angle \\(BAC\\)`, `A1 for ${fig(bearing)}`],
        explanation: `Sine rule: \\(\\sin BAC = \\frac{${d2} \\sin ${abc}^{\\circ}}{${s3(ac)}}\\), so angle \\(BAC = ${bac.toFixed(1)}^{\\circ}\\)\nThe journey turns clockwise at \\(B\\), so \\(C\\) is clockwise of the line \\(AB\\): \\(${t1} + ${bac.toFixed(1)} = ${(t1 + bac).toFixed(1)}\\)${t1 + bac >= 360 ? `, and \\(${(t1 + bac).toFixed(1)} - 360 = ${bearing.toFixed(1)}\\)` : ""}\nBearing ${fig(bearing)}°`
      }
    );
    return {
      stem: `A ship sails ${d1} km from \\(A\\) to \\(B\\) on a bearing of ${fig(t1)}°\nIt then sails ${d2} km from \\(B\\) to \\(C\\) on a bearing of ${fig(t2)}°`,
      diagram: { svg, alt: `A journey from A to B (${d1} km on ${fig(t1)} degrees) then to C (${d2} km on ${fig(t2)} degrees), with north marked at A and AC dashed.` },
      parts
    };
  }
});
