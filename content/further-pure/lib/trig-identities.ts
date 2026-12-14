// Trigonometric ratios of any angle, exact values and the identities
// sin² + cos² = 1, tan = sin / cos (pattern catalogue:
// content/further-pure/analysis/patterns/trig-ratios-and-identities.md).
import type { QuestionContent } from "@/features/content/template";
import type { EquationSpec, ExactSpec } from "@/features/marking/types";
import type { Pattern } from "./logs";
import { latex, Q, text } from "./rational";

const exact = (value: string): ExactSpec => ({ type: "exact", value });
/** "4*x^2 + (-15)*x + (9) = 0" → "4*x^2 - 15*x + 9 = 0". */
export const tidyT = (s: string) => s.replace(/\+ \(-(\d+)\)/g, "- $1").replace(/\+ \((\d+)\)/g, "+ $1");

type Ratio = "sin" | "cos" | "tan";
type Val = { t: string; l: string };
const REF: Record<number, Record<Ratio, Val>> = {
  30: { sin: { t: "1/2", l: "\\frac{1}{2}" }, cos: { t: "sqrt(3)/2", l: "\\frac{\\sqrt{3}}{2}" }, tan: { t: "sqrt(3)/3", l: "\\frac{\\sqrt{3}}{3}" } },
  45: { sin: { t: "sqrt(2)/2", l: "\\frac{\\sqrt{2}}{2}" }, cos: { t: "sqrt(2)/2", l: "\\frac{\\sqrt{2}}{2}" }, tan: { t: "1", l: "1" } },
  60: { sin: { t: "sqrt(3)/2", l: "\\frac{\\sqrt{3}}{2}" }, cos: { t: "1/2", l: "\\frac{1}{2}" }, tan: { t: "sqrt(3)", l: "\\sqrt{3}" } }
};
const SIGN: Record<Ratio, number[]> = { sin: [1, 1, -1, -1], cos: [1, -1, -1, 1], tan: [1, -1, 1, -1] };
const PAIRS: Ratio[][] = [
  ["sin", "cos"],
  ["sin", "tan"],
  ["cos", "tan"]
];

/** The exact value of a ratio of (ref angle in quadrant q). */
export function ratioValue(ratio: Ratio, ref: number, q: number): Val {
  const v = REF[ref][ratio];
  return SIGN[ratio][q] > 0 ? v : { t: `-${v.t}`, l: `-${v.l}` };
}
/** Degrees of ref angle in quadrant q (0-based). */
export const angleIn = (ref: number, q: number) => [ref, 180 - ref, 180 + ref, 360 - ref][q];
/** "\frac{5\pi}{6}" from degrees. */
export function radL(deg: number): string {
  const r = Q(deg, 180);
  const top = r[0] === 1 ? "\\pi" : r[0] === -1 ? "-\\pi" : `${r[0]}\\pi`;
  return r[1] === 1 ? top : `\\frac{${top}}{${r[1]}}`;
}
const fnL = (ratio: Ratio, angle: string) => `\\${ratio} ${angle}`;

// ---------------------------------------------------------------------------
// TI1 · Exact ratios of any angle
// ---------------------------------------------------------------------------

/**
 * easy:   30°, 45°, 60°: two of sin, cos, tan
 * medium: the same reference angles in the 2nd–4th quadrants (degrees): two ratios
 * hard:   radians, any quadrant: sin, cos and tan
 */
type TI1 = { ref: number; q: number; pair: number; turn: number };

