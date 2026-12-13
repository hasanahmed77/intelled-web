// PY1, PY2, PY4: Pythagoras' theorem in 2D (pattern catalogue: pythagoras.md).
// Easy: right-angled triangle ABC: the hypotenuse or a shorter side (M1 squares, A1), to 3 s.f.
// or exact when the sides make a triple.
// Medium: an isosceles triangle (height and area), or a rhombus/kite from its diagonals (a side),
// or the distance between two points.
// Hard: two right-angled triangles sharing a side (find a far side via the shared one, M1 M1 A1);
// or a chord at a distance from the centre of a circle, radius from the circle (r² = (r − d)² + h²).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; c: number; v: number; s: number };

const fmt = (v: number) => String(Number(v.toPrecision(12)));
const sf3 = (v: number) => Number(v.toPrecision(3));
const br = (v: number) => (v < 0 ? `(${v})` : String(v));
/** The answer: exact when it is whole (or one decimal place), else to 3 significant figures. */
function len(v: number) {
  const exact = Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;
  return exact
    ? { spec: { type: "number" as const, value: Number(v.toFixed(1)) }, text: fmt(Number(v.toFixed(1))), note: "" }
    : { spec: { type: "number" as const, value: v, accuracy: { kind: "sf" as const, sf: 3 } }, text: v.toPrecision(3), note: " (3 s.f.)" };
}

