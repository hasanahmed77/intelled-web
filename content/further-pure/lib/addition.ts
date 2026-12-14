// Addition formulae: exact values, solving and integrating with identities
// (pattern catalogue: content/further-pure/analysis/patterns/addition-formulae.md).
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec, ExpressionSpec } from "@/features/marking/types";
import { constant } from "./calculus";
import type { Pattern } from "./logs";
import { add, div, isZero, latex, mul, neg, Q, sub, text, type Q as Rat } from "./rational";
import { degList, degSet, fromRoots, intList, intSet, piOf, solveDeg } from "./trig-equations";
import { f1 } from "./triangles";

// ---------------------------------------------------------------------------
// Exact values a + b√2 + c√3 + dπ
// ---------------------------------------------------------------------------

export type Ex = { r: Rat; s2: Rat; s3: Rat; pi: Rat; s6: Rat };
const Z = Q(0);
export const ex = (r: Rat = Z, s2: Rat = Z, s3: Rat = Z, pi: Rat = Z, s6: Rat = Z): Ex => ({ r, s2, s3, pi, s6 });
export const exAdd = (x: Ex, y: Ex): Ex => ex(add(x.r, y.r), add(x.s2, y.s2), add(x.s3, y.s3), add(x.pi, y.pi), add(x.s6, y.s6));
export const exScale = (x: Ex, k: Rat): Ex => ex(mul(x.r, k), mul(x.s2, k), mul(x.s3, k), mul(x.pi, k), mul(x.s6, k));
/** Product of two values without π (basis 1, √2, √3, √6). */
export function exMul(x: Ex, y: Ex): Ex {
  const m = mul;
  const r = add(add(m(x.r, y.r), m(Q(2), m(x.s2, y.s2))), add(m(Q(3), m(x.s3, y.s3)), m(Q(6), m(x.s6, y.s6))));
  const s2 = add(add(m(x.r, y.s2), m(x.s2, y.r)), add(m(Q(3), m(x.s3, y.s6)), m(Q(3), m(x.s6, y.s3))));
  const s3 = add(add(m(x.r, y.s3), m(x.s3, y.r)), add(m(Q(2), m(x.s2, y.s6)), m(Q(2), m(x.s6, y.s2))));
  const s6 = add(add(m(x.r, y.s6), m(x.s6, y.r)), add(m(x.s2, y.s3), m(x.s3, y.s2)));
  return ex(r, s2, s3, Z, s6);
}
const exNum = (x: Ex) =>
  x.r[0] / x.r[1] + (x.s2[0] / x.s2[1]) * Math.SQRT2 + (x.s3[0] / x.s3[1]) * Math.sqrt(3) + (x.pi[0] / x.pi[1]) * Math.PI + (x.s6[0] / x.s6[1]) * Math.sqrt(6);
export const exValue = exNum;

/** "\frac{\pi}{8} + \frac{1}{4}", terms in the order π, rational, √2, √3. */
export function exL(x: Ex): string {
  const terms: Array<[Rat, string]> = [
    [x.pi, "\\pi"],
    [x.r, ""],
    [x.s2, "\\sqrt{2}"],
    [x.s3, "\\sqrt{3}"],
    [x.s6, "\\sqrt{6}"]
  ];
  let out = "";
  for (const [k, u] of terms) {
    if (isZero(k)) continue;
    const a: Rat = [Math.abs(k[0]), k[1]];
    const body = !u ? latex(a) : a[1] === 1 ? `${a[0] === 1 ? "" : a[0]}${u}` : `\\frac{${a[0] === 1 ? "" : a[0]}${u}}{${a[1]}}`;
    out += out ? (k[0] < 0 ? ` - ${body}` : ` + ${body}`) : k[0] < 0 ? `-${body}` : body;
  }
  return out || "0";
}
/** "pi/8 + 1/4" for marking. */
export function exT(x: Ex): string {
  const terms: Array<[Rat, string]> = [
    [x.pi, "pi"],
    [x.r, ""],
    [x.s2, "sqrt(2)"],
    [x.s3, "sqrt(3)"],
    [x.s6, "sqrt(6)"]
  ];
  let out = "";
  for (const [k, u] of terms.filter(([c]) => !isZero(c))) {
    const a = text([Math.abs(k[0]), k[1]]);
    const body = u ? (a === "1" ? u : `${a}*${u}`) : a;
    out += out ? ` ${k[0] < 0 ? "-" : "+"} ${body}` : `${k[0] < 0 ? "-" : ""}${body}`;
  }
  return out || "0";
}

