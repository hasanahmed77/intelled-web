// CT4: chords, tangents and the intersecting chord properties (pattern catalogue: circle-theorems.md).
// Easy: the perpendicular from the centre bisects a chord: the distance from the centre, or the
// chord length (M1 half-chord, A1).
// Medium: two chords AB and CD cross at E inside the circle: a missing part (M1 AE × EB = CE × ED, A1);
// or a secant and a tangent from P: the tangent length (PT² = PA × PB).
// Hard: a diameter AC crossed by a chord BD at E: EC, then the radius (M1 M1 A1); or two secants
// from P: a missing length via an equation (M1 M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; c: number; v: number };

const fmt = (v: number) => String(Number(v.toPrecision(10)));
const on = (deg: number, r = 5): Vec => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
/** A point on the line through p and q at parameter t (p at 0, q at 1). */
const lerp = (p: Vec, q: Vec, t: number): Vec => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

export default defineTemplate<Params>({
  id: "mb1-circle-theorems-chords",
  subject: "maths-b",
  paper: 1,
  topic: "circle-theorems",
  specRefs: ["6K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CT4: perpendicular from the centre to a chord, intersecting chords inside and outside a circle, tangent lengths",
  pick: (rng) => ({ a: rng.int(2, 15), b: rng.int(2, 15), c: rng.int(2, 15), v: rng.int(0, 1) }),
  accept: ({ a, b, c, v }, difficulty) => {
    if (difficulty === "easy") return true; // lengths come from Pythagorean triples in build
    if (difficulty === "medium") return v === 0 ? Number.isInteger((a * b) / c) && c !== a && c !== b && (a * b) / c <= 30 : Number.isInteger(Math.sqrt(a * (a + b)));
    if (v === 0) return Number.isInteger((b * b) / a) && b > a && b <= 3 * a;
    // two secants: PA = a, AB = b (PB = a + b); PC = c, find CD with PC·PD = PA·PB
    return c !== a && Number.isInteger((a * (a + b)) / c) && (a * (a + b)) / c > c + 1;
  },
  build: ({ a, b, c, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure;
    let alt: string;
    if (difficulty === "easy") {
      // primitive Pythagorean triples, scaled by 1 to 3
      const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
      const [p0, q0, r] = TRIPLES[(a + b) % TRIPLES.length];
      // either shorter side can be the half-chord
      const [p, q] = b % 2 === 0 ? [p0, q0] : [q0, p0];
      const k = (c % 3) + 1;
      const [half, dist, rad] = [p * k, q * k, r * k];
      // chord AB, M its midpoint, OM ⟂ AB
      const t = Math.asin(half / rad);
      const A = on(-90 - (t * 180) / Math.PI);
      const B = on(-90 + (t * 180) / Math.PI);
      figure = {
        points: { O: [0, 0], A, B, M: [0, A[1]] },
        circles: [{ centre: "O", radius: 5 }],
        segments: [{ from: "A", to: "B" }, { from: "O", to: "M", dashed: true }, { from: "O", to: "B" }],
        angles: [{ at: "M", from: "B", to: "O", right: true }]
      };
      alt = `A circle with centre O and a chord AB. M is the midpoint of AB, and OM is drawn at right angles to AB. O is joined to B.`;
      if (v === 0) {
        stem = `\\(AB\\) is a chord of a circle with centre \\(O\\) and radius ${rad} cm.\n\\(M\\) is the midpoint of \\(AB\\), and \\(AB = ${2 * half}\\) cm.`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the length of \\(OM\\)",
          boxes: [{ id: "om", label: "", answer: { type: "number", value: dist }, commonErrors: [{ match: { type: "number", value: Math.sqrt(rad * rad - 4 * half * half) || 0.5, accuracy: { kind: "sf", sf: 3 } }, feedback: "\\(OM\\) meets \\(AB\\) at its midpoint, so use half of \\(AB\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${rad}^{2} - ${half}^{2}\\) (angle \\(OMB = 90^{\\circ}\\), \\(MB = ${half}\\))`, `A1 for ${dist}`],
          explanation: `The line from the centre to the midpoint of a chord is perpendicular to the chord, so triangle \\(OMB\\) has a right angle at \\(M\\) and \\(MB = ${half}\\) cm.\n\\(OM = \\sqrt{${rad}^{2} - ${half}^{2}} = \\sqrt{${rad * rad - half * half}} = ${dist}\\) cm`
        });
      } else {
        stem = `\\(AB\\) is a chord of a circle with centre \\(O\\) and radius ${rad} cm.\n\\(M\\) is the point on \\(AB\\) such that \\(OM\\) is perpendicular to \\(AB\\), and \\(OM = ${dist}\\) cm.`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the length of the chord \\(AB\\)",
          boxes: [
            { id: "mb", label: "Working: the length of \\(MB\\)", answer: { type: "number", value: half } },
            { id: "ab", label: "\\(AB =\\)", answer: { type: "number", value: 2 * half }, commonErrors: [{ match: { type: "number", value: half }, feedback: "That is \\(MB\\), half of the chord." }] }
          ],
          rule: { kind: "final", final: "ab", marks: 3, method: [{ box: "mb", marks: 2 }] },
          markScheme: [`M1 for \\(${rad}^{2} - ${dist}^{2}\\)`, `M1 for \\(MB = ${half}\\) (the perpendicular from the centre bisects the chord)`, `A1 for ${2 * half}`],
          explanation: `Triangle \\(OMB\\) has a right angle at \\(M\\): \\(MB = \\sqrt{${rad}^{2} - ${dist}^{2}} = ${half}\\) cm\nThe perpendicular from the centre bisects the chord, so \\(AB = 2 \\times ${half} = ${2 * half}\\) cm`
        });
      }
    } else if (difficulty === "medium") {
      if (v === 0) {
        // chords AB and CD cross at E: AE = a, EB = b, CE = c, ED = ab/c
        const d = (a * b) / c;
        const total1 = a + b;
        const A = on(150);
        const B = on(-20);
        // drawn roughly to the ratio, kept away from the ends of the chord
        const E = lerp(A, B, Math.min(0.7, Math.max(0.3, a / total1)));
        // C and D on the circle on a line through E (direction chosen so CE : ED looks right roughly)
        const C = on(70);
        const dir = [E[0] - C[0], E[1] - C[1]];
        // find D: second intersection of line C + s·dir with the circle
        const s = -2 * (C[0] * dir[0] + C[1] * dir[1]) / (dir[0] ** 2 + dir[1] ** 2);
        const D: Vec = [C[0] + s * dir[0], C[1] + s * dir[1]];
        figure = {
          points: { O: [0, 0], A, B, C, D, E },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "A", to: "B" }, { from: "C", to: "D" }]
        };
        alt = `A circle with chords AB and CD crossing at E inside the circle.`;
        stem = `The points \\(A\\), \\(B\\), \\(C\\) and \\(D\\) all lie on one circle. The chords \\(AB\\) and \\(CD\\) cross at \\(E\\)\n\\(AE = ${a}\\) cm, \\(EB = ${b}\\) cm and \\(CE = ${c}\\) cm`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the length of \\(ED\\)",
          boxes: [{ id: "ed", label: "", answer: { type: "number", value: d }, commonErrors: [{ match: { type: "number", value: (a * c) / b, accuracy: { kind: "sf", sf: 3 } }, feedback: "Multiply the two parts of the same chord: \\(AE \\times EB = CE \\times ED\\)" }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${a} \\times ${b} = ${c} \\times ED\\)`, `A1 for ${fmt(d)}`],
          explanation: `For chords crossing inside a circle, \\(AE \\times EB = CE \\times ED\\)\n\\(${a} \\times ${b} = ${c} \\times ED\\), so \\(ED = ${a * b} \\div ${c} = ${fmt(d)}\\) cm`
        });
      } else {
        // P outside; secant P–A–B with PA = a, AB = b; tangent PT: PT² = a(a + b)
        const t = Math.sqrt(a * (a + b));
        const P: Vec = [-12, 0];
        // the secant through the centre for a clean picture
        figure = {
          points: { P, A: on(180), B: on(0), T: on(180 - (Math.acos(5 / 12) * 180) / Math.PI), O: [0, 0] },
          circles: [{ centre: "O", radius: 5 }],
          segments: [{ from: "P", to: "B" }, { from: "P", to: "T" }]
        };
        alt = `A point P outside a circle. A straight line from P cuts the circle at A and then B. PT touches the circle at T.`;
        stem = `\\(P\\) is a point outside a circle. A straight line through \\(P\\) meets the circle at \\(A\\) and \\(B\\), and \\(PT\\) is a tangent to the circle at \\(T\\)\n\\(PA = ${a}\\) cm and \\(AB = ${b}\\) cm`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the length of \\(PT\\)",
          boxes: [{ id: "pt", label: "", answer: { type: "number", value: t }, commonErrors: [{ match: { type: "number", value: Math.sqrt(a * b), accuracy: { kind: "sf", sf: 3 } }, feedback: "Use the whole length \\(PB = PA + AB\\): \\(PT^{2} = PA \\times PB\\)" }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(PT^{2} = ${a} \\times ${a + b}\\)`, `A1 for ${fmt(t)}`],
          explanation: `For a tangent and a line through \\(P\\): \\(PT^{2} = PA \\times PB\\)\n\\(PB = ${a} + ${b} = ${a + b}\\), so \\(PT^{2} = ${a} \\times ${a + b} = ${a * (a + b)}\\) and \\(PT = ${fmt(t)}\\) cm`
        });
      }
    } else if (v === 0) {
      // diameter AC, chord BD ⟂ AC at E; AE = a, BE = ED = b → EC = b²/a, radius (a + EC)/2
      const ec = (b * b) / a;
      const r = (a + ec) / 2;
      const xE = -5 + (10 * a) / (a + ec);
      const yB = Math.sqrt(25 - xE * xE);
      figure = {
        points: { A: [-5, 0], C: [5, 0], E: [xE, 0], B: [xE, yB], D: [xE, -yB], O: [0, 0] },
        circles: [{ centre: "O", radius: 5 }],
        segments: [{ from: "A", to: "C" }, { from: "B", to: "D" }]
      };
      alt = `A circle with diameter AC. The chord BD crosses AC at E.`;
      stem = `The points \\(A\\), \\(B\\), \\(C\\) and \\(D\\) all lie on one circle. \\(AC\\) is a diameter, and the chord \\(BD\\) crosses it at \\(E\\)\n\\(AE = ${a}\\) cm, \\(BE = ${b}\\) cm and \\(ED = ${b}\\) cm`;
      parts.push({
        id: "a",
        label: "",
        stem: "Work out the radius of the circle.",
        boxes: [
          { id: "ec", label: "Working: the length of \\(EC\\)", answer: { type: "number", value: ec } },
          { id: "r", label: "Radius:", answer: { type: "number", value: r }, commonErrors: [{ match: { type: "number", value: a + ec }, feedback: "That is the diameter \\(AC\\); the radius is half of it." }] }
        ],
        rule: { kind: "final", final: "r", marks: 3, method: [{ box: "ec", marks: 1 }] },
        markScheme: [`M1 for \\(${a} \\times EC = ${b} \\times ${b}\\)`, `M1 for \\((${a} + ${fmt(ec)}) \\div 2\\)`, `A1 for ${fmt(r)}`],
        explanation: `Chords crossing inside a circle: \\(AE \\times EC = BE \\times ED\\)\n\\(${a} \\times EC = ${b * b}\\), so \\(EC = ${fmt(ec)}\\) cm\nDiameter \\(AC = ${a} + ${fmt(ec)} = ${fmt(a + ec)}\\), so the radius is \\(${fmt(r)}\\) cm`
      });
    } else {
      // two lines from P: P–A–B (PA = a, AB = b) and P–C–D (PC = c): PA·PB = PC·PD → CD = a(a + b)/c − c
      const pd = (a * (a + b)) / c;
      const cd = pd - c;
      const P: Vec = [-13, 0];
      const line = (angle: number) => {
        // intersections of the ray from P at `angle` degrees with the circle (radius 5 at the origin)
        const d: Vec = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
        const bq = P[0] * d[0] + P[1] * d[1];
        const disc = Math.sqrt(bq * bq - (P[0] ** 2 + P[1] ** 2 - 25));
        return [lerp(P, [P[0] + d[0], P[1] + d[1]], -bq - disc), lerp(P, [P[0] + d[0], P[1] + d[1]], -bq + disc)];
      };
      const [A, B] = line(12);
      const [C, D] = line(-10);
      figure = {
        points: { P, A, B, C, D, O: [0, 0] },
        circles: [{ centre: "O", radius: 5 }],
        segments: [{ from: "P", to: "B" }, { from: "P", to: "D" }]
      };
      alt = `A point P outside a circle. One straight line from P cuts the circle at A then B; another cuts it at C then D.`;
      stem = `\\(P\\) is a point outside a circle. One straight line from \\(P\\) meets the circle at \\(A\\) and \\(B\\); another meets it at \\(C\\) and \\(D\\)\n\\(PA = ${a}\\) cm, \\(AB = ${b}\\) cm and \\(PC = ${c}\\) cm`;
      parts.push({
        id: "a",
        label: "",
        stem: "Work out the length of \\(CD\\)",
        boxes: [
          { id: "pd", label: "Working: the length of \\(PD\\)", answer: { type: "number", value: pd } },
          { id: "cd", label: "\\(CD =\\)", answer: { type: "number", value: cd }, commonErrors: [{ match: { type: "number", value: pd }, feedback: "That is \\(PD\\); subtract \\(PC\\) to get \\(CD\\)." }] }
        ],
        rule: { kind: "final", final: "cd", marks: 3, method: [{ box: "pd", marks: 2 }] },
        markScheme: [`M1 for \\(${a} \\times ${a + b} = ${c} \\times PD\\)`, `M1 for \\(PD = ${fmt(pd)}\\)`, `A1 for ${fmt(cd)}`],
        explanation: `For two lines from a point outside a circle: \\(PA \\times PB = PC \\times PD\\)\n\\(${a} \\times ${a + b} = ${c} \\times PD\\), so \\(PD = ${fmt(pd)}\\) cm\n\\(CD = ${fmt(pd)} - ${c} = ${fmt(cd)}\\) cm`
      });
    }
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
