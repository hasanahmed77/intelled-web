// AS1, AS2: arcs and sectors in terms of π (pattern catalogue: arcs-and-sectors.md).
// Easy: a sector of radius r and angle θ: the arc length (M1 A1) and the area (M1 A1), in terms of π.
// Medium: the perimeter of the sector, in the form a + bπ (M1 arc, M1 add two radii, A1).
// Hard: the area of a sector is kπ and its angle is θ: the radius (M1 equation, A1), then the
// perimeter (B1); or the arc length and radius give the angle (M1 equation, A1), then the area (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { r: number; t: number; v: number };

const ANGLES = [30, 40, 45, 60, 72, 80, 90, 120, 135, 150, 160, 200, 210, 240, 270, 300];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** k·π for a fraction k = n/d, as an exact answer and as LaTeX. */
const piFrac = (n: number, d: number) => {
  const g = gcd(n, d);
  const [p, q] = [n / g, d / g];
  return { value: q === 1 ? `${p}π` : `${p}π/${q}`, tex: q === 1 ? `${p === 1 ? "" : p}\\pi` : `\\frac{${p === 1 ? "" : p}\\pi}{${q}}`, whole: q === 1 };
};

export default defineTemplate<Params>({
  id: "mb1-arcs-and-sectors-exact",
  subject: "maths-b",
  paper: 1,
  topic: "arcs-and-sectors",
  specRefs: ["7D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS1, AS2: arc length, sector area and perimeter in terms of π, and a radius from a sector area",
  pick: (rng) => ({ r: rng.int(2, 18), t: rng.pick(ANGLES), v: rng.int(0, 1) }),
  accept: ({ r, t, v }, difficulty) => {
    // keep the answers as simple multiples of π (denominator at most 3 on Easy, whole on Hard)
    const arc = piFrac(2 * r * t, 360);
    const area = piFrac(r * r * t, 360);
    if (difficulty === "hard") return v === 0 ? area.whole && Number(arc.value.split("/")[1] ?? 1) <= 3 : Number(arc.value.split("/")[1] ?? 1) <= 3 && Number(area.value.split("/")[1] ?? 1) <= 3;
    return Number(arc.value.split("/")[1] ?? 1) <= 3 && Number(area.value.split("/")[1] ?? 1) <= 3;
  },
  build: ({ r, t, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    const arc = piFrac(2 * r * t, 360);
    const area = piFrac(r * r * t, 360);
    const half = t / 2;
    const toPt = (deg: number): Vec => [5 * Math.cos((deg * Math.PI) / 180), 5 * Math.sin((deg * Math.PI) / 180)];
    const start = 90 - half;
    const pts: Record<string, Vec> = { O: [0, 0], A: toPt(start), B: toPt(start + t) };
    const n = Math.max(4, Math.round(t / 10));
    for (let i = 1; i < n; i++) pts[`P${i}`] = toPt(start + (t * i) / n);
    const chain = ["A", ...Array.from({ length: n - 1 }, (_, i) => `P${i + 1}`), "B"];
    const svg = renderFigure({
      points: pts,
      segments: [{ from: "O", to: "A" }, { from: "O", to: "B" }, ...chain.slice(1).map((p, i) => ({ from: chain[i], to: p }))],
      angles: [{ at: "O", from: "A", to: "B", text: `${t}°` }],
      sideLabels: difficulty === "hard" && v === 0 ? [] : [{ from: "O", to: "A", text: `${r} cm` }],
      showPointNames: ["O", "A", "B"]
    });
    const alt = `A sector OAB of a circle with centre O and angle AOB = ${t} degrees${difficulty === "hard" && v === 0 ? "" : `; the radius is ${r} cm`}.`;
    const arcWork = `\\(\\frac{${t}}{360} \\times 2\\pi \\times ${r} = ${arc.tex}\\)`;
    if (difficulty === "easy") {
      const stem = `\\(OAB\\) is a sector of a circle with centre \\(O\\) and radius ${r} cm.\nAngle \\(AOB = ${t}^{\\circ}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the length of the arc \\(AB\\). Give your answer in terms of \\(\\pi\\)",
          boxes: [{ id: "arc", label: "", answer: { type: "exact", value: arc.value } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${t}}{360} \\times 2\\pi \\times ${r}\\)`, `A1 for \\(${arc.tex}\\)`],
          explanation: `Arc length \\(= \\frac{\\theta}{360} \\times 2\\pi r = \\) ${arcWork} cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the area of the sector. Give your answer in terms of \\(\\pi\\)",
          boxes: [{ id: "area", label: "", answer: { type: "exact", value: area.value } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${t}}{360} \\times \\pi \\times ${r}^{2}\\)`, `A1 for \\(${area.tex}\\)`],
          explanation: `Area \\(= \\frac{\\theta}{360} \\times \\pi r^{2} = \\frac{${t}}{360} \\times \\pi \\times ${r}^{2} = ${area.tex}\\) cm\\(^{2}\\)`
        }
      );
      return { stem, diagram: { svg, alt }, parts };
    }
    if (difficulty === "medium") {
      const stem = `\\(OAB\\) is a sector of a circle with centre \\(O\\) and radius ${r} cm.\nAngle \\(AOB = ${t}^{\\circ}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the perimeter of the sector. Give your answer in the form \\(a + b\\pi\\), where \\(a\\) and \\(b\\) are numbers.",
        boxes: [
          { id: "arc", label: "Working: the arc length", answer: { type: "exact", value: arc.value } },
          { id: "p", label: "Perimeter:", answer: { type: "exact", value: `${2 * r} + ${arc.value}` }, commonErrors: [{ match: { type: "exact", value: arc.value }, feedback: "The perimeter also includes the two radii \\(OA\\) and \\(OB\\)." }] }
        ],
        rule: { kind: "final", final: "p", marks: 3, method: [{ box: "arc", marks: 1 }] },
        markScheme: [`M1 for the arc ${arcWork}`, `M1 for adding two radii, \\(2 \\times ${r}\\)`, `A1 for \\(${2 * r} + ${arc.tex}\\)`],
        explanation: `Arc: ${arcWork}\nPerimeter \\(= ${r} + ${r} + ${arc.tex} = ${2 * r} + ${arc.tex}\\) cm`
      });
      return { stem, diagram: { svg, alt }, parts };
    }
    if (v === 1) {
      // the arc length and radius are given: the angle, then the area
      const stem = `\\(OAB\\) is a sector of a circle with centre \\(O\\) and radius ${r} cm.\nThe length of the arc \\(AB\\) is \\(${arc.tex}\\) cm.`;
      const svg2 = svg.replace(`>${t}°<`, ">θ<");
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the size of angle \\(AOB\\)",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\), where angle \\(AOB = x^{\\circ}\\)", answer: { type: "equation", value: `x/360 * 2 * pi * ${r} = ${arc.value.replace("π", "*pi")}`, variables: ["x"] } },
            { id: "t", label: "Angle \\(AOB =\\)", answer: { type: "number", value: t } }
          ],
          rule: { kind: "final", final: "t", marks: 3, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for \\(\\frac{x}{360} \\times 2\\pi \\times ${r} = ${arc.tex}\\)`, `M1 for \\(x = \\frac{${arc.tex}}{${2 * r}\\pi} \\times 360\\)`, `A1 for ${t}`],
          explanation: `\\(\\frac{x}{360} \\times 2\\pi \\times ${r} = ${arc.tex}\\)\nThe full circumference is \\(${2 * r}\\pi\\), so \\(x = \\frac{${arc.tex}}{${2 * r}\\pi} \\times 360 = ${t}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the area of the sector. Give your answer in terms of \\(\\pi\\)",
          boxes: [{ id: "area", label: "", answer: { type: "exact", value: area.value } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${area.tex}\\) (ft their angle)`],
          explanation: `\\(\\frac{${t}}{360} \\times \\pi \\times ${r}^{2} = ${area.tex}\\) cm\\(^{2}\\)`
        }
      );
      return { stem, diagram: { svg: svg2, alt: `A sector OAB of a circle with centre O, radius ${r} cm; angle AOB is marked θ.` }, parts };
    }
    const stem = `\\(OAB\\) is a sector of a circle with centre \\(O\\)\nAngle \\(AOB = ${t}^{\\circ}\\) and the area of the sector is \\(${area.tex}\\) cm\\(^{2}\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the radius of the circle.",
        boxes: [
          { id: "eq", label: "Working: an equation in \\(r\\)", answer: { type: "equation", value: `${t}/360 * pi * r^2 = ${area.value.replace("π", "*pi")}`, variables: ["r"] } },
          { id: "r", label: "\\(r =\\)", answer: { type: "number", value: r } }
        ],
        rule: { kind: "final", final: "r", marks: 3, method: [{ box: "eq", marks: 1 }] },
        markScheme: [`M1 for \\(\\frac{${t}}{360} \\times \\pi r^{2} = ${area.tex}\\)`, `M1 for \\(r^{2} = ${r * r}\\)`, `A1 for ${r}`],
        explanation: `\\(\\frac{${t}}{360} \\times \\pi r^{2} = ${area.tex}\\)\n\\(r^{2} = ${r * r}\\), so \\(r = ${r}\\) cm`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Find the perimeter of the sector, in the form \\(a + b\\pi\\)",
        boxes: [{ id: "p", label: "", answer: { type: "exact", value: `${2 * r} + ${arc.value}` } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${2 * r} + ${arc.tex}\\) (ft their \\(r\\))`],
        explanation: `Arc: ${arcWork}; perimeter \\(= ${2 * r} + ${arc.tex}\\) cm`
      }
    );
    return { stem, diagram: { svg, alt }, parts };
  }
});
