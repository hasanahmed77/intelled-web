// BR1, BR3, BR4 on Paper 2: bearings by north and east components (pattern catalogue: bearings.md).
// Easy: a ship sails d km on a bearing: how far east or west, and how far north or south, of its start
// (M1 A1 each, 3 s.f.).
// Medium: B is a km east or west and b km north or south of A: the distance AB (M1 A1) and the
// bearing of B from A (M1 angle, A1), then the bearing of A from B (B1).
// Hard: a two-leg journey: the total east and north displacements (M1 working), the distance AC (A1)
// and the bearing of C from A (M1 A1), to the nearest degree.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { t1: number; t2: number; d1: number; d2: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const whole = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 0 } });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fig = (b: number) => String(Math.round(b) % 360).padStart(3, "0");
const bearingOf = (e: number, n: number) => (deg(Math.atan2(e, n)) + 360) % 360;
/** Whether a bearing is too close to a compass direction (components near zero) or to a half degree. */
const awkward = (b: number) => b % 90 < 8 || b % 90 > 82 || Math.abs((b % 1) - 0.5) < 0.1;

export default defineTemplate<Params>({
  id: "mb2-bearings-components",
  subject: "maths-b",
  paper: 2,
  topic: "bearings",
  specRefs: ["9D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BR1, BR3, BR4: east and north components of a journey, a bearing and distance from components, and a two-leg journey",
  pick: (rng) => ({ t1: rng.int(5, 355), t2: rng.int(5, 355), d1: rng.int(30, 250) / 10, d2: rng.int(30, 250) / 10 }),
  accept: ({ t1, t2, d1, d2 }, difficulty) => {
    if (difficulty === "easy") return !awkward(t1);
    if (difficulty === "medium") return !awkward(bearingOf(t1 % 2 ? d1 : -d1, t2 % 2 ? d2 : -d2));
    const e = d1 * Math.sin(rad(t1)) + d2 * Math.sin(rad(t2));
    const n = d1 * Math.cos(rad(t1)) + d2 * Math.cos(rad(t2));
    const gap = (((t2 - t1) % 360) + 360) % 360;
    return gap >= 30 && gap <= 330 && Math.hypot(e, n) > 3 && !awkward(bearingOf(e, n)) && !awkward(t1) && !awkward(t2);
  },
  build: ({ t1, t2, d1, d2 }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const e = d1 * Math.sin(rad(t1));
      const n = d1 * Math.cos(rad(t1));
      const ew = e >= 0 ? "east" : "west";
      const ns = n >= 0 ? "north" : "south";
      const end: Vec = [e, n];
      const svg = renderFigure({
        points: { A: [0, 0], B: end, N: [0, Math.max(Math.abs(n), Math.abs(e)) * 0.6], F: [0, n] },
        segments: [{ from: "A", to: "B" }, { from: "A", to: "N" }, { from: "A", to: "F", dashed: true }, { from: "F", to: "B", dashed: true }],
        sideLabels: [{ from: "A", to: "B", text: `${d1} km` }],
        showPointNames: ["A", "B", "N"]
      });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `How far ${ew} of \\(A\\) is \\(B\\)? Give your answer to 3 significant figures.`,
          boxes: [{ id: "e", label: "", answer: three(Math.abs(e)) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${d1} \\sin ${t1}^{\\circ}\\) (or the angle with the north-south line)`, `A1 for awrt ${s3(Math.abs(e))}`],
          explanation: `East component \\(= ${d1} \\sin ${t1}^{\\circ} = ${s3(e)}\\)${e < 0 ? ", negative, so it is to the west" : ""}\n\\(B\\) is ${s3(Math.abs(e))} km ${ew} of \\(A\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `How far ${ns} of \\(A\\) is \\(B\\)? Give your answer to 3 significant figures.`,
          boxes: [{ id: "n", label: "", answer: three(Math.abs(n)) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${d1} \\cos ${t1}^{\\circ}\\)`, `A1 for awrt ${s3(Math.abs(n))}`],
          explanation: `North component \\(= ${d1} \\cos ${t1}^{\\circ} = ${s3(n)}\\)${n < 0 ? ", negative, so it is to the south" : ""}\n\\(B\\) is ${s3(Math.abs(n))} km ${ns} of \\(A\\)`
        }
      );
      return {
        stem: `A ship sails ${d1} km from \\(A\\) to \\(B\\) on a bearing of ${fig(t1)}°`,
        diagram: { svg, alt: `A ship's course from A to B, ${d1} km on a bearing of ${fig(t1)} degrees, with north marked at A.` },
        parts
      };
    }
    if (difficulty === "medium") {
      const e = t1 % 2 ? d1 : -d1;
      const n = t2 % 2 ? d2 : -d2;
      const dist = Math.hypot(e, n);
      const b = bearingOf(e, n);
      const back = (b + 180) % 360;
      const inner = deg(Math.atan(Math.abs(e) / Math.abs(n)));
      const stepText = e >= 0 && n >= 0 ? `the bearing is ${inner.toFixed(1)}°` : e >= 0 ? `the bearing is \\(180 - ${inner.toFixed(1)} = ${b.toFixed(1)}\\)` : n < 0 ? `the bearing is \\(180 + ${inner.toFixed(1)} = ${b.toFixed(1)}\\)` : `the bearing is \\(360 - ${inner.toFixed(1)} = ${b.toFixed(1)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the distance \\(AB\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "d", label: "", answer: three(dist) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sqrt{${d1}^{2} + ${d2}^{2}}\\)`, `A1 for awrt ${s3(dist)}`],
          explanation: `\\(AB = \\sqrt{${d1}^{2} + ${d2}^{2}} = ${s3(dist)}\\) km`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the bearing of \\(B\\) from \\(A\\), giving your answer to the nearest degree.",
          boxes: [{ id: "b", label: "", answer: whole(b) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\tan^{-1}\\left(\\frac{${d1}}{${d2}}\\right) = ${inner.toFixed(1)}\\) (the angle from the north-south line)`, `A1 for ${fig(b)}`],
          explanation: `The angle between \\(AB\\) and the north-south line is \\(\\tan^{-1}\\left(\\frac{${d1}}{${d2}}\\right) = ${inner.toFixed(1)}^{\\circ}\\)\n\\(B\\) is ${e >= 0 ? "east" : "west"} and ${n >= 0 ? "north" : "south"} of \\(A\\), so ${stepText}: ${fig(b)}°`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Write down the bearing of \\(A\\) from \\(B\\), to the nearest degree.",
          boxes: [{ id: "back", label: "", answer: whole(back) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fig(back)} (ft their bearing \\(\\pm 180\\))`],
          explanation: `Add or subtract \\(180^{\\circ}\\): ${fig(back)}°`
        }
      );
      return { stem: `\\(B\\) is ${d1} km ${e >= 0 ? "east" : "west"} and ${d2} km ${n >= 0 ? "north" : "south"} of \\(A\\)`, parts };
    }
    const e1 = d1 * Math.sin(rad(t1));
    const n1 = d1 * Math.cos(rad(t1));
    const e = e1 + d2 * Math.sin(rad(t2));
    const n = n1 + d2 * Math.cos(rad(t2));
    const dist = Math.hypot(e, n);
    const b = bearingOf(e, n);
    const B: Vec = [e1, n1];
    const C: Vec = [e, n];
    const svg = renderFigure({
      points: { A: [0, 0], B, C, N: [0, Math.max(d1, d2) * 0.5] },
      segments: [{ from: "A", to: "B" }, { from: "B", to: "C" }, { from: "A", to: "C", dashed: true }, { from: "A", to: "N" }],
      sideLabels: [{ from: "A", to: "B", text: `${d1} km` }, { from: "B", to: "C", text: `${d2} km` }]
    });
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Calculate the distance \\(AC\\), giving your answer to 3 significant figures.",
        boxes: [
          { id: "e", label: "Working: how far east of \\(A\\) the point \\(C\\) is (negative if west)", answer: three(e) },
          { id: "n", label: "Working: how far north of \\(A\\) the point \\(C\\) is (negative if south)", answer: three(n) },
          { id: "d", label: "\\(AC =\\)", answer: three(dist) }
        ],
        rule: { kind: "final", final: "d", marks: 4, method: [{ box: "e", marks: 1 }, { box: "n", marks: 1 }] },
        markScheme: [`M1 for \\(${d1}\\sin ${t1}^{\\circ} + ${d2}\\sin ${t2}^{\\circ}\\)`, `M1 for \\(${d1}\\cos ${t1}^{\\circ} + ${d2}\\cos ${t2}^{\\circ}\\)`, "M1 for Pythagoras with their components (or the cosine rule in triangle ABC)", `A1 for awrt ${s3(dist)}`],
        explanation: `East: \\(${d1}\\sin ${t1}^{\\circ} + ${d2}\\sin ${t2}^{\\circ} = ${s3(e)}\\)\nNorth: \\(${d1}\\cos ${t1}^{\\circ} + ${d2}\\cos ${t2}^{\\circ} = ${s3(n)}\\)\n\\(AC = \\sqrt{(${s3(e)})^{2} + (${s3(n)})^{2}} = ${s3(dist)}\\) km`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Calculate the bearing of \\(C\\) from \\(A\\), giving your answer to the nearest degree.",
        boxes: [{ id: "b", label: "", answer: whole(b) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\tan^{-1}\\) of their components, placed in the right quarter`, `A1 for ${fig(b)}`],
        explanation: `\\(C\\) is ${e >= 0 ? "east" : "west"} and ${n >= 0 ? "north" : "south"} of \\(A\\); the angle from the north-south line is \\(\\tan^{-1}\\left(\\frac{${s3(Math.abs(e))}}{${s3(Math.abs(n))}}\\right) = ${deg(Math.atan(Math.abs(e) / Math.abs(n))).toFixed(1)}^{\\circ}\\)\nBearing ${fig(b)}°`
      }
    );
    return {
      stem: `A boat sails ${d1} km from \\(A\\) to \\(B\\) on a bearing of ${fig(t1)}°, then ${d2} km from \\(B\\) to \\(C\\) on a bearing of ${fig(t2)}°`,
      diagram: { svg, alt: `A journey A to B (${d1} km on ${fig(t1)} degrees) then B to C (${d2} km on ${fig(t2)} degrees), with north marked at A and AC dashed.` },
      parts
    };
  }
});
