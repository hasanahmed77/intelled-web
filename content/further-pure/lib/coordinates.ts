// Coordinate geometry (pattern catalogue:
// content/further-pure/analysis/patterns/coordinate-geometry.md).
import type { QuestionContent } from "@/features/content/template";
import type { EquationSpec, ExactSpec, NumberSpec, TupleSpec } from "@/features/marking/types";
import { exactSpec } from "./calculus";
import type { Pattern } from "./logs";
import { add, div, isZero, latex, mul, neg, Q, sub, text, type Q as Rat } from "./rational";
import { intFormL, lineL, lineSpec } from "./tangents";
import { surd } from "./trig-identities";

const pt = (x: Rat, y: Rat): TupleSpec => ({ type: "tuple", items: [exactSpec(x), exactSpec(y)] });
const ptL = (x: Rat, y: Rat) => `(${latex(x)}, ${latex(y)})`;
const num = (n: number): NumberSpec => ({ type: "number", value: n });
/** √D, stored in simplest form (simplestSurd). */
function surdSpec(D: number): ExactSpec {
  const s = surd(D);
  return { type: "exact", value: s.m === 1 ? `${s.k}` : `${s.k === 1 ? "" : `${s.k}*`}sqrt(${s.m})`, simplestSurd: true };
}
const P = (x: number, y: number) => `(${x}, ${y})`;
const TRIPLES: Array<[number, number, number]> = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [9, 12, 15],
  [7, 24, 25]
];

// ---------------------------------------------------------------------------
// CG1 · Distance and exact lengths
// ---------------------------------------------------------------------------

/**
 * easy:   a whole-number distance
 * medium: a surd to simplify
 * hard:   one point is where two lines meet; then the exact distance to another point
 */
type CG1 = { x1: number; y1: number; dx: number; dy: number; m1: number; m2: number };