/** sin or cos of a multiple of 30° or 45°, exactly. */
export function trigEx(fn: "sin" | "cos", deg: number): Ex {
  const d = ((deg % 360) + 360) % 360;
  const q = Math.min(3, Math.floor(d / 90));
  const ref = [d, 180 - d, d - 180, 360 - d][q];
  const sign = fn === "sin" ? (d > 180 && d < 360 ? -1 : 1) : d > 90 && d < 270 ? -1 : 1;
  const sinRef: Record<number, Ex> = { 0: ex(), 30: ex(Q(1, 2)), 45: ex(Z, Q(1, 2)), 60: ex(Z, Z, Q(1, 2)), 90: ex(Q(1)) };
  const cosRef: Record<number, Ex> = { 0: ex(Q(1)), 30: ex(Z, Z, Q(1, 2)), 45: ex(Z, Q(1, 2)), 60: ex(Q(1, 2)), 90: ex() };
  const v = (fn === "sin" ? sinRef : cosRef)[ref];
  if (!v) throw new Error(`no exact value for ${fn} ${deg}`);
  return exScale(v, Q(sign));
}

const exact = (value: string): ExactSpec => ({ type: "exact", value });
const fracSpec = (r: Rat): ExactSpec => ({ type: "exact", value: text(r), simplestFraction: true, decimalOk: true });

// ---------------------------------------------------------------------------
// AF2 · Exact values with the addition formulae
// ---------------------------------------------------------------------------

/**
 * easy:   sin A, cos B given (A, B acute): sin(A + B)
 * medium: A obtuse, B acute: cos(A − B) and tan(A + B)
 * hard:   exact sin, cos or tan of 15°, 75°, 105° or 165° in surd form
 */
type AF2 = { t1: number; t2: number; ang: number; which: number; split: number };
const TRIPLES: Array<[number, number, number]> = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29]
];
const SPLIT: Record<number, Array<[number, number]>> = {
  15: [
    [45, -30],
    [60, -45]
  ],
  75: [
    [45, 30],
    [120, -45]
  ],
  105: [
    [60, 45],
    [135, -30]
  ],
  165: [
    [120, 45],
    [135, 30]
  ],
  195: [
    [225, -30],
    [150, 45]
  ],
  255: [
    [225, 30],
    [210, 45]
  ],
  285: [
    [315, -30],
    [240, 45]
  ],
  345: [
    [315, 30],
    [300, 45]
  ]
};

