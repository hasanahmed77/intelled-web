// AS1, AS3, AS4 on Paper 2: sectors, segments and shaded regions with a calculator (pattern catalogue: arcs-and-sectors.md).
// Easy: a sector of radius r and angle θ: the arc length and the area, 3 s.f. (M1 A1 each).
// Medium: the segment cut off by the chord AB: the area (M1 sector, M1 triangle ½r² sin θ, A1) and
// the perimeter of the segment (M1 chord, A1).
// Hard: a tangent at C meets OB extended at D (angle ODC given); the region inside triangle OCD
// but outside the sector OBC: its area (M1 CD, M1 sector, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { r: number; t: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const rad = (d: number) => (d * Math.PI) / 180;
const on = (deg: number, r = 5): Vec => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];

export default defineTemplate<Params>({
  id: "mb2-arcs-and-sectors-regions",
  subject: "maths-b",
  paper: 2,
  topic: "arcs-and-sectors",
  specRefs: ["7D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS1, AS3, AS4: arc length and sector area, segments, and a region between a tangent and an arc",
  pick: (rng, difficulty) => ({ r: rng.int(30, 200) / 10, t: difficulty === "hard" ? rng.int(20, 70) : rng.int(25, 160) }),
  accept: ({ t }) => t !== 90,
  build: ({ r, t }, difficulty) => {
    const parts: QuestionPart[] = [];
    const arc = (t / 360) * 2 * Math.PI * r;
    const sector = (t / 360) * Math.PI * r * r;
    if (difficulty !== "hard") {
      const n = Math.max(4, Math.round(t / 10));
      const start = 90 - t / 2;
      const pts: Record<string, Vec> = { O: [0, 0], A: on(start), B: on(start + t) };
      for (let i = 1; i < n; i++) pts[`P${i}`] = on(start + (t * i) / n);
      const chain = ["A", ...Array.from({ length: n - 1 }, (_, i) => `P${i + 1}`), "B"];
      const svg = renderFigure({
        points: pts,
        segments: [{ from: "O", to: "A" }, { from: "O", to: "B" }, ...chain.slice(1).map((p, i) => ({ from: chain[i], to: p })), ...(difficulty === "medium" ? [{ from: "A", to: "B", dashed: true }] : [])],
        angles: [{ at: "O", from: "A", to: "B", text: `${t}°` }],
        sideLabels: [{ from: "O", to: "A", text: `${r} cm` }],
        showPointNames: ["O", "A", "B"]
      });
      const stem = `\\(OAB\\) is a sector of a circle with centre \\(O\\) and radius ${r} cm.\nAngle \\(AOB = ${t}^{\\circ}\\)`;
      if (difficulty === "easy") {
        parts.push(
          {
            id: "a",
            label: "(a)",
            stem: "Calculate the length of the arc \\(AB\\), giving your answer to 3 significant figures.",
            boxes: [{ id: "arc", label: "", answer: three(arc) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${t}}{360} \\times 2\\pi \\times ${r}\\)`, `A1 for awrt ${s3(arc)}`],
            explanation: `\\(\\frac{${t}}{360} \\times 2\\pi \\times ${r} = ${s3(arc)}\\) cm`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the area of the sector, giving your answer to 3 significant figures.",
            boxes: [{ id: "area", label: "", answer: three(sector) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${t}}{360} \\times \\pi \\times ${r}^{2}\\)`, `A1 for awrt ${s3(sector)}`],
            explanation: `\\(\\frac{${t}}{360} \\times \\pi \\times ${r}^{2} = ${s3(sector)}\\) cm\\(^{2}\\)`
          }
        );
        return { stem, diagram: { svg, alt: `A sector OAB with radius ${r} cm and angle ${t} degrees.` }, parts };
      }
      const tri = 0.5 * r * r * Math.sin(rad(t));
      const seg = sector - tri;
      const chord = 2 * r * Math.sin(rad(t / 2));
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the area of the segment between the chord \\(AB\\) and the arc \\(AB\\), giving your answer to 3 significant figures.",
          boxes: [
            { id: "tri", label: "Working: the area of triangle \\(OAB\\)", answer: three(tri) },
            { id: "seg", label: "Segment area:", answer: three(seg), commonErrors: [{ match: three(sector), feedback: "Subtract triangle \\(OAB\\) from the sector to leave the segment." }] }
          ],
          rule: { kind: "final", final: "seg", marks: 3, method: [{ box: "tri", marks: 1 }] },
          markScheme: [`M1 for the sector \\(\\frac{${t}}{360} \\times \\pi \\times ${r}^{2}\\)`, `M1 for the triangle \\(\\frac{1}{2} \\times ${r}^{2} \\times \\sin ${t}^{\\circ}\\)`, `A1 for awrt ${s3(seg)}`],
          explanation: `Sector \\(= ${s3(sector)}\\); triangle \\(OAB = \\frac{1}{2} \\times ${r} \\times ${r} \\times \\sin ${t}^{\\circ} = ${s3(tri)}\\)\nSegment \\(= ${s3(sector)} - ${s3(tri)} = ${s3(seg)}\\) cm\\(^{2}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the perimeter of the segment, giving your answer to 3 significant figures.",
          boxes: [{ id: "p", label: "", answer: three(arc + chord) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the chord \\(2 \\times ${r} \\times \\sin ${t / 2}^{\\circ}\\) (or the cosine rule)`, `A1 for awrt ${s3(arc + chord)}`],
          explanation: `Chord \\(AB = 2 \\times ${r} \\times \\sin ${t / 2}^{\\circ} = ${s3(chord)}\\); arc \\(= ${s3(arc)}\\)\nPerimeter \\(= ${s3(arc + chord)}\\) cm`
        }
      );
      return { stem, diagram: { svg, alt: `A sector OAB with radius ${r} cm and angle ${t} degrees, with the chord AB drawn dashed.` }, parts };
    }
    // hard: angle ODC = t, so angle COD = 90 − t; CD = r / tan t
    const cod = 90 - t;
    const cd = r / Math.tan(rad(t));
    const triangle = 0.5 * r * cd;
    const sec = (cod / 360) * Math.PI * r * r;
    const region = triangle - sec;
    const D: Vec = [5 / Math.cos(rad(cod)), 0];
    const n = Math.max(4, Math.round(cod / 8));
    const pts: Record<string, Vec> = { O: [0, 0], B: on(0), C: on(cod), D };
    for (let i = 1; i < n; i++) pts[`P${i}`] = on((cod * i) / n);
    const chain = ["B", ...Array.from({ length: n - 1 }, (_, i) => `P${i + 1}`), "C"];
    const svg = renderFigure({
      points: pts,
      segments: [{ from: "O", to: "D" }, { from: "O", to: "C" }, { from: "C", to: "D" }, ...chain.slice(1).map((p, i) => ({ from: chain[i], to: p }))],
      angles: [{ at: "D", from: "O", to: "C", text: `${t}°` }, { at: "C", from: "O", to: "D", right: true }],
      sideLabels: [{ from: "O", to: "C", text: `${r} cm` }],
      showPointNames: ["O", "B", "C", "D"]
    });
    const stem = `\\(B\\) and \\(C\\) are points on a circle with centre \\(O\\) and radius ${r} cm.\n\\(OBD\\) is a straight line, and \\(DC\\) is the tangent to the circle at \\(C\\)\nAngle \\(ODC = ${t}^{\\circ}\\)`;
    parts.push({
      id: "a",
      label: "",
      stem: "Calculate the area of the region inside triangle \\(OCD\\) but outside the sector \\(OBC\\), giving your answer to 3 significant figures.",
      boxes: [
        { id: "cd", label: "Working: the length of \\(CD\\)", answer: three(cd) },
        { id: "sec", label: "Working: the area of sector \\(OBC\\)", answer: three(sec) },
        { id: "a", label: "Area:", answer: three(region) }
      ],
      rule: { kind: "final", final: "a", marks: 4, method: [{ box: "cd", marks: 1 }, { box: "sec", marks: 2 }] },
      markScheme: ["M1 for angle \\(OCD = 90^{\\circ}\\) and \\(CD = \\frac{" + r + "}{\\tan " + t + "^{\\circ}}\\)", `M1 for angle \\(COD = ${cod}^{\\circ}\\)`, `M1 for the sector \\(\\frac{${cod}}{360} \\times \\pi \\times ${r}^{2}\\)`, `A1 for awrt ${s3(region)}`],
      explanation: `A tangent is perpendicular to the radius, so angle \\(OCD = 90^{\\circ}\\) and angle \\(COD = 180 - 90 - ${t} = ${cod}^{\\circ}\\)\n\\(CD = \\frac{${r}}{\\tan ${t}^{\\circ}} = ${s3(cd)}\\); triangle \\(OCD = \\frac{1}{2} \\times ${r} \\times ${s3(cd)} = ${s3(triangle)}\\)\nSector \\(OBC = \\frac{${cod}}{360} \\times \\pi \\times ${r}^{2} = ${s3(sec)}\\)\nRegion \\(= ${s3(triangle)} - ${s3(sec)} = ${s3(region)}\\) cm\\(^{2}\\)`
    });
    return { stem, diagram: { svg, alt: `A circle centre O with B and C on it; OBD is a straight line and DC is a tangent at C. Angle ODC is ${t} degrees and OC is ${r} cm.` }, parts };
  }
});