export const cg1: Pattern<CG1> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      const [a, b] = rng.pick(TRIPLES);
      const swap = rng.bool();
      return { x1: rng.int(-6, 6), y1: rng.int(-6, 6), dx: (swap ? b : a) * (rng.bool() ? 1 : -1), dy: (swap ? a : b) * (rng.bool() ? 1 : -1), m1: 0, m2: 0 };
    }
    return { x1: rng.int(-6, 6), y1: rng.int(-6, 6), dx: rng.int(-9, 9), dy: rng.int(-9, 9), m1: rng.int(-3, 3), m2: rng.int(-3, 3) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return true;
    const D = v.dx * v.dx + v.dy * v.dy;
    const s = surd(D);
    if (difficulty === "medium") return s.k > 1 && s.m > 1;
    return s.m > 1 && v.m1 !== v.m2 && v.m1 !== 0 && v.dx !== 0;
  },
  build(v, difficulty): QuestionContent {
    const x2 = v.x1 + v.dx;
    const y2 = v.y1 + v.dy;
    const D = v.dx * v.dx + v.dy * v.dy;
    const s = surd(D);
    const working = `\\(AB = \\sqrt{(${x2} - (${v.x1}))^{2} + (${y2} - (${v.y1}))^{2}} = \\sqrt{${v.dx * v.dx} + ${v.dy * v.dy}} = \\sqrt{${D}}${s.m === 1 ? ` = ${s.k}` : s.k > 1 ? ` = ${s.l}` : ""}\\)`;
    if (difficulty !== "hard") {
      return {
        stem: `\\(A\\) is the point \\(${P(v.x1, v.y1)}\\) and \\(B\\) is the point \\(${P(x2, y2)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: difficulty === "easy" ? "Find the length of \\(AB\\)." : "Find the exact length of \\(AB\\), giving your answer as a simplified surd.",
            boxes: [{ id: "d", label: "\\(AB =\\)", answer: difficulty === "easy" ? num(Math.sqrt(D)) : surdSpec(D), commonErrors: difficulty === "medium" ? [{ match: { type: "exact", value: `sqrt(${D})`, simplestSurd: true }, feedback: `Simplify: \\(\\sqrt{${D}} = ${s.l}\\).` }] : [] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\sqrt{(${v.dx})^{2} + (${v.dy})^{2}}\\)`, `A1 for \\(${s.m === 1 ? s.k : s.l}\\)`],
            explanation: working + "."
          }
        ]
      };
    }
    // hard: A is where y = m1 x + c1 meets y = m2 x + c2
    const c1 = v.y1 - v.m1 * v.x1;
    const c2 = v.y1 - v.m2 * v.x1;
    const line = (m: number, c: number) => lineL(Q(m), Q(c));
    return {
      stem: `The lines \\(${line(v.m1, c1)}\\) and \\(${line(v.m2, c2)}\\) meet at \\(A\\). \\(B\\) is the point \\(${P(x2, y2)}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the coordinates of \\(A\\).",
          boxes: [{ id: "a", label: "\\(A =\\)", answer: pt(Q(v.x1), Q(v.y1)) }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for equating and solving for \\(x\\)", `A1 for \\(${P(v.x1, v.y1)}\\)`],
          explanation: `\\(${v.m1}x ${c1 < 0 ? "-" : "+"} ${Math.abs(c1)} = ${v.m2}x ${c2 < 0 ? "-" : "+"} ${Math.abs(c2)}\\) gives \\(x = ${v.x1}\\), then \\(y = ${v.y1}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the exact length of \\(AB\\), giving your answer as a simplified surd.",
          boxes: [{ id: "d", label: "\\(AB =\\)", answer: surdSpec(D) }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for Pythagoras with their \\(A\\)", `A1 for \\(${s.l}\\)`],
          explanation: working + "."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CG2 · The equation of a line; unknowns on a line
// ---------------------------------------------------------------------------

/**
 * easy:   y = mx + c through two points (whole-number gradient)
 * medium: through two points with a fractional gradient, in the form ax + by + c = 0
 * hard:   px + qy = r through two given points: find p and q
 */
type CG2 = { x1: number; y1: number; dx: number; dy: number; p: number; q: number; t: number };

export const cg2: Pattern<CG2> = {
  pick(rng) {
    return { x1: rng.int(-6, 6), y1: rng.int(-6, 6), dx: rng.int(1, 6), dy: rng.int(-9, 9), p: rng.int(-5, 5), q: rng.int(-5, 5), t: rng.pick([1, -1, 2]) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.dy % v.dx === 0 && v.dy !== 0;
    if (difficulty === "medium") return v.dy % v.dx !== 0 && v.dx > 1;
    return v.p !== 0 && v.q !== 0 && Math.abs(v.p * v.x1 + v.q * v.y1) > 0;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty !== "hard") {
      const x2 = v.x1 + v.dx;
      const y2 = v.y1 + v.dy;
      const m = Q(v.dy, v.dx);
      const c = sub(Q(v.y1), mul(m, Q(v.x1)));
      const integer = difficulty === "medium";
      return {
        stem: `The line \\(L\\) passes through \\(A${P(v.x1, v.y1)}\\) and \\(B${P(x2, y2)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: integer ? "Find an equation of \\(L\\), giving it as \\(ax + by + c = 0\\) where \\(a\\), \\(b\\) and \\(c\\) are whole numbers." : "Find an equation of \\(L\\) in the form \\(y = mx + c\\).",
            boxes: [
              { id: "m", label: "Gradient:", answer: exactSpec(m), commonErrors: Math.abs(v.dy) !== v.dx ? [{ match: exactSpec(Q(v.dx, v.dy)), feedback: "Gradient is change in \\(y\\) over change in \\(x\\)." }] : [] },
              { id: "line", label: "\\(L\\):", answer: lineSpec(m, c, integer) }
            ],
            rule: { kind: "final", final: "line", marks: 3, method: [{ box: "m", marks: 1 }] },
            markScheme: [`M1 for gradient \\(\\frac{${y2} - (${v.y1})}{${x2} - (${v.x1})} = ${latex(m)}\\)`, `M1 for \\(y - (${v.y1}) = ${latex(m)}(x - (${v.x1}))\\)`, `A1 for \\(${integer ? intFormL(m, c) : lineL(m, c)}\\)`],
            explanation: `Gradient \\(= \\frac{${v.dy}}{${v.dx}} = ${latex(m)}\\). \\(y - (${v.y1}) = ${latex(m)}(x - (${v.x1}))\\), which gives \\(${lineL(m, c)}\\)${integer ? `, or \\(${intFormL(m, c)}\\)` : ""}.`
          }
        ]
      };
    }
    // hard: points (x1, y1) and (x1 + q t, y1 − p t) on px + qy = r
    const r = v.p * v.x1 + v.q * v.y1;
    const x2 = v.x1 + v.q * v.t;
    const y2 = v.y1 - v.p * v.t;
    return {
      stem: `The line with equation \\(px + qy = ${r}\\), where \\(p\\) and \\(q\\) are constants, passes through \\(${P(v.x1, v.y1)}\\) and \\(${P(x2, y2)}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the values of \\(p\\) and \\(q\\).",
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: num(v.p) },
            { id: "q", label: "\\(q =\\)", answer: num(v.q) }
          ],
          rule: { kind: "each", marks: { p: 2, q: 2 } },
          markScheme: [`M1 for \\(${v.x1}p ${v.y1 < 0 ? "-" : "+"} ${Math.abs(v.y1)}q = ${r}\\)`, `M1 for \\(${x2}p ${y2 < 0 ? "-" : "+"} ${Math.abs(y2)}q = ${r}\\)`, "M1 for solving simultaneously", `A1 for \\(p = ${v.p}\\), \\(q = ${v.q}\\)`],
          explanation: `Substituting each point: \\(${v.x1}p ${v.y1 < 0 ? "-" : "+"} ${Math.abs(v.y1)}q = ${r}\\) and \\(${x2}p ${y2 < 0 ? "-" : "+"} ${Math.abs(y2)}q = ${r}\\). Solving: \\(p = ${v.p}\\), \\(q = ${v.q}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CG3 · A point dividing a line in a ratio
// ---------------------------------------------------------------------------

type CG3 = { x1: number; y1: number; dx: number; dy: number; m: number; n: number };
const RATIOS: Array<[number, number]> = [
  [1, 2],
  [2, 1],
  [1, 3],
  [3, 1],
  [2, 3],
  [3, 2],
  [3, 4],
  [4, 3],
  [2, 5],
  [3, 5]
];

/** easy: midpoint; medium: m : n with whole-number result; hard: fractional coordinates. */
export const cg3: Pattern<CG3> = {
  pick(rng, difficulty) {
    const [m, n] = difficulty === "easy" ? [1, 1] : rng.pick(RATIOS);
    const s = m + n;
    if (difficulty === "medium") return { x1: rng.int(-8, 8), y1: rng.int(-8, 8), dx: s * rng.int(-3, 3), dy: s * rng.int(-3, 3), m, n };
    return { x1: rng.int(-8, 8), y1: rng.int(-8, 8), dx: rng.int(-12, 12), dy: rng.int(-12, 12), m, n };
  },
  accept(v, difficulty) {
    if (v.dx === 0 || v.dy === 0) return false;
    if (difficulty === "hard") return v.dx % (v.m + v.n) !== 0 || v.dy % (v.m + v.n) !== 0;
    return true;
  },
  build(v, difficulty): QuestionContent {
    const t = Q(v.m, v.m + v.n);
    const cx = add(Q(v.x1), mul(t, Q(v.dx)));
    const cy = add(Q(v.y1), mul(t, Q(v.dy)));
    const x2 = v.x1 + v.dx;
    const y2 = v.y1 + v.dy;
    const wrongT = Q(v.m, v.n);
    const where = difficulty === "easy" ? "\\(C\\) is the midpoint of \\(AB\\)." : `\\(C\\) lies on \\(AB\\) with \\(AC : CB = ${v.m} : ${v.n}\\).`;
    return {
      stem: `\\(A\\) is the point \\(${P(v.x1, v.y1)}\\) and \\(B\\) is the point \\(${P(x2, y2)}\\). ${where}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the coordinates of \\(C\\).",
          boxes: [{ id: "c", label: "\\(C =\\)", answer: pt(cx, cy), commonErrors: difficulty === "easy" ? [] : [{ match: pt(add(Q(v.x1), mul(wrongT, Q(v.dx))), add(Q(v.y1), mul(wrongT, Q(v.dy)))), feedback: `\\(C\\) is \\(\\frac{${v.m}}{${v.m + v.n}}\\) of the way from \\(A\\) to \\(B\\), not \\(\\frac{${v.m}}{${v.n}}\\).` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [difficulty === "easy" ? "M1 for averaging the coordinates" : `M1 for \\(A + \\frac{${v.m}}{${v.m + v.n}}(B - A)\\)`, `A1 for \\(${ptL(cx, cy)}\\)`],
          explanation: difficulty === "easy" ? `\\(C = \\left(\\frac{${v.x1} + ${x2}}{2}, \\frac{${v.y1} + ${y2}}{2}\\right) = ${ptL(cx, cy)}\\).` : `\\(C = A + \\frac{${v.m}}{${v.m + v.n}}(B - A) = \\left(${v.x1} + \\frac{${v.m}}{${v.m + v.n}} \\times ${v.dx}, ${v.y1} + \\frac{${v.m}}{${v.m + v.n}} \\times ${v.dy}\\right) = ${ptL(cx, cy)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CG4 · Perpendicular lines
// ---------------------------------------------------------------------------

/**
 * easy:   perpendicular to y = mx + c through a given point, as y = mx + c
 * medium: perpendicular to AB through C on AB (AC : CB given), in integer form
 * hard:   that perpendicular meets the x-axis at D; D and the exact length CD
 */
type CG4 = { x1: number; y1: number; a: number; b: number; s: number; m: number; n: number; px: number; py: number };

export const cg4: Pattern<CG4> = {
  pick(rng, difficulty) {
    const [m, n] = rng.pick(RATIOS);
    return { x1: rng.int(-6, 6), y1: rng.int(-6, 6), a: rng.int(1, 4), b: rng.int(-4, 4), s: difficulty === "easy" ? 1 : rng.int(1, 2) * (m + n), m, n, px: rng.int(-6, 6), py: rng.int(-6, 6) };
  },
  accept(v, difficulty) {
    if (v.b === 0) return false;
    if (difficulty === "easy") return true;
    // C must not be on the x-axis (hard), lengths nonzero
    const cy = v.y1 + (v.m * v.s * v.b) / (v.m + v.n);
    return difficulty !== "hard" || cy !== 0;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const m = Q(v.b, v.a);
      const c = Q(v.y1);
      const perp = neg(div(Q(1), m));
      const pc = sub(Q(v.py), mul(perp, Q(v.px)));
      return {
        stem: `The line \\(L\\) has equation \\(${lineL(m, c)}\\). The point \\(P\\) is \\(${P(v.px, v.py)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find an equation of the line through \\(P\\) perpendicular to \\(L\\), in the form \\(y = mx + c\\).",
            boxes: [
              { id: "m", label: "Gradient:", answer: exactSpec(perp), commonErrors: [{ match: exactSpec(div(Q(1), m)), feedback: "The perpendicular gradient is the negative reciprocal: change the sign too." }] },
              { id: "line", label: "Equation:", answer: lineSpec(perp, pc) }
            ],
            rule: { kind: "final", final: "line", marks: 3, method: [{ box: "m", marks: 1 }] },
            markScheme: [`M1 for gradient \\(${latex(perp)}\\)`, `M1 for \\(y - (${v.py}) = ${latex(perp)}(x - (${v.px}))\\)`, `A1 for \\(${lineL(perp, pc)}\\)`],
            explanation: `\\(L\\) has gradient \\(${latex(m)}\\), so the perpendicular has gradient \\(${latex(perp)}\\). Through \\(P\\): \\(y - (${v.py}) = ${latex(perp)}(x - (${v.px}))\\), so \\(${lineL(perp, pc)}\\).`
          }
        ]
      };
    }
    // A = (x1, y1), B = A + s(a, b); C = A + m/(m+n)·s(a, b) (whole numbers)
    const k = (v.m * v.s) / (v.m + v.n);
    const cx = v.x1 + k * v.a;
    const cy = v.y1 + k * v.b;
    const x2 = v.x1 + v.s * v.a;
    const y2 = v.y1 + v.s * v.b;
    const perp = Q(-v.a, v.b);
    const pc = sub(Q(cy), mul(perp, Q(cx)));
    const stem = `\\(A\\) is the point \\(${P(v.x1, v.y1)}\\) and \\(B\\) is the point \\(${P(x2, y2)}\\). \\(C\\) lies on \\(AB\\) with \\(AC : CB = ${v.m} : ${v.n}\\). The line \\(l\\) passes through \\(C\\) and is perpendicular to \\(AB\\).`;
    const parts: QuestionContent["parts"] = [
      {
        id: "a",
        label: "(a)",
        stem: "Find an equation of \\(l\\), giving it as \\(ax + by + c = 0\\) where \\(a\\), \\(b\\) and \\(c\\) are whole numbers.",
        boxes: [
          { id: "c", label: "\\(C =\\)", answer: pt(Q(cx), Q(cy)) },
          { id: "line", label: "\\(l\\):", answer: lineSpec(perp, pc, true) }
        ],
        rule: { kind: "final", final: "line", marks: 5, method: [{ box: "c", marks: 2 }] },
        markScheme: [`M1 A1 for \\(C = ${P(cx, cy)}\\)`, `M1 for gradient of \\(AB\\) \\(= ${latex(Q(v.b, v.a))}\\) and the perpendicular \\(${latex(perp)}\\)`, "M1 for the line through \\(C\\)", `A1 for \\(${intFormL(perp, pc)}\\)`],
        explanation: `\\(C = A + \\frac{${v.m}}{${v.m + v.n}}(B - A) = ${P(cx, cy)}\\). \\(AB\\) has gradient \\(${latex(Q(v.b, v.a))}\\), so \\(l\\) has gradient \\(${latex(perp)}\\): \\(${lineL(perp, pc)}\\), or \\(${intFormL(perp, pc)}\\).`
      }
    ];
    if (difficulty === "hard") {
      // D: y = 0 → x = −pc / perp
      const dx = div(neg(pc), perp);
      const ddx = sub(dx, Q(cx));
      const D2 = add(mul(ddx, ddx), Q(cy * cy)); // rational
      const D2n = D2[0] * D2[1];
      const s = surd(D2n);
      const lenT = `sqrt(${text(D2)})`;
      const co = Q(s.k, D2[1]);
      const lenL = s.m === 1 ? latex(co) : co[1] === 1 ? `${co[0] === 1 ? "" : co[0]}\\sqrt{${s.m}}` : `\\frac{${co[0] === 1 ? "" : co[0]}\\sqrt{${s.m}}}{${co[1]}}`;
      parts.push({
        id: "b",
        label: "(b)",
        stem: "\\(l\\) crosses the \\(x\\)-axis at \\(D\\). Find the coordinates of \\(D\\) and the exact length \\(CD\\).",
        boxes: [
          { id: "d", label: "\\(D =\\)", answer: pt(dx, Q(0)) },
          { id: "len", label: "\\(CD =\\)", answer: { type: "exact", value: lenT } }
        ],
        rule: { kind: "each", marks: { d: 2, len: 2 } },
        markScheme: [`M1 for \\(y = 0\\) in their \\(l\\), A1 for \\(${ptL(dx, Q(0))}\\)`, `M1 for Pythagoras, A1 for \\(${lenL}\\) (oe)`],
        explanation: `Put \\(y = 0\\) in \\(l\\): \\(x = ${latex(dx)}\\), so \\(D = ${ptL(dx, Q(0))}\\). \\(CD^{2} = (${latex(ddx)})^{2} + (${cy})^{2} = ${latex(D2)}\\), so \\(CD = ${lenL}\\).`
      });
    }
    return { stem, parts };
  }
};

// ---------------------------------------------------------------------------
// CG5 · Areas, and a point from a condition
// ---------------------------------------------------------------------------

/**
 * easy:   a right-angled triangle from its vertices: the two perpendicular gradients and the area
 * medium: P on the perpendicular to L at A with AP given (P to the right of A)
 * hard:   P on a line, triangle ABP has a given area, P has positive x: two roots, one rejected
 */
type CG5 = { x1: number; y1: number; u: number; w: number; tr: number; sg: number; k: number; m: number; c: number; t1: number; t2: number };

export const cg5: Pattern<CG5> = {
  pick(rng) {
    return { x1: rng.int(-5, 5), y1: rng.int(-5, 5), u: rng.int(1, 4), w: rng.int(-3, 3), tr: rng.int(0, 5), sg: rng.bool() ? 1 : -1, k: rng.int(1, 3), m: rng.int(-3, 3), c: rng.int(-5, 5), t1: rng.int(1, 6), t2: rng.int(-6, -1) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.w !== 0 && v.k >= 1;
    if (difficulty === "hard") return v.m !== 0 && cg5Valid(v);
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      // B = A + (u, w); C = B + k(−w, u): AB ⟂ BC
      const bx = v.x1 + v.u;
      const by = v.y1 + v.w;
      const cx = bx - v.k * v.w;
      const cy = by + v.k * v.u;
      const area = Q(v.k * (v.u * v.u + v.w * v.w), 2);
      return {
        stem: `The triangle \\(ABC\\) has vertices \\(A${P(v.x1, v.y1)}\\), \\(B${P(bx, by)}\\) and \\(C${P(cx, cy)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Show that angle \\(ABC\\) is a right angle by finding the gradients of \\(AB\\) and \\(BC\\), then find the area of the triangle.",
            boxes: [
              { id: "mab", label: "Gradient of \\(AB\\):", answer: exactSpec(Q(v.w, v.u)) },
              { id: "mbc", label: "Gradient of \\(BC\\):", answer: exactSpec(Q(v.u, -v.w)) },
              { id: "area", label: "Area:", answer: exactSpec(area) }
            ],
            rule: { kind: "each", marks: { mab: 1, mbc: 1, area: 2 } },
            markScheme: [`B1 B1 for gradients \\(${latex(Q(v.w, v.u))}\\) and \\(${latex(Q(v.u, -v.w))}\\) (product \\(-1\\))`, "M1 for \\(\\frac{1}{2} \\times AB \\times BC\\)", `A1 for \\(${latex(area)}\\)`],
            explanation: `The gradients multiply to \\(-1\\), so \\(AB\\) is perpendicular to \\(BC\\). \\(AB = \\sqrt{${v.u * v.u + v.w * v.w}}\\), \\(BC = ${v.k === 1 ? "" : v.k}\\sqrt{${v.u * v.u + v.w * v.w}}\\), so the area is \\(\\frac{1}{2} \\times ${v.k * (v.u * v.u + v.w * v.w)} = ${latex(area)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // perpendicular direction (dx, dy) from a triple, |d| = h; P = A + k(dx, dy) with dx > 0
      const [a, b, h] = TRIPLES[v.tr];
      const dx = a;
      const dy = b * v.sg;
      const mL = Q(-dx, dy); // L ⟂ direction
      const cL = sub(Q(v.y1), mul(mL, Q(v.x1)));
      const px = v.x1 + v.k * dx;
      const py = v.y1 + v.k * dy;
      return {
        stem: `The line \\(L\\) has equation \\(${intFormL(mL, cL)}\\) and passes through \\(A${P(v.x1, v.y1)}\\). The point \\(P\\) lies on the line through \\(A\\) perpendicular to \\(L\\), with \\(AP = ${v.k * h}\\) and the \\(x\\)-coordinate of \\(P\\) greater than ${v.x1}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the coordinates of \\(P\\).",
            boxes: [
              { id: "m", label: "Gradient of \\(AP\\):", answer: exactSpec(Q(dy, dx)) },
              { id: "p", label: "\\(P =\\)", answer: pt(Q(px), Q(py)), commonErrors: [{ match: pt(Q(v.x1 - v.k * dx), Q(v.y1 - v.k * dy)), feedback: `That point is on the other side of \\(A\\): its \\(x\\)-coordinate is less than ${v.x1}.` }] }
            ],
            rule: { kind: "final", final: "p", marks: 5, method: [{ box: "m", marks: 1 }] },
            markScheme: [`B1 for gradient \\(${latex(Q(dy, dx))}\\)`, `M1 for \\(P = (${v.x1} + t, ${v.y1} ${dy < 0 ? "-" : "+"} ${latex(Q(Math.abs(dy), dx))}t)\\)`, `M1 for \\(t^{2} + \\left(${latex(Q(dy, dx))}t\\right)^{2} = ${(v.k * h) ** 2}\\)`, "M1 for solving and choosing \\(t > 0\\)", `A1 for \\(${P(px, py)}\\)`],
            explanation: `\\(L\\) has gradient \\(${latex(mL)}\\), so \\(AP\\) has gradient \\(${latex(Q(dy, dx))}\\): moving \\(${dx}\\) across and \\(${dy}\\) up covers \\(${h}\\) units. \\(AP = ${v.k * h}\\) is \\(${v.k}\\) such steps to the right: \\(P = ${P(px, py)}\\).`
          }
        ]
      };
    }
    // hard: A = (x1, y1), B = A + (u, w); P = (t, m t + c); area = ½|cross(B − A, P − A)|
    const ax = v.x1;
    const ay = v.y1;
    const ux = v.u;
    const uy = v.w;
    const cross = (t: number) => ux * (v.m * t + v.c - ay) - uy * (t - ax); // linear in t: α t + β
    const alpha = ux * v.m - uy;
    const beta = cross(0);
    // roots of |α t + β| = 2K at t1 (positive) and t2: α t2 + β = −(α t1 + β)
    const twoK = alpha * v.t1 + beta;
    const t2 = Q(-twoK - beta, alpha);
    const ok = alpha !== 0 && twoK !== 0;
    const K = Q(Math.abs(twoK), 2);
    const y1v = v.m * v.t1 + v.c;
    return {
      stem: `\\(A\\) is \\(${P(ax, ay)}\\) and \\(B\\) is \\(${P(ax + ux, ay + uy)}\\). The point \\(P\\) lies on the line \\(${lineL(Q(v.m), Q(v.c))}\\) and has a positive \\(x\\)-coordinate. The area of triangle \\(ABP\\) is \\(${latex(K)}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the coordinates of \\(P\\).",
          boxes: [{ id: "p", label: "\\(P =\\)", answer: pt(Q(v.t1), Q(y1v)), commonErrors: ok && t2[0] !== 0 ? [{ match: pt(t2, add(mul(Q(v.m), t2), Q(v.c))), feedback: "That point gives the right area, but its \\(x\\)-coordinate isn't positive." }] : [] }],
          rule: { kind: "all", marks: 5 },
          markScheme: [`M1 for \\(P = (t, ${v.m}t ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)})\\)`, "M1 for the area in terms of \\(t\\) (e.g. the shoelace formula)", `M1 for \\(|${alpha}t ${beta < 0 ? "-" : "+"} ${Math.abs(beta)}| = ${Math.abs(twoK)}\\)`, `A1 for \\(t = ${v.t1}\\) or \\(${latex(t2)}\\)`, `A1 for \\(P = ${P(v.t1, y1v)}\\) only`],
          explanation: `With \\(P = (t, ${v.m}t ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)})\\), twice the area is \\(|${alpha}t ${beta < 0 ? "-" : "+"} ${Math.abs(beta)}|\\). Setting it equal to \\(${Math.abs(twoK)}\\): \\(t = ${v.t1}\\) or \\(t = ${latex(t2)}\\). Only \\(t = ${v.t1}\\) is positive, so \\(P = ${P(v.t1, y1v)}\\).`
        }
      ]
    };
  }
};

export function cg5Valid(v: CG5): boolean {
  const alpha = v.u * v.m - v.w;
  const beta = v.u * (v.c - v.y1) + v.w * v.x1;
  const twoK = alpha * v.t1 + beta;
  if (alpha === 0 || twoK === 0) return false;
  const t2 = (-twoK - beta) / alpha;
  return t2 <= 0 && Math.abs(t2 - v.t1) > 1e-9 && !isZero(Q(twoK));
}