export const af2: Pattern<AF2> = {
  pick(rng) {
    return { t1: rng.int(0, 9), t2: rng.int(0, 9), ang: rng.pick([15, 75, 105, 165, 195, 255, 285, 345]), which: rng.int(0, 1), split: rng.int(0, 1) };
  },
  accept: (v, difficulty) => difficulty === "hard" || v.t1 !== v.t2,
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const [p, q] = SPLIT[v.ang][v.split];
      const sumL = `${p}^{\\circ} ${q < 0 ? "-" : "+"} ${Math.abs(q)}^{\\circ}`;
      const sinV = exAdd(exMul(trigEx("sin", p), trigEx("cos", q)), exMul(trigEx("cos", p), trigEx("sin", q)));
      const cosV = exAdd(exMul(trigEx("cos", p), trigEx("cos", q)), exScale(exMul(trigEx("sin", p), trigEx("sin", q)), Q(-1)));
      const first = v.which === 0 ? "sin" : "cos";
      const firstV = first === "sin" ? sinV : cosV;
      const tanEx = tanExact(v.ang);
      const naive = exAdd(trigEx(first, p), trigEx(first, Math.abs(q)));
      return {
        stem: `Use \\(${v.ang}^{\\circ} = ${sumL}\\) and the addition formulae. Do not use a calculator.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Find the exact value of \\(\\${first} ${v.ang}^{\\circ}\\), in surd form.`,
            boxes: [{ id: first, label: `\\(\\${first} ${v.ang}^{\\circ} =\\)`, answer: exact(exT(firstV)), commonErrors: [{ match: exact(exT(naive)), feedback: `\\(\\${first}(A ${q < 0 ? "-" : "+"} B)\\) is not \\(\\${first} A ${q < 0 ? "-" : "+"} \\${first} B\\): use the addition formula.` }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for the correct expansion of \\(\\${first}(${sumL})\\)`, "M1 for substituting exact values", `A1 for \\(${exL(firstV)}\\) (oe)`],
            explanation:
              first === "sin"
                ? `\\(\\sin(${sumL}) = \\sin ${p}^{\\circ}\\cos ${q}^{\\circ} + \\cos ${p}^{\\circ}\\sin ${q}^{\\circ} = ${exL(sinV)}\\).`
                : `\\(\\cos(${sumL}) = \\cos ${p}^{\\circ}\\cos ${q}^{\\circ} - \\sin ${p}^{\\circ}\\sin ${q}^{\\circ} = ${exL(cosV)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find the exact value of \\(\\tan ${v.ang}^{\\circ}\\), in the form \\(a + b\\sqrt{3}\\).`,
            boxes: [{ id: "tan", label: `\\(\\tan ${v.ang}^{\\circ} =\\)`, answer: exact(exT(tanEx)) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(\\tan(${sumL}) = \\frac{\\tan ${p}^{\\circ} ${q < 0 ? "-" : "+"} \\tan ${Math.abs(q)}^{\\circ}}{1 ${q < 0 ? "+" : "-"} \\tan ${p}^{\\circ}\\tan ${Math.abs(q)}^{\\circ}}\\)`, "M1 for rationalising the denominator", `A1 for \\(${exL(tanEx)}\\)`],
            explanation: `\\(\\tan(${sumL}) = \\frac{\\tan ${p}^{\\circ} ${q < 0 ? "-" : "+"} \\tan ${Math.abs(q)}^{\\circ}}{1 ${q < 0 ? "+" : "-"} \\tan ${p}^{\\circ}\\tan ${Math.abs(q)}^{\\circ}}\\). Substituting exact values and rationalising the denominator gives \\(${exL(tanEx)}\\).`
          }
        ]
      };
    }
    const [a1, b1, h1] = TRIPLES[v.t1 % 5];
    const [a2, b2, h2] = TRIPLES[v.t2 % 5];
    // swap legs for variety
    const sA = Q(v.t1 >= 5 ? b1 : a1, h1);
    const cAabs = Q(v.t1 >= 5 ? a1 : b1, h1);
    const cB = Q(v.t2 >= 5 ? b2 : a2, h2);
    const sB = Q(v.t2 >= 5 ? a2 : b2, h2);
    if (difficulty === "easy") {
      const val = add(mul(sA, cB), mul(cAabs, sB));
      return {
        stem: `\\(A\\) and \\(B\\) are acute angles with \\(\\sin A = ${latex(sA)}\\) and \\(\\cos B = ${latex(cB)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the exact value of \\(\\sin(A + B)\\).",
            boxes: [
              { id: "ca", label: "\\(\\cos A =\\)", answer: fracSpec(cAabs) },
              { id: "sb", label: "\\(\\sin B =\\)", answer: fracSpec(sB) },
              { id: "sab", label: "\\(\\sin(A + B) =\\)", answer: fracSpec(val), commonErrors: [{ match: fracSpec(add(sA, sB)), feedback: "\\(\\sin(A + B) \\neq \\sin A + \\sin B\\): use \\(\\sin A\\cos B + \\cos A\\sin B\\)." }] }
            ],
            rule: { kind: "final", final: "sab", marks: 4, method: [{ box: "ca", marks: 1 }, { box: "sb", marks: 1 }] },
            markScheme: [`B1 for \\(\\cos A = ${latex(cAabs)}\\)`, `B1 for \\(\\sin B = ${latex(sB)}\\)`, "M1 for \\(\\sin A\\cos B + \\cos A\\sin B\\)", `A1 for \\(${latex(val)}\\)`],
            explanation: `\\(\\cos A = \\sqrt{1 - \\sin^{2} A} = ${latex(cAabs)}\\) and \\(\\sin B = ${latex(sB)}\\). \\(\\sin(A + B) = ${latex(sA)} \\times ${latex(cB)} + ${latex(cAabs)} \\times ${latex(sB)} = ${latex(val)}\\).`
          }
        ]
      };
    }
    const cA = neg(cAabs);
    const cosAmB = add(mul(cA, cB), mul(sA, sB));
    const tA = div(sA, cA);
    const tB = div(sB, cB);
    const den = sub(Q(1), mul(tA, tB));
    const tanApB = isZero(den) ? null : div(add(tA, tB), den);
    return {
      stem: `\\(\\sin A = ${latex(sA)}\\), where \\(A\\) is obtuse, and \\(\\cos B = ${latex(cB)}\\), where \\(B\\) is acute.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the exact value of \\(\\cos(A - B)\\).",
          boxes: [{ id: "cab", label: "\\(\\cos(A - B) =\\)", answer: fracSpec(cosAmB), commonErrors: [{ match: fracSpec(add(mul(cAabs, cB), mul(sA, sB))), feedback: "\\(A\\) is obtuse, so \\(\\cos A\\) is negative." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`B1 for \\(\\cos A = ${latex(cA)}\\) and \\(\\sin B = ${latex(sB)}\\)`, "M1 for \\(\\cos A\\cos B + \\sin A\\sin B\\)", `A1 for \\(${latex(cosAmB)}\\)`],
          explanation: `\\(\\cos A = ${latex(cA)}\\) (negative: \\(A\\) is obtuse), \\(\\sin B = ${latex(sB)}\\). \\(\\cos(A - B) = ${latex(cA)} \\times ${latex(cB)} + ${latex(sA)} \\times ${latex(sB)} = ${latex(cosAmB)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the exact value of \\(\\tan(A + B)\\).",
          boxes: [{ id: "tab", label: "\\(\\tan(A + B) =\\)", answer: fracSpec(tanApB ?? Q(0)) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`B1 for \\(\\tan A = ${latex(tA)}\\), \\(\\tan B = ${latex(tB)}\\)`, "M1 for \\(\\frac{\\tan A + \\tan B}{1 - \\tan A\\tan B}\\)", `A1 for \\(${latex(tanApB ?? Q(0))}\\)`],
          explanation: `\\(\\tan A = ${latex(tA)}\\), \\(\\tan B = ${latex(tB)}\\). \\(\\tan(A + B) = \\frac{${latex(tA)} + ${latex(tB)}}{1 - (${latex(tA)})(${latex(tB)})} = ${latex(tanApB ?? Q(0))}\\).`
        }
      ]
    };
  }
};

/** tan of 15°, 75°, 105°, 165°: ±2 ± √3. */
export function tanExact(deg: number): Ex {
  const t: Record<number, [number, number]> = { 15: [2, -1], 75: [2, 1], 105: [-2, -1], 165: [-2, 1] };
  const [a, b] = t[deg % 180];
  return ex(Q(a), Z, Q(b));
}

// ---------------------------------------------------------------------------
// AF3 · Solve using an identity
// ---------------------------------------------------------------------------

/**
 * easy:   p cos 2x = q cos x + r → quadratic in cos x (0° ≤ x < 360°, 1 dp)
 * medium: sin(x + α) = k cos x → tan x = (k − sin α)/cos α (0° ≤ x < 360°, 1 dp)
 * hard:   a sin θ − b sin³θ = c via sin 3θ (or cos 3θ), whole-degree answers
 */
type AF3 = { r1: Rat; r2: Rat; alpha: number; k: number; fn: "sin" | "cos"; m: number; v: number; hi: number };
const ROOTS: Rat[] = [Q(1, 3), Q(2, 3), Q(-1, 3), Q(-2, 3), Q(1, 4), Q(3, 4), Q(-1, 4), Q(-3, 4), Q(2, 5), Q(-2, 5), Q(3, 5), Q(-3, 5), Q(1, 2), Q(-1, 2)];

export const af3: Pattern<AF3> = {
  pick(rng) {
    return {
      r1: rng.pick(ROOTS),
      r2: rng.bool() ? rng.pick(ROOTS) : Q(rng.pick([2, -2, 3, -3])),
      alpha: rng.pick([30, 45, 60]),
      k: rng.pick([-3, -2, -1, 1, 2, 3, 4]),
      fn: rng.pick(["sin", "cos"] as const),
      m: rng.pick([2, 4]),
      v: rng.pick([1, -1, 2, -2]),
      hi: rng.pick([180, 360])
    };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.r1[0] * v.r2[1] !== v.r2[0] * v.r1[1];
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      let [A, B, C] = fromRoots(v.r1, v.r2); // A c² + B c + C = 0
      if (A % 2 !== 0) [A, B, C] = [2 * A, 2 * B, 2 * C];
      const p = A / 2; // p cos 2x = 2p c² − p  ⇒  2p c² − p − q c − r = 0
      const q = -B;
      const r = -C - p;
      const roots = [v.r1, v.r2].filter((x) => Math.abs(x[0] / x[1]) <= 1);
      const xs = roots.flatMap((x) => solveDeg("cos", x[0] / x[1], 1, 0, 0, 360)).sort((a, b) => a - b);
      const rhs = `${q === 0 ? "" : `${q < 0 ? "-" : ""}${Math.abs(q) === 1 ? "" : Math.abs(q)}\\cos x`}${r === 0 ? "" : `${q === 0 ? (r < 0 ? "-" : "") : r < 0 ? " - " : " + "}${Math.abs(r)}`}` || "0";
      return {
        stem: `Solve \\(${p === 1 ? "" : p}\\cos 2x = ${rhs}\\) for \\(0^{\\circ} \\leq x < 360^{\\circ}\\), giving your answers to 1 decimal place.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Use \\(\\cos 2x = 2\\cos^{2} x - 1\\) to form a quadratic in \\(\\cos x\\), then list every solution.",
            boxes: [{ id: "x", label: "\\(x =\\)", answer: degSet(xs) }],
            rule: { kind: "all", marks: 5 },
            markScheme: ["M1 for \\(\\cos 2x = 2\\cos^{2} x - 1\\)", `M1 for \\(${A}\\cos^{2} x ${B < 0 ? "-" : "+"} ${Math.abs(B)}\\cos x ${C < 0 ? "-" : "+"} ${Math.abs(C)} = 0\\) and solving`, `A1 for \\(\\cos x = ${roots.map((x) => latex(x)).join("\\) or \\(")}\\)`, "M1 for a second angle", `A1 for \\(${degList(xs)}\\)`],
            explanation: `\\(${p === 1 ? "" : p}(2\\cos^{2} x - 1) = ${rhs}\\) gives \\(${A}\\cos^{2} x ${B < 0 ? "-" : "+"} ${Math.abs(B)}\\cos x ${C < 0 ? "-" : "+"} ${Math.abs(C)} = 0\\), so \\(\\cos x = ${latex(v.r1)}\\) or \\(${latex(v.r2)}\\)${roots.length < 2 ? ` (only \\(${latex(roots[0])}\\) is possible)` : ""}. Solutions: \\(${degList(xs)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const sa = trigEx("sin", v.alpha);
      const ca = trigEx("cos", v.alpha);
      const t = (v.k - exValue(sa)) / exValue(ca);
      const xs = solveDeg("tan", t, 1, 0, 0, 360);
      const tanT = `(${v.k} - (${exT(sa)}))/(${exT(ca)})`;
      const tanL = v.alpha === 30 ? (2 * v.k - 1 === 1 ? "\\frac{\\sqrt{3}}{3}" : `\\frac{${2 * v.k - 1}\\sqrt{3}}{3}`) : v.alpha === 45 ? `${v.k === 1 ? "" : v.k === -1 ? "-" : v.k}\\sqrt{2} - 1` : `${2 * v.k} - \\sqrt{3}`;
      const kL = v.k === 1 ? "" : v.k === -1 ? "-" : `${v.k}`;
      return {
        stem: `Solve \\(\\sin(x + ${v.alpha}^{\\circ}) = ${kL}\\cos x\\) for \\(0^{\\circ} \\leq x < 360^{\\circ}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Show that the equation can be written as \\(\\tan x = k\\), and find the exact value of \\(k\\).",
            boxes: [{ id: "tan", label: "\\(\\tan x =\\)", answer: exact(tanT) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(\\sin x\\cos ${v.alpha}^{\\circ} + \\cos x\\sin ${v.alpha}^{\\circ}\\)`, "M1 for dividing by \\(\\cos x\\)", `A1 for \\(${tanL}\\) (oe)`],
            explanation: `\\(\\sin x\\cos ${v.alpha}^{\\circ} + \\cos x\\sin ${v.alpha}^{\\circ} = ${kL}\\cos x\\). Divide by \\(\\cos x\\): \\(${exL(ca)}\\tan x = ${v.k} - ${exL(sa)}\\), so \\(\\tan x = ${tanL}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Hence solve the equation, giving your answers to 1 decimal place.",
            boxes: [{ id: "x", label: "\\(x =\\)", answer: degSet(xs) }],
            rule: { kind: "all", marks: 2 },
            markScheme: ["M1 for the principal value", `A1 for \\(${degList(xs)}\\)`],
            explanation: `\\(\\tan x = ${t.toFixed(4)}\\) gives \\(${f1(xs[0])}^{\\circ}\\); adding \\(180^{\\circ}\\) gives the other solution. \\(x = ${degList(xs)}\\).`
          }
        ]
      };
    }
    // hard: sin 3θ = 3 sin θ − 4 sin³θ, cos 3θ = 4 cos³θ − 3 cos θ; m·(…) = c, value c/m = v/2 or v
    const val = Q(v.v, v.m === 4 ? 2 : 2); // ±1/2 or ±1
    const c = v.m * (val[0] / val[1]);
    const fnL = v.fn === "sin" ? `${3 * v.m}\\sin\\theta - ${4 * v.m}\\sin^{3}\\theta` : `${4 * v.m}\\cos^{3}\\theta - ${3 * v.m}\\cos\\theta`;
    const xs = solveDeg(v.fn, val[0] / val[1], 3, 0, 0, v.hi);
    return {
      stem: `Given that \\(\\${v.fn} 3\\theta = ${v.fn === "sin" ? "3\\sin\\theta - 4\\sin^{3}\\theta" : "4\\cos^{3}\\theta - 3\\cos\\theta"}\\), solve \\(${fnL} = ${c}\\) for \\(0^{\\circ} \\leq \\theta < ${v.hi}^{\\circ}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Find the exact value of \\(\\${v.fn} 3\\theta\\).`,
          boxes: [{ id: "v", label: `\\(\\${v.fn} 3\\theta =\\)`, answer: fracSpec(val) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${v.m}\\${v.fn} 3\\theta = ${c}\\)`, `A1 for \\(${latex(val)}\\)`],
          explanation: `\\(${fnL} = ${v.m}(${v.fn === "sin" ? "3\\sin\\theta - 4\\sin^{3}\\theta" : "4\\cos^{3}\\theta - 3\\cos\\theta"}) = ${v.m}\\${v.fn} 3\\theta\\), so \\(\\${v.fn} 3\\theta = ${latex(val)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Hence find every solution in the interval.",
          boxes: [{ id: "x", label: "\\(\\theta =\\)", answer: intSet(xs), commonErrors: xs.filter((x) => x * 3 < 360).length < xs.length ? [{ match: intSet(xs.filter((x) => x * 3 < 360)), feedback: `\\(3\\theta\\) runs from \\(0^{\\circ}\\) to \\(${3 * v.hi}^{\\circ}\\): find every value of \\(3\\theta\\) in that range before dividing by 3.` }] : [] }],
          rule: { kind: "all", marks: 4 },
          markScheme: ["M1 for a principal value of \\(3\\theta\\)", `M1 for values of \\(3\\theta\\) up to \\(${3 * v.hi}^{\\circ}\\)`, "M1 for dividing by 3", `A1 for \\(${intList(xs)}\\) and no others`],
          explanation: `\\(3\\theta\\) is in \\([0^{\\circ}, ${3 * v.hi}^{\\circ})\\). Solving \\(\\${v.fn} 3\\theta = ${latex(val)}\\) there and dividing by 3: \\(\\theta = ${intList(xs)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AF4 · Integrate using an identity
// ---------------------------------------------------------------------------

/**
 * easy:   ∫₀^U cos²x or sin²x dx
 * medium: ∫_L^U cos²x or sin²x dx, k times
 * hard:   ∫₀^U sin³x or cos³x dx via sin 3x / cos 3x
 */
type AF4 = { fn: "sin" | "cos"; L: number; U: number; k: number };
const LIMITS = [30, 45, 60, 90, 120];

export const af4: Pattern<AF4> = {
  pick(rng, difficulty) {
    const U = rng.pick(difficulty === "hard" ? [30, 60, 90, 120, 45] : LIMITS);
    return { fn: rng.pick(["sin", "cos"] as const), L: difficulty === "medium" ? rng.pick([30, 45, 60]) : difficulty === "hard" ? rng.pick([0, 0, 30, 45, 60]) : 0, U, k: difficulty === "hard" ? rng.pick([1, 3, 12]) : rng.pick([1, 2, 4, 6]) };
  },
  accept: (v) => v.L < v.U,
  build(v, difficulty): QuestionContent {
    const limL = (d: number) => piOf(d).l;
    if (difficulty !== "hard") {
      // ∫ cos² = x/2 + sin 2x /4; ∫ sin² = x/2 − sin 2x /4
      const s = v.fn === "cos" ? 1 : -1;
      const F = (d: number) => exAdd(ex(Z, Z, Z, Q(d, 360)), exScale(trigEx("sin", 2 * d), Q(s, 4)));
      const val = exScale(exAdd(F(v.U), exScale(F(v.L), Q(-1))), Q(v.k));
      const kL = v.k === 1 ? "" : `${v.k}`;
      const identity: ExpressionSpec = { type: "expression", value: v.fn === "cos" ? "(1 + cos(2*x))/2" : "(1 - cos(2*x))/2", variables: ["x"] };
      return {
        stem: `Find the exact value of \\(\\int_{${limL(v.L)}}^{${limL(v.U)}} ${kL}\\${v.fn}^{2} x \\, \\mathrm{d}x\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Write \\(\\${v.fn}^{2} x\\) in terms of \\(\\cos 2x\\), then integrate.`,
            boxes: [
              { id: "id", label: `\\(\\${v.fn}^{2} x =\\)`, answer: identity },
              { id: "val", label: "Integral \\(=\\)", answer: constant(exT(val)) }
            ],
            rule: { kind: "final", final: "val", marks: 4, method: [{ box: "id", marks: 1 }] },
            markScheme: [`M1 for \\(\\${v.fn}^{2} x = \\frac{1 ${s > 0 ? "+" : "-"} \\cos 2x}{2}\\)`, `M1 for \\(\\frac{x}{2} ${s > 0 ? "+" : "-"} \\frac{\\sin 2x}{4}\\)`, "M1 for substituting the limits", `A1 for \\(${exL(val)}\\)`],
            explanation: `\\(\\${v.fn}^{2} x = \\frac{1 ${s > 0 ? "+" : "-"} \\cos 2x}{2}\\), which integrates to \\(\\frac{x}{2} ${s > 0 ? "+" : "-"} \\frac{\\sin 2x}{4}\\). Between \\(${limL(v.L)}\\) and \\(${limL(v.U)}\\)${v.k === 1 ? "" : `, times \\(${v.k}\\)`}: \\(${exL(val)}\\).`
          }
        ]
      };
    }
    // sin³x = (3 sin x − sin 3x)/4 → ∫ = −¾cos x + cos 3x /12;  cos³x = (3 cos x + cos 3x)/4 → ∫ = ¾ sin x + sin 3x /12
    const F = (d: number) =>
      v.fn === "sin" ? exAdd(exScale(trigEx("cos", d), Q(-3, 4)), exScale(trigEx("cos", 3 * d), Q(1, 12))) : exAdd(exScale(trigEx("sin", d), Q(3, 4)), exScale(trigEx("sin", 3 * d), Q(1, 12)));
    const val = exScale(exAdd(F(v.U), exScale(F(v.L), Q(-1))), Q(v.k));
    const kL = v.k === 1 ? "" : `${v.k}`;
    const idL = v.fn === "sin" ? "\\sin 3x = 3\\sin x - 4\\sin^{3} x" : "\\cos 3x = 4\\cos^{3} x - 3\\cos x";
    const identity: ExpressionSpec = { type: "expression", value: v.fn === "sin" ? "(3*sin(x) - sin(3*x))/4" : "(3*cos(x) + cos(3*x))/4", variables: ["x"] };
    return {
      stem: `Given that \\(${idL}\\), find the exact value of \\(\\int_{${limL(v.L)}}^{${limL(v.U)}} ${kL}\\${v.fn}^{3} x \\, \\mathrm{d}x\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write \\(\\${v.fn}^{3} x\\) in terms of \\(\\${v.fn} x\\) and \\(\\${v.fn} 3x\\), then integrate.`,
          boxes: [
            { id: "id", label: `\\(\\${v.fn}^{3} x =\\)`, answer: identity },
            { id: "val", label: "Integral \\(=\\)", answer: constant(exT(val)) }
          ],
          rule: { kind: "final", final: "val", marks: 5, method: [{ box: "id", marks: 1 }] },
          markScheme: [`M1 for \\(\\${v.fn}^{3} x = ${v.fn === "sin" ? "\\frac{3\\sin x - \\sin 3x}{4}" : "\\frac{3\\cos x + \\cos 3x}{4}"}\\)`, `M1 A1 for \\(${v.fn === "sin" ? "-\\frac{3}{4}\\cos x + \\frac{1}{12}\\cos 3x" : "\\frac{3}{4}\\sin x + \\frac{1}{12}\\sin 3x"}\\)`, "M1 for substituting the limits", `A1 for \\(${exL(val)}\\)`],
          explanation: `\\(\\${v.fn}^{3} x = ${v.fn === "sin" ? "\\frac{3\\sin x - \\sin 3x}{4}" : "\\frac{3\\cos x + \\cos 3x}{4}"}\\), which integrates to \\(${v.fn === "sin" ? "-\\frac{3}{4}\\cos x + \\frac{1}{12}\\cos 3x" : "\\frac{3}{4}\\sin x + \\frac{1}{12}\\sin 3x"}\\). From \\(${limL(v.L)}\\) to \\(${limL(v.U)}\\)${v.k === 1 ? "" : `, times \\(${v.k}\\)`}: \\(${exL(val)}\\).`
        }
      ]
    };
  }
};
