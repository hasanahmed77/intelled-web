// Radians, arcs and sectors (pattern catalogue:
// content/further-pure/analysis/patterns/radians.md).
import { renderFigure } from "@/features/content/diagrams/geometry";
import type { QuestionContent } from "@/features/content/template";
import type { EquationSpec, ExactSpec, InequalitySpec, NumberSpec } from "@/features/marking/types";
import { exactSpec } from "./calculus";
import type { Pattern } from "./logs";
import { add, div, latex, mul, Q, text, value, type Q as Rat } from "./rational";

/**
 * Answer correct to 3 s.f. (awrt): anything within half a unit of the third
 * significant figure either side, so a value that is exactly half way (85.05)
 * accepts both roundings.
 */
export const sf3 = (n: number): NumberSpec => {
  const u = 10 ** (Math.floor(Math.log10(Math.abs(n))) - 2);
  return { type: "number", value: n, accuracy: { kind: "range", min: n - u / 2 - 1e-9, max: n + u / 2 + 1e-9 } };
};
const num = (n: number): NumberSpec => ({ type: "number", value: n });
const ineq = (v: string): InequalitySpec => ({ type: "inequality", variable: "r", value: v });
/** 3 significant figures for display, without trailing zeros beyond what's needed. */
export const fmt3 = (n: number) => String(Number((n * (1 + 1e-12)).toPrecision(3)));
/** A decimal for display: 1.2, 0.85 (at most 4 dp). */
const dec = (n: number) => String(Number(n.toFixed(4)));
const DEG = 180 / Math.PI;

/** A sector OAB symmetric about the vertical, angle θ (radians) at O. */
export function sectorFigure(theta: number, rLabel: string, thetaLabel: string, shade: "sector" | "segment"): string {
  const r = 4;
  const a = Math.PI / 2 - theta / 2;
  const b = Math.PI / 2 + theta / 2;
  return renderFigure({
    points: { O: [0, 0], A: [r * Math.cos(a), r * Math.sin(a)], B: [r * Math.cos(b), r * Math.sin(b)] },
    arcs:
      shade === "sector"
        ? [{ centre: "O", radius: r, from: a * DEG, to: b * DEG, kind: "sector", shaded: true }]
        : [
            { centre: "O", radius: r, from: a * DEG, to: b * DEG, kind: "sector" },
            { centre: "O", radius: r, from: a * DEG, to: b * DEG, kind: "segment", shaded: true }
          ],
    sideLabels: rLabel ? [{ from: "O", to: "A", text: rLabel }] : [],
    angles: thetaLabel ? [{ at: "O", from: "A", to: "B", text: thetaLabel }] : []
  });
}

/** Two circles of radius r with centres d apart; the overlap shaded. */
export function lensFigure(r: number, d: number): string {
  const s = 4 / r;
  const R = r * s;
  const D = d * s;
  const alpha = Math.acos(d / (2 * r)) * DEG;
  const h = Math.sqrt(R * R - (D * D) / 4);
  return renderFigure({
    points: { P: [0, 0], Q: [D, 0], X: [D / 2, h], Y: [D / 2, -h] },
    circles: [
      { centre: "P", radius: R },
      { centre: "Q", radius: R }
    ],
    arcs: [
      { centre: "P", radius: R, from: -alpha, to: alpha, kind: "segment", shaded: true },
      { centre: "Q", radius: R, from: 180 - alpha, to: 180 + alpha, kind: "segment", shaded: true }
    ],
    segments: [
      { from: "P", to: "Q", dashed: true },
      { from: "X", to: "Y", dashed: true }
    ]
  });
}

// ---------------------------------------------------------------------------
// RD1 · Arc length and sector area
// ---------------------------------------------------------------------------

/**
 * easy:   r and θ given → arc length and area; or r and arc length → θ and area
 * medium: r and perimeter → θ (exact), then area (exact)
 * hard:   perimeter and area → quadratic in r; θ < 1 picks the root
 */
type RD1 = { form: number; r: number; t: number; P: number; r2: number };