export const ti1: Pattern<TI1> = {
  pick(rng, difficulty) {
    return { ref: rng.pick([30, 45, 60]), q: difficulty === "easy" ? rng.int(0, 1) : difficulty === "medium" ? rng.int(1, 3) : rng.int(0, 3), pair: rng.int(0, 3), turn: difficulty === "hard" ? rng.pick([0, 0, -1, 1]) : 0 };
  },
  accept: (v, difficulty) => difficulty !== "hard" || v.q > 0 || v.ref !== 45 || v.turn !== 0,
  build(v, difficulty): QuestionContent {
    const deg = angleIn(v.ref, v.q) + 360 * v.turn;
    const angle = difficulty === "hard" ? radL(deg) : `${deg}^{\\circ}`;
    const refL = difficulty === "hard" ? radL(v.ref) : `${v.ref}^{\\circ}`;
    const ratios: Ratio[] = difficulty === "hard" || v.pair === 3 ? ["sin", "cos", "tan"] : PAIRS[v.pair];
    const quadrant = ["first", "second", "third", "fourth"][v.q];
    const boxes = ratios.map((r) => {
      const val = ratioValue(r, v.ref, v.q);
      const flipped = ratioValue(r, v.ref, 0);
      const wrongSign = SIGN[r][v.q] < 0 ? [{ match: exact(flipped.t), feedback: `In the ${quadrant} quadrant, \\(\\${r}\\) is negative.` }] : [];
      return { id: r, label: `\\(${fnL(r, angle)} =\\)`, answer: exact(val.t), commonErrors: wrongSign };
    });
    const lines = ratios.map((r) => `\\(${fnL(r, angle)} = ${ratioValue(r, v.ref, v.q).l}\\)`).join(", ");
    return {
      stem: "Do not use a calculator in this question.",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write down the exact value${ratios.length > 1 ? "s" : ""} of ${ratios.map((r) => `\\(${fnL(r, angle)}\\)`).join(ratios.length === 3 ? ", " : " and ").replace(/, (?=[^,]*$)/, " and ")}.`,
          boxes,
          rule: { kind: "each", marks: Object.fromEntries(ratios.map((r) => [r, 1])) },
          markScheme: ratios.map((r) => `B1 for \\(${ratioValue(r, v.ref, v.q).l}\\)`),
          explanation:
            v.q === 0
              ? `These are the exact values for \\(${refL}\\): ${lines}.`
              : `\\(${angle}\\) is in the ${quadrant} quadrant, with reference angle \\(${refL}\\). There ${v.q === 1 ? "only sin is" : v.q === 2 ? "only tan is" : "only cos is"} positive: ${lines}.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TI2 · Exact values from one given ratio
// ---------------------------------------------------------------------------

/**
 * sin A = a/b (or cos A = a/b), A acute or obtuse.
 * easy:   A acute, Pythagorean triple: the other two ratios
 * medium: A obtuse, triple or surd
 * hard:   A obtuse, then sin 2A and cos 2A
 */
type TI2 = { a: number; b: number; given: "sin" | "cos"; third: boolean };
const TRIPLES = [
  [3, 5],
  [4, 5],
  [5, 13],
  [12, 13],
  [8, 17],
  [15, 17],
  [7, 25],
  [24, 25],
  [20, 29],
  [21, 29]
];
const SURDS = [
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [2, 5],
  [1, 5],
  [3, 7],
  [5, 6]
];

/** √D in simplest form: { l: "2\sqrt{2}", k, m } with D = k²m. */
export function surd(D: number): { l: string; k: number; m: number } {
  let k = 1;
  for (let i = 2; i * i <= D; i += 1) if (D % (i * i) === 0) k = i;
  const m = D / (k * k);
  return { k, m, l: m === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${m}}` };
}
/** Exact latex of s·k√m / d (s = ±1), reduced. */
function fracSurdL(s: number, k: number, m: number, d: number): string {
  const r = Q(k, d);
  const top = m === 1 ? `${r[0]}` : `${r[0] === 1 ? "" : r[0]}\\sqrt{${m}}`;
  return `${s < 0 ? "-" : ""}${r[1] === 1 ? top : `\\frac{${top}}{${r[1]}}`}`;
}

export const ti2: Pattern<TI2> = {
  pick(rng, difficulty) {
    const [a, b] = difficulty === "easy" || difficulty === "hard" ? rng.pick(TRIPLES) : rng.pick([...TRIPLES, ...SURDS]);
    return { a, b, given: difficulty === "easy" ? rng.pick(["sin", "cos"] as const) : "sin", third: difficulty === "hard" && rng.bool() };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    const obtuse = difficulty !== "easy";
    const D = v.b * v.b - v.a * v.a;
    const sq = surd(D);
    const other = v.given === "sin" ? "cos" : "sin";
    const so = obtuse ? -1 : 1; // the other ratio's sign (cos, when sin is given)
    const ss = v.third ? -1 : 1; // the sign of the given sin (third quadrant: negative)
    const sinL = ss < 0 ? `\\left(-\\frac{${v.a}}{${v.b}}\\right)` : `\\frac{${v.a}}{${v.b}}`;
    const why = v.third ? "cos is negative in the third quadrant" : "A is obtuse";
    const surdT = (sign: number, k: number, d: number) => (sq.m === 1 ? text(Q(sign * k, d)) : `${sign < 0 ? "-" : ""}${k === 1 ? "" : `${k}*`}sqrt(${sq.m})/${d}`);
    const otherT = surdT(so, sq.k, v.b);
    const otherL = fracSurdL(so, sq.k, sq.m, v.b);
    const ts = so * ss;
    const tanT = v.given === "sin" ? (sq.m === 1 ? text(Q(ts * v.a, sq.k)) : surdT(ts, v.a, sq.k * sq.m)) : surdT(1, sq.k, v.a);
    const tanL = sq.m === 1 ? latex(Q(v.given === "sin" ? ts * v.a : sq.k, v.given === "sin" ? sq.k : v.a)) : v.given === "sin" ? fracSurdL(ts, v.a, sq.m, sq.k * sq.m) : fracSurdL(1, sq.k, sq.m, v.a);
    const range = v.third ? "\\(180^{\\circ} < A < 270^{\\circ}\\)" : obtuse ? "\\(90^{\\circ} < A < 180^{\\circ}\\)" : "\\(0^{\\circ} < A < 90^{\\circ}\\)";
    const givenL = `\\${v.given} A = ${ss < 0 ? "-" : ""}\\frac{${v.a}}{${v.b}}`;
    const parts: QuestionContent["parts"] = [
      {
        id: "a",
        label: difficulty === "hard" ? "(a)" : "",
        stem: `Find the exact values of \\(\\${other} A\\) and \\(\\tan A\\).`,
        boxes: [
          { id: other, label: `\\(\\${other} A =\\)`, answer: exact(otherT), commonErrors: obtuse ? [{ match: exact(surdT(1, sq.k, v.b)), feedback: v.third ? "In the third quadrant \\(\\cos A\\) is negative." : "\\(A\\) is obtuse, so \\(\\cos A\\) is negative." }] : [] },
          { id: "tan", label: "\\(\\tan A =\\)", answer: exact(tanT) }
        ],
        rule: { kind: "final", final: ["tan"], marks: 3, method: [{ box: other, marks: 2 }] },
        markScheme: [`M1 for \\(\\${other}^{2} A = 1 - \\left(\\frac{${v.a}}{${v.b}}\\right)^{2} = \\frac{${D}}{${v.b * v.b}}\\)`, `A1 for \\(\\${other} A = ${otherL}\\)${obtuse ? ` (negative, as ${why})` : ""}`, `B1ft for \\(\\tan A = ${tanL}\\)`],
        explanation: `\\(\\${other}^{2} A = 1 - \\frac{${v.a * v.a}}{${v.b * v.b}} = \\frac{${D}}{${v.b * v.b}}\\), so \\(\\${other} A = ${otherL}\\)${obtuse ? ` (negative because ${why})` : ""}. \\(\\tan A = \\frac{\\sin A}{\\cos A} = ${tanL}\\).`
      }
    ];
    if (difficulty === "hard") {
      // sin given, cos = −√D/b (D a square here): sin 2A = 2 sin cos, cos 2A = 1 − 2 sin²
      const s2 = Q(-2 * ss * v.a * sq.k, v.b * v.b);
      const c2 = Q(v.b * v.b - 2 * v.a * v.a, v.b * v.b);
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Find the exact values of \\(\\sin 2A\\) and \\(\\cos 2A\\).",
        boxes: [
          { id: "s2", label: "\\(\\sin 2A =\\)", answer: exact(text(s2)), commonErrors: [{ match: exact(text(Q(-s2[0], s2[1]))), feedback: "Check the signs in \\(\\sin 2A = 2\\sin A\\cos A\\): \\(\\cos A\\) is negative here." }] },
          { id: "c2", label: "\\(\\cos 2A =\\)", answer: exact(text(c2)) }
        ],
        rule: { kind: "each", marks: { s2: 2, c2: 2 } },
        markScheme: [`M1 for \\(2 \\times ${sinL} \\times \\left(${otherL}\\right)\\), A1 for \\(${latex(s2)}\\)`, `M1 for \\(1 - 2\\sin^{2} A\\) (or \\(\\cos^{2} A - \\sin^{2} A\\)), A1 for \\(${latex(c2)}\\)`],
        explanation: `\\(\\sin 2A = 2\\sin A\\cos A = 2 \\times ${sinL} \\times \\left(${otherL}\\right) = ${latex(s2)}\\). \\(\\cos 2A = 1 - 2\\sin^{2} A = 1 - \\frac{${2 * v.a * v.a}}{${v.b * v.b}} = ${latex(c2)}\\).`
      });
    }
    return { stem: `\\(${givenL}\\), where ${range}.`, parts };
  }
};

// ---------------------------------------------------------------------------
// TI3 · Rewrite an equation with the identities
// ---------------------------------------------------------------------------

/**
 * easy:   p sin θ = q cos θ → tan θ = q/p
 * medium: n sin²θ + B cos θ = C → a quadratic in x = cos θ; the root in [−1, 1]
 * hard:   a tan θ = b cos θ → b sin²θ + a sin θ − b = 0; the root in [−1, 1]
 */
type TI3 = { m: number; n: number; c2: number; k: number; sgn: number };
const COPRIME: Array<[number, number]> = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5]
];

/** "3x^{2} - 5x + 2" with integer coefficients (x stands for a function such as \cos\theta). */
export function quadL(a: number, b: number, c: number, x: string, x2: string): string {
  let out = "";
  for (const [k, s] of [
    [a, x2],
    [b, x],
    [c, ""]
  ] as Array<[number, string]>) {
    if (k === 0) continue;
    const mag = Math.abs(k) === 1 && s ? "" : `${Math.abs(k)}`;
    out += `${out ? (k < 0 ? " - " : " + ") : k < 0 ? "-" : ""}${mag}${s}`;
  }
  return out || "0";
}

export const ti3: Pattern<TI3> = {
  pick(rng, difficulty) {
    const [m, n] = rng.pick(COPRIME);
    return { m, n, c2: rng.pick([2, 3, -2, -3]), k: difficulty === "hard" ? rng.int(1, 3) : rng.int(2, 9), sgn: rng.bool() ? 1 : -1 };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const kk = 1 + (v.k % 3);
      const p = v.n * kk;
      const qn = v.sgn * v.m * kk;
      const t = Q(qn, p);
      return {
        stem: `\\(${p}\\sin\\theta = ${quadL(0, qn, 0, "\\cos\\theta", "")}\\), where \\(\\cos\\theta \\neq 0\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the exact value of \\(\\tan\\theta\\).",
            boxes: [{ id: "tan", label: "\\(\\tan\\theta =\\)", answer: { type: "exact", value: text(t), simplestFraction: true, decimalOk: true }, commonErrors: t[0] !== t[1] ? [{ match: exact(text(Q(t[1], t[0]))), feedback: "\\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\): divide both sides by \\(" + p + "\\cos\\theta\\)." }] : [] }],
            rule: { kind: "all", marks: 2 },
            markScheme: ["M1 for dividing by \\(\\cos\\theta\\) and using \\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\)", `A1 for \\(${latex(t)}\\)`],
            explanation: `Divide both sides by \\(${p}\\cos\\theta\\): \\(\\frac{\\sin\\theta}{\\cos\\theta} = ${latex(t)}\\), so \\(\\tan\\theta = ${latex(t)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // roots c1 = s·m/n and c2 (|c2| ≥ 2): (n x − s m)(x − c2) = n x² − (s m + n c2) x + s m c2
      const sm = v.sgn * v.m;
      const B = -(sm + v.n * v.c2); // coefficient of x in n x² + B x + C0
      const C0 = sm * v.c2;
      // n sin²θ = n − n x²: n − n x² − B' x = R  ↔  n x² + B' x + (R − n) = 0 with B' = B, R = C0 + n
      const R = C0 + v.n;
      const lhsL = `${v.n === 1 ? "" : v.n}\\sin^{2}\\theta${B === 0 ? "" : `${-B < 0 ? " - " : " + "}${Math.abs(B) === 1 ? "" : Math.abs(B)}\\cos\\theta`}`;
      const quad: EquationSpec = { type: "equation", value: tidyT(`${v.n}*x^2 + (${B})*x + (${C0}) = 0`), variables: ["x"] };
      const root = Q(sm, v.n);
      return {
        stem: `\\(${lhsL} = ${R}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Writing \\(x = \\cos\\theta\\), show that the equation becomes a quadratic in \\(x\\), and write it down.",
            boxes: [{ id: "quad", label: "Equation:", answer: quad }],
            rule: { kind: "all", marks: 2 },
            markScheme: ["M1 for replacing \\(\\sin^{2}\\theta\\) by \\(1 - \\cos^{2}\\theta\\)", `A1 for \\(${quadL(v.n, B, C0, "x", "x^{2}")} = 0\\) (oe)`],
            explanation: `\\(${v.n === 1 ? "" : v.n}(1 - x^{2})${-B === 0 ? "" : `${-B < 0 ? " - " : " + "}${Math.abs(B) === 1 ? "" : Math.abs(B)}x`} = ${R}\\), which rearranges to \\(${quadL(v.n, B, C0, "x", "x^{2}")} = 0\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Hence find the exact value of \\(\\cos\\theta\\).",
            boxes: [{ id: "cos", label: "\\(\\cos\\theta =\\)", answer: { type: "exact", value: text(root), simplestFraction: true, decimalOk: true }, commonErrors: [{ match: exact(String(v.c2)), feedback: `\\(\\cos\\theta\\) is between \\(-1\\) and \\(1\\), so \\(x = ${v.c2}\\) is impossible.` }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for solving: \\((${quadL(v.n, -sm, 0, "x", "")})(x ${v.c2 < 0 ? "+" : "-"} ${Math.abs(v.c2)}) = 0\\)`, `A1 for \\(${latex(root)}\\) only`],
            explanation: `\\((${quadL(v.n, -sm, 0, "x", "")})(x ${v.c2 < 0 ? "+" : "-"} ${Math.abs(v.c2)}) = 0\\) gives \\(x = ${latex(root)}\\) or \\(x = ${v.c2}\\). A cosine can't be \\(${v.c2}\\), so \\(\\cos\\theta = ${latex(root)}\\).`
          }
        ]
      };
    }
    // hard: roots s1 = m/n (or −m/n) and s2 = −1/s1: b = k m n, a = ±k(n² − m²)
    const b = v.k * v.m * v.n;
    const a = v.sgn * v.k * (v.n * v.n - v.m * v.m);
    const s1 = Q(v.sgn * v.m, v.n);
    const s2 = Q(-v.sgn * v.n, v.m);
    const quad: EquationSpec = { type: "equation", value: tidyT(`${b}*x^2 + (${a})*x - ${b} = 0`), variables: ["x"] };
    return {
      stem: `\\(${a === 1 ? "" : a === -1 ? "-" : a}\\tan\\theta = ${b}\\cos\\theta\\), where \\(\\cos\\theta \\neq 0\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Writing \\(x = \\sin\\theta\\), show that the equation becomes a quadratic in \\(x\\), and write it down.",
          boxes: [{ id: "quad", label: "Equation:", answer: quad }],
          rule: { kind: "all", marks: 3 },
          markScheme: ["M1 for \\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\) and multiplying by \\(\\cos\\theta\\)", "M1 for \\(\\cos^{2}\\theta = 1 - \\sin^{2}\\theta\\)", `A1 for \\(${quadL(b, a, -b, "x", "x^{2}")} = 0\\) (oe)`],
          explanation: `\\(${a}\\frac{\\sin\\theta}{\\cos\\theta} = ${b}\\cos\\theta\\), so \\(${a}\\sin\\theta = ${b}\\cos^{2}\\theta = ${b}(1 - \\sin^{2}\\theta)\\). With \\(x = \\sin\\theta\\): \\(${quadL(b, a, -b, "x", "x^{2}")} = 0\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Hence find the exact value of \\(\\sin\\theta\\).",
          boxes: [{ id: "sin", label: "\\(\\sin\\theta =\\)", answer: { type: "exact", value: text(s1), simplestFraction: true, decimalOk: true }, commonErrors: [{ match: exact(text(s2)), feedback: `\\(\\sin\\theta\\) is between \\(-1\\) and \\(1\\), so \\(${latex(s2)}\\) is impossible.` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for solving the quadratic", `A1 for \\(${latex(s1)}\\) only`],
          explanation: `The roots are \\(x = ${latex(s1)}\\) and \\(x = ${latex(s2)}\\). A sine can't be \\(${latex(s2)}\\), so \\(\\sin\\theta = ${latex(s1)}\\).`
        }
      ]
    };
  }
};