export default defineTemplate<Params>({
  id: "mb1-pythagoras-two-d",
  subject: "maths-b",
  paper: 1,
  topic: "pythagoras",
  specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PY1, PY2, PY4: missing sides of right-angled triangles, inside other shapes, and across two triangles",
  pick: (rng) => ({ a: rng.int(3, 30), b: rng.int(3, 30), c: rng.int(2, 25), v: rng.int(0, 2), s: rng.pick([1, 0.5]) }),
  accept: ({ a, b, c, v }, difficulty) => {
    if (difficulty === "easy") return v === 2 ? true : a !== b;
    if (difficulty === "medium") return v === 0 ? b > a : v === 1 ? a <= 15 && b <= 15 : b !== 12;
    if (v === 2) return c < b && b <= 3 * c;
    return a !== b && c !== a;
  },
  build: ({ a, b, c, v, s }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure | undefined;
    let alt = "";
    if (difficulty === "easy") {
      const [p, q] = [a * s, b * s];
      const findHyp = v !== 0;
      // find the hypotenuse BC from AB, AC; or a shorter side AC from AB and BC (BC = the larger)
      const hyp = findHyp ? Math.hypot(p, q) : Math.max(p, q) + c * s;
      const short = Math.min(p, q);
      const ans = findHyp ? hyp : Math.sqrt(hyp * hyp - short * short);
      const L = len(ans);
      figure = {
        points: { A: [0, 0], B: [0, 3], C: [4, 0] },
        polygons: [["A", "B", "C"]],
        angles: [{ at: "A", from: "B", to: "C", right: true }],
        sideLabels: findHyp ? [{ from: "A", to: "B", text: `${fmt(p)} cm` }, { from: "C", to: "A", text: `${fmt(q)} cm` }] : [{ from: "A", to: "B", text: `${fmt(short)} cm` }, { from: "B", to: "C", text: `${fmt(hyp)} cm` }]
      };
      alt = findHyp ? `Right-angled triangle ABC with the right angle at A, AB = ${fmt(p)} cm and AC = ${fmt(q)} cm.` : `Right-angled triangle ABC with the right angle at A, AB = ${fmt(short)} cm and BC = ${fmt(hyp)} cm.`;
      stem = findHyp ? `\\(ABC\\) is a right-angled triangle with angle \\(BAC = 90^{\\circ}\\)\n\\(AB = ${fmt(p)}\\) cm and \\(AC = ${fmt(q)}\\) cm` : `\\(ABC\\) is a right-angled triangle with angle \\(BAC = 90^{\\circ}\\)\n\\(AB = ${fmt(short)}\\) cm and \\(BC = ${fmt(hyp)}\\) cm`;
      const target = findHyp ? "BC" : "AC";
      const wrong = findHyp ? Math.sqrt(Math.abs(q * q - p * p)) : Math.hypot(hyp, short);
      parts.push({
        id: "a",
        label: "",
        stem: `Calculate the length of \\(${target}\\)${L.note ? ", giving your answer to 3 significant figures" : ""}.`,
        boxes: [{ id: "l", label: "", answer: L.spec, commonErrors: wrong.toPrecision(3) === ans.toPrecision(3) ? [] : [{ match: { type: "number", value: wrong, accuracy: { kind: "sf", sf: 3 } }, feedback: findHyp ? "\\(BC\\) is the hypotenuse, so add the squares." : "\\(BC\\) is the hypotenuse, so subtract: \\(AC^{2} = BC^{2} - AB^{2}\\)" }] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [findHyp ? `M1 for \\(${fmt(p)}^{2} + ${fmt(q)}^{2}\\)` : `M1 for \\(${fmt(hyp)}^{2} - ${fmt(short)}^{2}\\)`, `A1 for ${L.text}`],
        explanation: findHyp
          ? `\\(BC^{2} = ${fmt(p)}^{2} + ${fmt(q)}^{2} = ${fmt(p * p + q * q)}\\)\n\\(BC = \\sqrt{${fmt(p * p + q * q)}} = ${L.text}\\) cm${L.note}`
          : `\\(AC^{2} = ${fmt(hyp)}^{2} - ${fmt(short)}^{2} = ${fmt(hyp * hyp - short * short)}\\)\n\\(AC = \\sqrt{${fmt(hyp * hyp - short * short)}} = ${L.text}\\) cm${L.note}`
      });
    } else if (difficulty === "medium") {
      if (v === 0) {
        // isosceles triangle PQR, PQ = PR = b, QR = 2a: height, then area
        const h = Math.sqrt(b * b - a * a);
        const H = len(h);
        figure = {
          points: { P: [0, 4], Q: [-2.5, 0], R: [2.5, 0], M: [0, 0] },
          polygons: [["P", "Q", "R"]],
          segments: [{ from: "P", to: "M", dashed: true }],
          angles: [{ at: "M", from: "R", to: "P", right: true }],
          sideLabels: [{ from: "Q", to: "P", text: `${b} cm` }, { from: "R", to: "Q", text: `${2 * a} cm` }]
        };
        alt = `Isosceles triangle PQR with PQ = PR = ${b} cm and QR = ${2 * a} cm; M is the midpoint of QR, joined to P by a dashed line at right angles to QR.`;
        stem = `\\(PQR\\) is an isosceles triangle with \\(PQ = PR = ${b}\\) cm and \\(QR = ${2 * a}\\) cm.\n\\(M\\) is the midpoint of \\(QR\\)`;
        const area = a * h;
        const A = len(area);
        parts.push(
          {
            id: "a",
            label: "(a)",
            stem: `Calculate the length of \\(PM\\)${H.note ? ", giving your answer to 3 significant figures" : ""}.`,
            boxes: [{ id: "h", label: "", answer: H.spec, commonErrors: [{ match: { type: "number", value: Math.sqrt(b * b - 4 * a * a) || 0.001, accuracy: { kind: "sf", sf: 3 } }, feedback: "\\(QM\\) is half of \\(QR\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(${b}^{2} - ${a}^{2}\\)`, `A1 for ${H.text}`],
            explanation: `\\(QM = ${a}\\) cm, so \\(PM^{2} = ${b}^{2} - ${a}^{2} = ${b * b - a * a}\\)\n\\(PM = ${H.text}\\) cm${H.note}`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Calculate the area of triangle \\(PQR\\)${A.note ? ", giving your answer to 3 significant figures" : ""}.`,
            boxes: [{ id: "area", label: "", answer: { ...A.spec, ...(A.note ? { accuracy: { kind: "range" as const, min: sf3(area - a * 0.06 - 0.5), max: sf3(area + a * 0.06 + 0.5) } } : {}) } }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${A.text} (ft their \\(PM\\))`],
            explanation: `Area \\(= \\frac{1}{2} \\times ${2 * a} \\times ${H.text} = ${A.text}\\) cm\\(^{2}\\)`
          }
        );
      } else if (v === 1) {
        // rhombus with diagonals 2a and 2b: a side
        const side = Math.hypot(a, b);
        const L = len(side);
        figure = {
          points: { A: [0, 3], B: [4, 0], C: [0, -3], D: [-4, 0], E: [0, 0] },
          polygons: [["A", "B", "C", "D"]],
          segments: [{ from: "A", to: "C", dashed: true }, { from: "B", to: "D", dashed: true }],
          angles: [{ at: "E", from: "B", to: "A", right: true }]
        };
        alt = `Rhombus ABCD with its diagonals AC and BD crossing at E at right angles.`;
        stem = `\\(ABCD\\) is a rhombus. Its diagonals cross at \\(E\\).\n\\(AC = ${2 * a}\\) cm and \\(BD = ${2 * b}\\) cm`;
        parts.push({
          id: "a",
          label: "",
          stem: `Calculate the perimeter of the rhombus${L.note ? ", giving your answer to 3 significant figures" : ""}.`,
          boxes: [
            { id: "s", label: "Working: the length of \\(AB\\)", answer: L.spec },
            { id: "p", label: "Perimeter:", answer: len(4 * side).spec }
          ],
          rule: { kind: "final", final: "p", marks: 3, method: [{ box: "s", marks: 2 }] },
          markScheme: [`M1 for \\(${a}^{2} + ${b}^{2}\\) (half of each diagonal; the diagonals of a rhombus bisect each other at right angles)`, `M1 for \\(4 \\times\\) their \\(AB\\)`, `A1 for ${len(4 * side).text}`],
          explanation: `The diagonals bisect each other at right angles, so \\(AE = ${a}\\), \\(BE = ${b}\\)\n\\(AB = \\sqrt{${a}^{2} + ${b}^{2}} = \\sqrt{${a * a + b * b}} = ${L.text}\\)\nPerimeter \\(= 4 \\times AB = ${len(4 * side).text}\\) cm`
        });
      } else {
        const [x1, y1] = [c - 10, a - 12];
        const [x2, y2] = [x1 + b - 12, y1 + (c % 9) + 2];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const d = Math.hypot(dx, dy);
        const L = len(d);
        stem = `\\(A\\) is the point \\((${x1}, ${y1})\\) and \\(B\\) is the point \\((${x2}, ${y2})\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: `Calculate the length of \\(AB\\)${L.note ? ", giving your answer to 3 significant figures" : ""}.`,
          boxes: [{ id: "d", label: "", answer: L.spec }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${br(dx)}^{2} + ${br(dy)}^{2}\\)`, `A1 for ${L.text}`],
          explanation: `Across: \\(${x2} - (${x1}) = ${dx}\\); up: \\(${y2} - (${y1}) = ${dy}\\)\n\\(AB = \\sqrt{${br(dx)}^{2} + ${br(dy)}^{2}} = \\sqrt{${dx * dx + dy * dy}} = ${L.text}\\)${L.note}`
        });
      }
    } else if (v === 2) {
      // chord of length 2h at distance d from the centre... built as: radius r, AE = c (shorter part of the diameter), BE = h
      // A, C ends of a diameter; BD a chord at right angles to AC through E; AE = c, BE = b → EC = b²/c, r = (c + b²/c)/2
      const ec = (b * b) / c;
      const r = (c + ec) / 2;
      const R = len(r);
      figure = {
        points: { A: [-5, 0], C: [5, 0], O: [0, 0], E: [-5 + (10 * c) / (c + ec), 0], B: [-5 + (10 * c) / (c + ec), (10 * b) / (c + ec)], D: [-5 + (10 * c) / (c + ec), (-10 * b) / (c + ec)] },
        circles: [{ centre: "O", radius: 5 }],
        segments: [{ from: "A", to: "C" }, { from: "B", to: "D" }, { from: "O", to: "B", dashed: true }],
        angles: [{ at: "E", from: "C", to: "B", right: true }]
      };
      alt = `A circle with centre O and diameter AC. The chord BD crosses AC at E at right angles; O is joined to B by a dashed line.`;
      stem = `\\(AC\\) is a diameter of a circle with centre \\(O\\), and \\(B\\) and \\(D\\) lie on the circle.\nThe chord \\(BD\\) crosses \\(AC\\) at \\(E\\), at right angles.\n\\(AE = ${c}\\) cm and \\(BE = ${b}\\) cm`;
      parts.push({
        id: "a",
        label: "",
        stem: `Find the radius of the circle${R.note ? ", giving your answer to 3 significant figures" : ""}.`,
        boxes: [
          { id: "eq", label: "Working: an equation in the radius \\(r\\)", answer: { type: "equation", value: `r^2 = (r - ${c})^2 + ${b * b}`, variables: ["r"] } },
          { id: "r", label: "\\(r =\\)", answer: R.spec }
        ],
        rule: { kind: "final", final: "r", marks: 3, method: [{ box: "eq", marks: 2 }] },
        markScheme: [`M1 for \\(OE = r - ${c}\\) (or \\(${c} - r\\))`, `M1 for \\(r^{2} = (r - ${c})^{2} + ${b}^{2}\\)`, `A1 for ${R.text}`],
        explanation: `\\(OB = r\\) and \\(OE = r - ${c}\\). In right-angled triangle \\(OEB\\): \\(r^{2} = (r - ${c})^{2} + ${b}^{2}\\)\n\\(0 = -${2 * c}r + ${c * c} + ${b * b}\\), so \\(r = \\frac{${c * c + b * b}}{${2 * c}} = ${R.text}\\) cm${R.note}`
      });
    } else {
      // ABC with D on BC, AD ⟂ BC: AB = sqrt(a² + c²) given; DC = b given; find AC (via AD)
      const ab = Math.hypot(a, c);
      const AB = Number(ab.toFixed(1));
      const ad2 = AB * AB - c * c;
      const ac = Math.sqrt(ad2 + b * b);
      const L = len(ac);
      figure = {
        points: { A: [c * 0.3, a * 0.3], B: [0, 0], D: [c * 0.3, 0], C: [(c + b) * 0.3, 0] },
        polygons: [["A", "B", "C"]],
        segments: [{ from: "A", to: "D" }],
        angles: [{ at: "D", from: "C", to: "A", right: true }],
        sideLabels: [{ from: "B", to: "A", text: `${fmt(AB)} cm` }]
      };
      alt = `Triangle ABC with D on BC and AD perpendicular to BC. AB = ${fmt(AB)} cm, BD = ${c} cm and DC = ${b} cm.`;
      stem = `In triangle \\(ABC\\), \\(D\\) is the point on \\(BC\\) such that \\(AD\\) is perpendicular to \\(BC\\)\n\\(AB = ${fmt(AB)}\\) cm, \\(BD = ${c}\\) cm and \\(DC = ${b}\\) cm`;
      const ADv = Math.sqrt(ad2);
      parts.push({
        id: "a",
        label: "",
        stem: `Calculate the length of \\(AC\\)${L.note ? ", giving your answer to 3 significant figures" : ""}.`,
        boxes: [
          { id: "ad", label: "Working: the length of \\(AD\\)", answer: { type: "number", value: ADv, accuracy: { kind: "sf", sf: 3 } } },
          { id: "ac", label: "\\(AC =\\)", answer: L.spec }
        ],
        rule: { kind: "final", final: "ac", marks: 3, method: [{ box: "ad", marks: 1 }] },
        markScheme: [`M1 for \\(AD^{2} = ${fmt(AB)}^{2} - ${c}^{2}\\)`, `M1 for \\(AC^{2} = AD^{2} + ${b}^{2}\\)`, `A1 for ${L.text}`],
        explanation: `\\(AD^{2} = ${fmt(AB)}^{2} - ${c}^{2} = ${fmt(ad2)}\\) (\\(AD = ${sf3(ADv)}\\) cm)\n\\(AC^{2} = ${fmt(ad2)} + ${b}^{2} = ${fmt(ad2 + b * b)}\\)\n\\(AC = ${L.text}\\) cm${L.note}`
      });
    }
    return { stem, ...(figure ? { diagram: { svg: renderFigure(figure), alt } } : {}), parts };
  }
});