export const rd1: Pattern<RD1> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") {
      const r2 = rng.int(1, 6);
      return { form: 0, r: rng.int(2 * r2 + 1, 2 * r2 + 9), t: 0, P: 0, r2 };
    }
    const r = rng.int(3, 15);
    return { form: rng.int(0, 1), r, t: rng.int(5, 28), P: 2 * r + rng.int(Math.ceil(r / 2), 3 * r), r2: 0 };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return (v.P - 2 * v.r) % v.r !== 0;
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const theta = v.t / 10;
      const s = v.r * theta;
      const area = 0.5 * v.r * v.r * theta;
      if (v.form === 0) {
        return {
          stem: `\\(OAB\\) is a sector of a circle, centre \\(O\\), radius \\(${v.r}\\) cm. Angle \\(AOB\\) measures \\(${dec(theta)}\\) radians.`,
          diagram: { svg: sectorFigure(theta, `${v.r} cm`, `${dec(theta)}`, "sector"), alt: `A sector of a circle with radius ${v.r} cm and angle ${dec(theta)} radians at the centre O.` },
          parts: [
            {
              id: "a",
              label: "(a)",
              stem: "Find the length of the arc \\(AB\\). Give your answer to 3 significant figures where necessary.",
              boxes: [{ id: "s", label: "Arc length (cm):", answer: sf3(s) }],
              rule: { kind: "all", marks: 2 },
              markScheme: ["M1 for \\(s = r\\theta\\)", `A1 for \\(${fmt3(s)}\\)`],
              explanation: `\\(s = r\\theta = ${v.r} \\times ${dec(theta)} = ${dec(s)}\\) cm.`
            },
            {
              id: "b",
              label: "(b)",
              stem: "Find the area of the sector. Give your answer to 3 significant figures where necessary.",
              boxes: [{ id: "area", label: "Area (cm²):", answer: sf3(area), commonErrors: [{ match: sf3(v.r * v.r * theta), feedback: "The area of a sector is \\(\\frac{1}{2}r^{2}\\theta\\): don't forget the half." }] }],
              rule: { kind: "all", marks: 2 },
              markScheme: ["M1 for \\(A = \\frac{1}{2}r^{2}\\theta\\)", `A1 for \\(${fmt3(area)}\\)`],
              explanation: `\\(A = \\frac{1}{2} \\times ${v.r}^{2} \\times ${dec(theta)} = ${dec(area)}\\) cm².`
            }
          ]
        };
      }
      return {
        stem: `\\(OAB\\) is a sector of a circle, centre \\(O\\), radius \\(${v.r}\\) cm. Its arc \\(AB\\) is \\(${dec(s)}\\) cm long.`,
        diagram: { svg: sectorFigure(theta, `${v.r} cm`, "θ", "sector"), alt: `A sector of a circle with radius ${v.r} cm and angle θ at the centre O.` },
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the angle \\(AOB\\), \\(\\theta\\), in radians.",
            boxes: [{ id: "theta", label: "\\(\\theta =\\)", answer: sf3(theta), commonErrors: [{ match: sf3(theta * DEG), feedback: "Give the angle in radians, not degrees: \\(\\theta = \\frac{s}{r}\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: ["M1 for \\(\\theta = \\frac{s}{r}\\)", `A1 for \\(${dec(theta)}\\)`],
            explanation: `\\(\\theta = \\frac{s}{r} = \\frac{${dec(s)}}{${v.r}} = ${dec(theta)}\\) radians.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the perimeter and the area of the sector. Give your answers to 3 significant figures where necessary.",
            boxes: [
              { id: "perim", label: "Perimeter (cm):", answer: sf3(s + 2 * v.r), commonErrors: [{ match: sf3(s), feedback: "The perimeter is the arc plus the two radii." }] },
              { id: "area", label: "Area (cm²):", answer: sf3(area) }
            ],
            rule: { kind: "each", marks: { perim: 1, area: 1 } },
            markScheme: [`B1 for the perimeter \\(${fmt3(s + 2 * v.r)}\\)`, `B1ft for the area \\(${fmt3(area)}\\)`],
            explanation: `Perimeter \\(= ${dec(s)} + 2 \\times ${v.r} = ${dec(s + 2 * v.r)}\\) cm. Area \\(= \\frac{1}{2} \\times ${v.r}^{2} \\times ${dec(theta)} = ${dec(area)}\\) cm².`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const theta = Q(v.P - 2 * v.r, v.r);
      const area = Q(v.r * (v.P - 2 * v.r), 2);
      return {
        stem: `A sector of a circle has radius \\(${v.r}\\) cm and angle \\(\\theta\\) radians at the centre. The perimeter of the sector is \\(${v.P}\\) cm.`,
        diagram: { svg: sectorFigure(value(theta), `${v.r} cm`, "θ", "sector"), alt: `A sector of a circle with radius ${v.r} cm and angle θ at the centre.` },
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the exact value of \\(\\theta\\).",
            boxes: [{ id: "theta", label: "\\(\\theta =\\)", answer: exactSpec(theta), commonErrors: [{ match: exactSpec(Q(v.P, v.r)), feedback: "The perimeter includes the two radii: \\(2r + r\\theta = P\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(2 \\times ${v.r} + ${v.r}\\theta = ${v.P}\\)`, `A1 for \\(${latex(theta)}\\)`],
            explanation: `\\(2r + r\\theta = ${v.P}\\): \\(${2 * v.r} + ${v.r}\\theta = ${v.P}\\), so \\(\\theta = ${latex(theta)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the exact area of the sector.",
            boxes: [{ id: "area", label: "Area (cm²):", answer: exactSpec(area) }],
            rule: { kind: "all", marks: 2 },
            markScheme: ["M1 for \\(\\frac{1}{2}r^{2}\\theta\\) with their \\(\\theta\\)", `A1 for \\(${latex(area)}\\)`],
            explanation: `\\(A = \\frac{1}{2} \\times ${v.r}^{2} \\times ${latex(theta)} = ${latex(area)}\\) cm².`
          }
        ]
      };
    }
    // hard: rθ = P − 2r, ½r²θ = A → r² − (P/2) r + A = 0, roots r and r2
    const S = v.r + v.r2;
    const P = 2 * S;
    const A = v.r * v.r2;
    const theta = Q(2 * v.r2, v.r);
    const quad: EquationSpec = { type: "equation", value: `r^2 - ${S}*r + ${A} = 0`, variables: ["r"] };
    return {
      stem: `A sector of a circle has radius \\(r\\) cm and angle \\(\\theta\\) radians at the centre, where \\(\\theta < 1\\). The perimeter of the sector is \\(${P}\\) cm and its area is \\(${A}\\) cm².`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Show that \\(r\\) satisfies a quadratic equation, and write it down.",
          boxes: [{ id: "quad", label: "Equation:", answer: quad }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for \\(2r + r\\theta = ${P}\\)`, `M1 for \\(\\frac{1}{2}r^{2}\\theta = ${A}\\) and eliminating \\(\\theta\\)`, `A1 for \\(r^{2} - ${S}r + ${A} = 0\\) (oe)`],
          explanation: `\\(r\\theta = ${P} - 2r\\), so the area is \\(\\frac{1}{2}r(${P} - 2r) = ${A}\\), which gives \\(r^{2} - ${S}r + ${A} = 0\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the value of \\(r\\) and the exact value of \\(\\theta\\).",
          boxes: [
            { id: "r", label: "\\(r =\\)", answer: num(v.r), commonErrors: [{ match: num(v.r2), feedback: `With \\(r = ${v.r2}\\), \\(\\theta = ${latex(Q(2 * v.r, v.r2))}\\), which is not less than 1.` }] },
            { id: "theta", label: "\\(\\theta =\\)", answer: exactSpec(theta) }
          ],
          rule: { kind: "each", marks: { r: 2, theta: 1 } },
          markScheme: [`M1 A1 for \\(r = ${v.r}\\) (solving gives \\(${v.r2}\\) or \\(${v.r}\\); \\(\\theta < 1\\) rules out \\(${v.r2}\\))`, `A1ft for \\(\\theta = ${latex(theta)}\\)`],
          explanation: `\\((r - ${v.r2})(r - ${v.r}) = 0\\). If \\(r = ${v.r2}\\), \\(\\theta = \\frac{${P} - ${2 * v.r2}}{${v.r2}} = ${latex(Q(2 * v.r, v.r2))}\\), too big. So \\(r = ${v.r}\\) and \\(\\theta = \\frac{${P} - ${2 * v.r}}{${v.r}} = ${latex(theta)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RD2 · Conditions on a sector → a range of r
// ---------------------------------------------------------------------------

/**
 * Sector with a fixed angle θ (radians), radius r.
 * easy:   perimeter < P → 0 < r < b
 * medium: area > A and perimeter < P → a < r < b
 * hard:   area numerically greater than perimeter, and perimeter < P → c < r < b
 */
type RD2 = { th: Rat; a: number; b: number };
const THETAS: Rat[] = [Q(1, 2), Q(2, 3), Q(4, 5), Q(1), Q(6, 5), Q(4, 3), Q(3, 2), Q(2)];

export const rd2: Pattern<RD2> = {
  pick(rng) {
    const th = rng.pick(THETAS);
    const n = Math.max(2, Math.floor(30 / th[1]));
    return { th, a: rng.int(1, n) * th[1], b: rng.int(1, n) * th[1] };
  },
  accept(v, difficulty) {
    const twoPlus = add(Q(2), v.th);
    if (difficulty === "medium") return v.a < v.b && v.b - v.a <= 10 * v.th[1] && Number.isInteger(value(mul(v.th, Q(v.a * v.a, 2))));
    if (difficulty === "hard") return value(div(mul(Q(2), twoPlus), v.th)) < v.b - 1;
    return Number.isInteger(value(mul(Q(v.b), twoPlus)));
  },
  build(v, difficulty): QuestionContent {
    const thL = latex(v.th);
    const twoPlus = add(Q(2), v.th);
    const P = mul(Q(v.b), twoPlus);
    const pL = latex(P);
    const intro = `A sector of a circle has radius \\(r\\) cm and angle \\(${thL}\\) radians at the centre.`;
    const diagram = { svg: sectorFigure(value(v.th), "r cm", thL.startsWith("\\frac") ? `${v.th[0]}/${v.th[1]}` : thL, "sector"), alt: "A sector of a circle with radius r cm and the given angle at the centre." };
    const perimUpper = `\\(r(2 + ${thL}) < ${pL}\\), so \\(r < ${v.b}\\)`;
    if (difficulty === "easy") {
      return {
        stem: `${intro} The perimeter of the sector is less than \\(${pL}\\) cm.`,
        diagram,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the set of possible values of \\(r\\), as an inequality.",
            boxes: [{ id: "range", label: "", answer: ineq(`0 < r < ${v.b}`), commonErrors: [{ match: ineq(`r < ${v.b}`), feedback: "\\(r\\) is a length, so it is also positive." }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(2r + ${thL}r < ${pL}\\)`, `M1 for dividing by \\(${latex(twoPlus)}\\)`, `A1 for \\(0 < r < ${v.b}\\)`],
            explanation: `The perimeter is \\(2r + ${thL}r = ${latex(twoPlus)}r\\). ${perimUpper}. As \\(r\\) is a length, \\(0 < r < ${v.b}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const A = mul(v.th, Q(v.a * v.a, 2));
      return {
        stem: `${intro} The area of the sector is more than \\(${latex(A)}\\) cm² and its perimeter is less than \\(${pL}\\) cm.`,
        diagram,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the set of possible values of \\(r\\).",
            boxes: [
              { id: "lower", label: "From the area:", answer: ineq(`r > ${v.a}`) },
              { id: "upper", label: "From the perimeter:", answer: ineq(`r < ${v.b}`) },
              { id: "range", label: "So:", answer: ineq(`${v.a} < r < ${v.b}`) }
            ],
            rule: { kind: "final", final: "range", marks: 4, method: [{ box: "lower", marks: 1 }, { box: "upper", marks: 1 }] },
            markScheme: [`M1 for \\(\\frac{1}{2}r^{2}(${thL}) > ${latex(A)}\\) leading to \\(r > ${v.a}\\)`, `M1 for \\(r(2 + ${thL}) < ${pL}\\) leading to \\(r < ${v.b}\\)`, "M1 for combining", `A1 for \\(${v.a} < r < ${v.b}\\)`],
            explanation: `Area: \\(\\frac{1}{2}r^{2} \\times ${thL} > ${latex(A)}\\) gives \\(r^{2} > ${v.a * v.a}\\), so \\(r > ${v.a}\\) (\\(r\\) is positive). Perimeter: ${perimUpper}. Together: \\(${v.a} < r < ${v.b}\\).`
          }
        ]
      };
    }
    const c = div(mul(Q(2), twoPlus), v.th);
    const cL = latex(c);
    return {
      stem: `${intro} The numerical value of the area of the sector is greater than the numerical value of its perimeter, and the perimeter is less than \\(${pL}\\) cm.`,
      diagram,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the set of possible values of \\(r\\).",
          boxes: [
            { id: "lower", label: "From area > perimeter:", answer: ineq(`r > ${text(c)}`), commonErrors: [{ match: ineq(`r < ${text(c)}`), feedback: "Check the direction: dividing by the positive number \\(r\\) keeps the inequality the same way round." }] },
            { id: "range", label: "So:", answer: ineq(`${text(c)} < r < ${v.b}`) }
          ],
          rule: { kind: "final", final: "range", marks: 5, method: [{ box: "lower", marks: 3 }] },
          markScheme: [`M1 for \\(\\frac{1}{2}r^{2}(${thL}) > r(2 + ${thL})\\)`, "M1 for dividing by \\(r > 0\\) (or factorising)", `A1 for \\(r > ${cL}\\)`, `M1 for \\(r < ${v.b}\\) from the perimeter`, `A1 for \\(${cL} < r < ${v.b}\\)`],
          explanation: `\\(\\frac{1}{2}r^{2} \\times ${thL} > ${latex(twoPlus)}r\\). Since \\(r > 0\\), divide by \\(r\\): \\(${latex(div(v.th, Q(2)))}r > ${latex(twoPlus)}\\), so \\(r > ${cL}\\). Perimeter: ${perimUpper}. Together: \\(${cL} < r < ${v.b}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RD3 · Segments and overlapping circles
// ---------------------------------------------------------------------------

/**
 * easy:   a segment from r and θ (radians, decimal): sector, then segment area (3 sf)
 * medium: two equal circles, centres d apart: angle at a centre, then the overlap's area (3 sf)
 * hard:   chord length gives exact θ; exact segment area and perimeter
 */
type RD3 = { r: number; t: number; d: number; chord: number };
const CHORDS = [
  { th: "\\frac{\\pi}{3}", thT: "pi/3", sinL: "\\frac{\\sqrt{3}}{2}", chordL: (r: number) => `${r}`, piC: Q(1, 6), surdC: Q(1, 4), surd: "sqrt(3)", surdL: "\\sqrt{3}", chordT: (r: number) => `${r}` },
  { th: "\\frac{\\pi}{2}", thT: "pi/2", sinL: "1", chordL: (r: number) => `${r}\\sqrt{2}`, piC: Q(1, 4), surdC: Q(1, 2), surd: "1", surdL: "", chordT: (r: number) => `${r}*sqrt(2)` },
  { th: "\\frac{2\\pi}{3}", thT: "2*pi/3", sinL: "\\frac{\\sqrt{3}}{2}", chordL: (r: number) => `${r}\\sqrt{3}`, piC: Q(1, 3), surdC: Q(1, 4), surd: "sqrt(3)", surdL: "\\sqrt{3}", chordT: (r: number) => `${r}*sqrt(3)` }
];
const THETA_OF = [Math.PI / 3, Math.PI / 2, (2 * Math.PI) / 3];

/** "6\pi" / "\frac{3}{2}\pi" / "\pi" from a rational coefficient. */
const piTerm = (c: Rat) => (c[0] === 1 && c[1] === 1 ? "\\pi" : `${latex(c)}\\pi`);
const surdTerm = (c: Rat, surdL: string) => (surdL ? (c[0] === 1 && c[1] === 1 ? surdL : `${latex(c)}${surdL}`) : latex(c));

export const rd3: Pattern<RD3> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { r: rng.int(2, 12), t: 0, d: 0, chord: rng.int(0, 2) };
    const r = rng.int(4, 15);
    return { r, t: rng.int(6, 22), d: rng.int(Math.ceil(r / 2), 2 * r - 2), chord: 0 };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const theta = v.t / 10;
      const sector = 0.5 * v.r * v.r * theta;
      const tri = 0.5 * v.r * v.r * Math.sin(theta);
      const seg = sector - tri;
      const degMode = sector - 0.5 * v.r * v.r * Math.sin(theta / DEG);
      return {
        stem: `\\(OAB\\) is a sector of a circle, centre \\(O\\), radius \\(${v.r}\\) cm, with angle \\(AOB = ${dec(theta)}\\) radians. The shaded region lies between the arc \\(AB\\) and the chord \\(AB\\).`,
        diagram: { svg: sectorFigure(theta, `${v.r} cm`, dec(theta), "segment"), alt: `A sector of radius ${v.r} cm with angle ${dec(theta)} radians; the segment between the arc and the chord is shaded.` },
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the area of the shaded region, giving your answer to 3 significant figures.",
            boxes: [
              { id: "sector", label: "Area of sector \\(OAB\\) (cm²):", answer: sf3(sector) },
              { id: "seg", label: "Shaded area (cm²):", answer: sf3(seg), commonErrors: [{ match: sf3(degMode), feedback: "Your calculator was in degrees: \\(\\sin\\) of the angle must be worked out in radians." }] }
            ],
            rule: { kind: "final", final: "seg", marks: 4, method: [{ box: "sector", marks: 1 }] },
            markScheme: [`M1 for the sector \\(\\frac{1}{2} \\times ${v.r}^{2} \\times ${dec(theta)}\\)`, `M1 for the triangle \\(\\frac{1}{2} \\times ${v.r}^{2} \\sin ${dec(theta)}\\)`, "M1 for subtracting", `A1 for \\(${fmt3(seg)}\\)`],
            explanation: `Sector: \\(\\frac{1}{2} \\times ${v.r}^{2} \\times ${dec(theta)} = ${dec(sector)}\\). Triangle: \\(\\frac{1}{2} \\times ${v.r}^{2} \\times \\sin ${dec(theta)} = ${fmt3(tri)}\\) (radian mode). Shaded area \\(= ${dec(sector)} - ${fmt3(tri)} = ${fmt3(seg)}\\) cm².`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const half = Math.acos(v.d / (2 * v.r));
      const ang = 2 * half;
      const area = v.r * v.r * (ang - Math.sin(ang));
      return {
        stem: `Two circles, each of radius \\(${v.r}\\) cm, have centres \\(P\\) and \\(Q\\), where \\(PQ = ${v.d}\\) cm. The circles meet at \\(X\\) and \\(Y\\). The region inside both circles is shaded.`,
        diagram: { svg: lensFigure(v.r, v.d), alt: `Two overlapping circles of radius ${v.r} cm with centres P and Q, ${v.d} cm apart; the overlap is shaded.` },
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the angle \\(XPY\\) in radians, to 3 significant figures.",
            boxes: [{ id: "angle", label: "Angle \\(XPY\\):", answer: sf3(ang), commonErrors: [{ match: sf3(half), feedback: "That is half the angle: \\(\\cos(\\text{angle } XPQ) = \\frac{" + v.d / 2 + "}{" + v.r + "}\\), then double it." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\cos XPQ = \\frac{${dec(v.d / 2)}}{${v.r}}\\)`, `A1 for \\(${fmt3(ang)}\\)`],
            explanation: `The midpoint of \\(PQ\\) lies on \\(XY\\), so \\(\\cos XPQ = \\frac{${dec(v.d / 2)}}{${v.r}}\\), giving \\(XPQ = ${fmt3(half)}\\) and \\(XPY = ${fmt3(ang)}\\) radians.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the area of the shaded region, to 3 significant figures.",
            boxes: [{ id: "area", label: "Area (cm²):", answer: sf3(area), commonErrors: [{ match: sf3(area / 2), feedback: "The overlap is made of two equal segments, one in each circle." }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: ["M1 for one segment \\(\\frac{1}{2}r^{2}(\\theta - \\sin\\theta)\\)", "M1 for doubling", `A1 for \\(${fmt3(area)}\\)`],
            explanation: `One segment: \\(\\frac{1}{2} \\times ${v.r}^{2}(${fmt3(ang)} - \\sin ${fmt3(ang)})\\). The overlap is two of these: \\(${v.r}^{2}(${fmt3(ang)} - \\sin ${fmt3(ang)}) = ${fmt3(area)}\\) cm².`
          }
        ]
      };
    }
    const c = CHORDS[v.chord];
    const r2 = v.r * v.r;
    const piC = mul(Q(r2), c.piC);
    const surdC = mul(Q(r2), c.surdC);
    const term = (k: Rat, unit: string) => (unit === "1" ? text(k) : k[0] === k[1] ? unit : `${text(k)}*${unit}`);
    const areaT = `${term(piC, "pi")} - ${term(surdC, c.surd)}`;
    const areaL = `${piTerm(piC)} - ${surdTerm(surdC, c.surdL)}`;
    const arcC = mul(Q(v.r), [[1, 3], [1, 2], [2, 3]][v.chord] as Rat);
    const perimT = `${term(arcC, "pi")} + ${c.chordT(v.r)}`;
    const perimL = `${piTerm(arcC)} + ${c.chordL(v.r)}`;
    return {
      stem: `The points \\(A\\) and \\(B\\) lie on a circle with centre \\(O\\) and radius \\(${v.r}\\) cm. The chord \\(AB\\) has length \\(${c.chordL(v.r)}\\) cm. The shaded region is the minor segment cut off by \\(AB\\).`,
      diagram: { svg: sectorFigure(THETA_OF[v.chord], `${v.r} cm`, "", "segment"), alt: `A circle sector with centre O and radius ${v.r} cm; the segment cut off by the chord AB is shaded.` },
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the exact size of the angle \\(AOB\\) in radians.",
          boxes: [{ id: "theta", label: "Angle \\(AOB\\):", answer: { type: "exact", value: c.thT } as ExactSpec }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for the cosine rule or half-angle in triangle \\(OAB\\)", `A1 for \\(${c.th}\\)`],
          explanation: `Half the chord over the radius gives \\(\\sin\\frac{1}{2}AOB = \\frac{${c.chordL(v.r)}}{2 \\times ${v.r}}\\), so \\(AOB = ${c.th}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the exact area of the shaded segment.",
          boxes: [{ id: "area", label: "Area (cm²):", answer: { type: "exact", value: areaT } }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for the sector \\(\\frac{1}{2} \\times ${v.r}^{2} \\times ${c.th}\\)`, `M1 for subtracting \\(\\frac{1}{2} \\times ${v.r}^{2} \\sin ${c.th}\\)`, `A1 for \\(${areaL}\\) (oe)`],
          explanation: `Sector: \\(\\frac{1}{2} \\times ${r2} \\times ${c.th} = ${piTerm(piC)}\\). Triangle: \\(\\frac{1}{2} \\times ${r2} \\times ${c.sinL} = ${surdTerm(surdC, c.surdL)}\\). Segment: \\(${areaL}\\) cm².`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Find the exact perimeter of the shaded segment.",
          boxes: [{ id: "perim", label: "Perimeter (cm):", answer: { type: "exact", value: perimT } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the arc \\(${v.r} \\times ${c.th}\\)`, `A1 for \\(${perimL}\\) (oe)`],
          explanation: `Arc: \\(${v.r} \\times ${c.th} = ${piTerm(arcC)}\\). Add the chord: \\(${perimL}\\) cm.`
        }
      ]
    };
  }
};
