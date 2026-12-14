// Graphs (pattern catalogue: content/further-pure/analysis/patterns/graphs.md). Sketching and drawing
// (GR2, the curve in GR3) need drawing answers (M-9); until then the templates ask for the features of
// a rational curve (GR1), the missing values in a table (GR3) and, from a printed curve, the line to
// draw and the roots it gives (GR4).
import type { QuestionContent } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import { renderValueTable } from "@/features/content/diagrams/table";
import type { ExactSpec, NumberSpec, TupleSpec } from "@/features/marking/types";
import { equation, joinTerms, type Pattern } from "./logs";
import { add, isZero, latex, mul, neg, Q, text, type Q as Rat } from "./rational";

const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const exact = (a: Rat): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });
const point = (x: Rat, y: Rat): TupleSpec => ({ type: "tuple", items: [exact(x), exact(y)] });
const ptL = (x: Rat, y: Rat) => `\\left(${latex(x)}, ${latex(y)}\\right)`;
/** "x = -3/2" as the equation's value string. */
const eqText = (v: string, a: Rat) => `${v} = ${text(a)}`;

// ---------------------------------------------------------------------------
// GR1 · Asymptotes and intercepts of y = (ax + b)/(cx + d) (+ k)
// ---------------------------------------------------------------------------

/**
 * easy:   y = (ax + b)/(x + d)
 * medium: y = (ax + b)/(cx + d) + k  (the asymptote y = a/c + k)
 * hard:   y = (ax + b)/(x + d) with a, b, d unknown, from the two asymptotes and the y-intercept;
 *         then the x-intercept
 */
type GR1 = { a: number; b: number; c: number; d: number; k: number };

export const gr1: Pattern<GR1> = {
  pick(rng, difficulty) {
    const a = rng.int(1, 6) * sign(rng);
    const b = rng.int(1, 9) * sign(rng);
    const d = rng.int(1, 6) * sign(rng);
    if (difficulty === "medium") return { a, b, c: rng.int(2, 4), d, k: rng.int(1, 4) * sign(rng) };
    return { a, b, c: 1, d, k: 0 };
  },
  accept(v) {
    // not a constant function, and the curve crosses both axes
    if (v.a * v.d === v.b * v.c) return false;
    const top = v.a + v.k * v.c;
    const bottom = v.b + v.k * v.d;
    if (top === 0 || bottom === 0) return false;
    // the horizontal asymptote isn't y = 0 and the intercepts aren't on an asymptote
    return v.d !== 0 && v.a + v.k * v.c !== 0;
  },
  build(v, difficulty): QuestionContent {
    const { a, b, c, d, k } = v;
    const xAsym = Q(-d, c);
    const yAsym = add(Q(a, c), Q(k));
    const xInt = Q(-(b + k * d), a + k * c);
    const yInt = add(Q(b, d), Q(k));
    const numL = joinTerms([[a, "x"], [b, ""]]);
    const denL = joinTerms([[c, "x"], [d, ""]]);
    const curveL = `y = \\frac{${numL}}{${denL}}${k === 0 ? "" : k > 0 ? ` + ${k}` : ` - ${-k}`}`;
    const asymBoxes = [
      {
        id: "va",
        label: "Asymptote parallel to the \\(y\\)-axis:",
        answer: equation(eqText("x", xAsym), ["x", "y"]),
        commonErrors: [{ match: equation(eqText("x", neg(xAsym)), ["x", "y"]), feedback: "Check the sign: the asymptote is where the denominator is zero." }]
      },
      { id: "ha", label: "Asymptote parallel to the \\(x\\)-axis:", answer: equation(eqText("y", yAsym), ["x", "y"]) }
    ];
    const asymExplain = `The denominator \\(${denL}\\) is zero at \\(x = ${latex(xAsym)}\\). As \\(x\\) gets large, \\(y\\) gets close to \\(\\frac{${a}}{${c}}${k === 0 ? "" : ` ${k > 0 ? "+" : "-"} ${Math.abs(k)}`} = ${latex(yAsym)}\\).`;
    const interceptPart = (id: string, label: string): QuestionContent["parts"][number] => ({
      id,
      label,
      stem: "Work out the coordinates of the points where \\(C\\) meets the coordinate axes.",
      boxes: [
        { id: "xi", label: "On the \\(x\\)-axis:", answer: point(xInt, Q(0)) },
        { id: "yi", label: "On the \\(y\\)-axis:", answer: point(Q(0), yInt) }
      ],
      rule: { kind: "each", marks: { xi: 1, yi: 1 } },
      markScheme: [`B1 for \\(${ptL(xInt, Q(0))}\\)`, `B1 for \\(${ptL(Q(0), yInt)}\\)`],
      explanation: `Put \\(y = 0\\): ${k === 0 ? `\\(${numL} = 0\\)` : `\\(\\frac{${numL}}{${denL}} = ${-k}\\), so \\(${joinTerms([[a + k * c, "x"], [b + k * d, ""]])} = 0\\)`}, \\(x = ${latex(xInt)}\\). Put \\(x = 0\\): \\(y = ${latex(yInt)}\\).`
    });
    if (difficulty !== "hard") {
      return {
        stem: `The curve \\(C\\) has equation \\(${curveL}\\), \\(x \\neq ${latex(xAsym)}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Write down an equation of each asymptote to \\(C\\).",
            boxes: asymBoxes,
            rule: { kind: "each", marks: { va: 1, ha: 1 } },
            markScheme: [`B1 for \\(x = ${latex(xAsym)}\\)`, `B1 for \\(y = ${latex(yAsym)}\\)`],
            explanation: asymExplain
          },
          interceptPart("b", "(b)")
        ]
      };
    }
    // hard: a, b, d unknown
    return {
      stem: `For constants \\(a\\), \\(b\\) and \\(d\\), a curve \\(C\\) is given by \\(y = \\frac{ax + b}{x + d}\\).\nThe lines \\(x = ${latex(xAsym)}\\) and \\(y = ${latex(yAsym)}\\) are its asymptotes. It meets the \\(y\\)-axis at \\(${ptL(Q(0), yInt)}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the values of \\(a\\), \\(b\\) and \\(d\\).",
          boxes: [
            { id: "a", label: "\\(a =\\)", answer: exact(Q(a)) },
            { id: "b", label: "\\(b =\\)", answer: exact(Q(b)) },
            { id: "d", label: "\\(d =\\)", answer: exact(Q(d)), commonErrors: [{ match: exact(Q(-d)), feedback: "The asymptote is where \\(x + d = 0\\), so \\(d\\) has the opposite sign." }] }
          ],
          rule: { kind: "each", marks: { a: 1, b: 1, d: 1 } },
          markScheme: [`B1 for \\(d = ${d}\\)`, `B1 for \\(a = ${a}\\)`, `B1 for \\(b = ${b}\\) (from \\(\\frac{b}{d} = ${latex(yInt)}\\))`],
          explanation: `\\(x + d = 0\\) at \\(x = ${latex(xAsym)}\\), so \\(d = ${d}\\). As \\(x\\) gets large \\(y \\to a\\), so \\(a = ${a}\\). At \\(x = 0\\), \\(y = \\frac{b}{d} = ${latex(yInt)}\\), so \\(b = ${b}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out where \\(C\\) meets the \\(x\\)-axis, as coordinates.",
          boxes: [{ id: "xi", label: "", answer: point(xInt, Q(0)) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1ft for \\(${ptL(xInt, Q(0))}\\)`],
          explanation: `Put \\(y = 0\\): \\(${numL} = 0\\), so \\(x = ${latex(xInt)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// Curves used by GR3 and GR4
// ---------------------------------------------------------------------------

type Curve = { f: (x: number) => number; latex: string; text: string };

/** Cubic x³ + px² + qx + r. */
const cubic = (p: number, q: number, r: number): Curve => ({
  f: (x) => x ** 3 + p * x * x + q * x + r,
  latex: joinTerms([[1, "x^{3}"], [p, "x^{2}"], [q, "x"], [r, ""]]),
  text: "cubic"
});

const round = (x: number, dp: number) => Math.round(x * 10 ** dp) / 10 ** dp;
const dpSpec = (x: number, dp: number): NumberSpec => ({ type: "number", value: round(x, dp), accuracy: { kind: "dp", dp } });

// ---------------------------------------------------------------------------
// GR3 · Complete a table of values
// ---------------------------------------------------------------------------

/**
 * easy:   a cubic at x = -2 … 3 (whole numbers, values exact)
 * medium: y = a e^{bx} + c at half steps, 2 dp
 * hard:   y = a ln x + bx + c at x = 0.5 … 4, 2 dp
 */
type GR3 = { kind: "cubic" | "exp" | "log"; p: number; q: number; r: number; blanks: number[] };

function gr3Curve(v: GR3): { curve: Curve; xs: number[]; dp: number } {
  if (v.kind === "cubic") return { curve: cubic(v.p, v.q, v.r), xs: [-2, -1, 0, 1, 2, 3], dp: 0 };
  if (v.kind === "exp") {
    const [a, c] = [v.p, v.r];
    const b = v.q / 2;
    return {
      curve: { f: (x) => a * Math.exp(b * x) + c, latex: `${a === 1 ? "" : a}\\mathrm{e}^{${({ 1: "", 0.5: "\\frac{1}{2}", [-1]: "-", [-0.5]: "-\\frac{1}{2}" } as Record<number, string>)[b]}x}${c === 0 ? "" : c > 0 ? ` + ${c}` : ` - ${-c}`}`, text: "exp" },
      xs: [-1, -0.5, 0, 0.5, 1, 1.5, 2],
      dp: 2
    };
  }
  const [a, b, c] = [v.p, v.q, v.r];
  return {
    curve: { f: (x) => a * Math.log(x) + b * x + c, latex: `${joinTerms([[a, "\\ln x"], [b, "x"], [c, ""]])}`, text: "log" },
    xs: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4],
    dp: 2
  };
}

export const gr3: Pattern<GR3> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { kind: "cubic", p: rng.int(-3, 3), q: rng.int(-6, 2), r: rng.int(-4, 4), blanks: rng.pick([[0, 3, 5], [1, 2, 4], [0, 2, 5], [1, 3, 4]]) };
    if (difficulty === "medium") return { kind: "exp", p: rng.int(1, 3), q: rng.pick([1, 2, -1, -2]), r: rng.int(-4, 3), blanks: rng.pick([[0, 3, 6], [1, 4, 5], [1, 2, 6], [0, 4, 5]]) };
    return { kind: "log", p: rng.int(2, 4) * sign(rng), q: rng.int(1, 3) * sign(rng), r: rng.int(-3, 4), blanks: rng.pick([[0, 3, 6], [1, 4, 7], [0, 2, 5], [2, 5, 7]]) };
  },
  accept(v) {
    const { curve, xs, dp } = gr3Curve(v);
    const ys = xs.map((x) => round(curve.f(x), dp));
    // a curve with a turn in the range (worth drawing), values not too big, no blank value 0
    if (ys.some((y) => Math.abs(y) > 30)) return false;
    if (v.blanks.some((i) => ys[i] === 0)) return false;
    const d = ys.slice(1).map((y, i) => Math.sign(y - ys[i]));
    return d.some((s, i) => i > 0 && s !== d[i - 1] && s !== 0) || v.kind === "exp";
  },
  build(v): QuestionContent {
    const { curve, xs, dp } = gr3Curve(v);
    const ys = xs.map((x) => round(curve.f(x), dp));
    const shown = ys.map((y, i) => (v.blanks.includes(i) ? "" : dp === 0 ? y : y.toFixed(dp)));
    const svg = renderValueTable({ rows: [{ label: "x", values: xs }, { label: "y", values: shown }] });
    return {
      stem: `Here is a table of values for \\(y = ${curve.latex}\\).`,
      diagram: { svg, alt: `A table of values: ${xs.map((x, i) => `x = ${x}, y = ${shown[i] === "" ? "blank" : shown[i]}`).join("; ")}.` },
      parts: [
        {
          id: "a",
          label: "",
          stem: `Complete the table${dp ? `, giving each value to ${dp} decimal places` : ""}.`,
          boxes: v.blanks.map((i, j) => ({ id: `y${j + 1}`, label: `\\(x = ${xs[i]}\\):`, answer: dp ? dpSpec(ys[i], dp) : { type: "number" as const, value: ys[i] } })),
          rule: { kind: "each", marks: { y1: 1, y2: 1, y3: 1 } },
          markScheme: v.blanks.map((i) => `B1 for \\(${dp ? ys[i].toFixed(dp) : ys[i]}\\) at \\(x = ${xs[i]}\\)`).concat(["(on the paper the curve is then drawn: needs drawing answers)"]),
          explanation: `Substitute each \\(x\\) into \\(y = ${curve.latex}\\)${dp ? " and round" : ""}: ${v.blanks.map((i) => `\\(x = ${xs[i]}\\): \\(y = ${dp ? ys[i].toFixed(dp) : ys[i]}\\)`).join("; ")}.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GR4 · The straight line to draw, and the roots it gives
// ---------------------------------------------------------------------------

/**
 * The curve y = f(x) is printed. The equation rearranges to f(x) = mx + c.
 * easy:   a cubic; the equation is f(x) = k (a horizontal line)
 * medium: a cubic; the equation is f(x) − mx − c = 0, written out in full
 * hard:   y = ln x; the equation uses a log law, ln(x²) + x = c, or y = e^{x/2} with e^{x/2} + x = c
 */
type GR4 = { kind: "cubic" | "ln" | "exp"; p: number; q: number; r: number; m: Rat; c: Rat };

function gr4Curve(v: GR4): { curve: Curve; x: [number, number]; y: [number, number]; step: number } {
  if (v.kind === "cubic") return { curve: cubic(v.p, v.q, v.r), x: [-3, 3], y: [-8, 8], step: 0.5 };
  if (v.kind === "ln") return { curve: { f: Math.log, latex: "\\ln x", text: "ln" }, x: [0, 6], y: [-2, 3], step: 0.5 };
  return { curve: { f: (x) => Math.exp(x / 2), latex: "\\mathrm{e}^{\\frac{1}{2}x}", text: "exp" }, x: [-3, 3], y: [0, 5], step: 0.5 };
}

/** Roots of f(x) = mx + c in the open range, by sign changes on a fine grid and bisection. */
function roots(f: (x: number) => number, [lo, hi]: [number, number]): number[] {
  const out: number[] = [];
  const N = 6000;
  const h = (hi - lo) / N;
  let prev = f(lo + h / 2);
  for (let i = 1; i < N; i++) {
    const x = lo + h / 2 + i * h;
    const cur = f(x);
    if (prev === 0 || prev * cur < 0) {
      let [a, b] = [x - h, x];
      for (let k = 0; k < 60; k++) {
        const mid = (a + b) / 2;
        if (f(a) * f(mid) <= 0) b = mid;
        else a = mid;
      }
      out.push((a + b) / 2);
    }
    prev = cur;
  }
  return out;
}

/** The line with whole-number coefficients, e.g. "2y = -x + 3". */
function lineText(m: Rat, c: Rat): string {
  const k = (m[1] * c[1]) / hcf(m[1], c[1]);
  const [mk, ck] = [(m[0] * k) / m[1], (c[0] * k) / c[1]];
  return `${k === 1 ? "" : k}y = ${joinTerms([[mk, "x"], [ck, ""]]) || "0"}`;
}
const hcf = (x: number, y: number): number => (y ? hcf(y, x % y) : Math.abs(x));
const lineL = (m: Rat, c: Rat) => `y = ${isZero(m) ? latex(c) : `${mL(m)}${isZero(c) ? "" : ` ${c[0] < 0 ? "-" : "+"} ${latex([Math.abs(c[0]), c[1]])}`}`}`;
const mL = (m: Rat) => (m[0] === m[1] ? "x" : m[0] === -m[1] ? "-x" : `${latex(m)}x`);

export const gr4: Pattern<GR4> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { kind: "cubic", p: rng.int(-1, 1), q: rng.int(-5, -2), r: rng.int(-2, 2), m: Q(0), c: Q(rng.int(-3, 3)) };
    if (difficulty === "medium") return { kind: "cubic", p: rng.int(-1, 1), q: rng.int(-5, -2), r: rng.int(-2, 2), m: Q(rng.int(-2, 3) || 1), c: Q(rng.int(-3, 3)) };
    const kind = rng.bool() ? "ln" : "exp";
    const m = rng.pick([Q(-1), Q(1), Q(-1, 2), Q(1, 2), Q(-1, 4)]);
    const c = Q(rng.int(-2, 8), 2);
    // n: ln uses ln(x²) or ln(x³) (n = 2 or 3); e uses 1 or 2; then n·m and n·c whole numbers
    const ns = kind === "ln" ? [2, 3, 4] : [1, 2, 4];
    const n = ns.find((k) => (k * m[0]) % m[1] === 0 && (k * c[0]) % c[1] === 0) ?? 4;
    return { kind, p: n, q: 0, r: 0, m, c };
  },
  accept(v) {
    const { curve, x } = gr4Curve(v);
    const lo = v.kind === "ln" ? 0.15 : x[0];
    const g = (t: number) => curve.f(t) - (v.m[0] / v.m[1]) * t - v.c[0] / v.c[1];
    const rs = roots(g, [lo, x[1]]);
    if (rs.length < 1 || rs.length > 3) return false;
    // roots well apart, not near the ends or a whole/half number (the answer needs the graph), crossing cleanly
    if (rs.some((r, i) => i > 0 && r - rs[i - 1] < 0.5)) return false;
    if (rs.some((r) => r - lo < 0.2 || x[1] - r < 0.2)) return false;
    if (v.kind === "cubic" && rs.length < 2) return false;
    if (rs.some((r) => Math.abs(r * 2 - Math.round(r * 2)) < 0.06)) return false;
    // the line's points on the curve stay inside the printed grid
    const { y } = gr4Curve(v);
    return rs.every((r) => curve.f(r) > y[0] + 0.3 && curve.f(r) < y[1] - 0.3);
  },
  build(v, difficulty): QuestionContent {
    const { curve, x, y, step } = gr4Curve(v);
    const lo = v.kind === "ln" ? 0.15 : x[0];
    const m = v.m[0] / v.m[1];
    const c = v.c[0] / v.c[1];
    const rs = roots((t) => curve.f(t) - m * t - c, [lo, x[1]]).map((r) => round(r, 2));
    const pts: Array<[number, number]> = [];
    for (let t = lo; t <= x[1] + 1e-9; t += 0.02) pts.push([round(t, 3), round(curve.f(t), 4)]);
    const svg = renderGraph({ x, y, step: { x: step, y: v.kind === "cubic" ? 1 : step }, labelEvery: { x: 1, y: v.kind === "cubic" ? 2 : 1 }, curves: [{ points: pts }] });
    // the equation the student is given
    let given: string;
    let rearrange: string;
    if (v.kind === "cubic") {
      // f(x) − mx − c = 0, written out
      const lhs = joinTerms([[1, "x^{3}"], [v.p, "x^{2}"], [v.q - m, "x"], [v.r - c, ""]]);
      given = isZero(v.m) ? `${curve.latex} = ${latex(v.c)}` : `${lhs} = 0`;
      rearrange = isZero(v.m) ? "The equation is already \\(f(x) = k\\)." : `Add \\(${joinTerms([[m, "x"], [c, ""]])}\\) to both sides: \\(${curve.latex} = ${joinTerms([[m, "x"], [c, ""]])}\\).`;
    } else {
      // n·f(x) − n·m·x = n·c, with n making the coefficients whole (ln: f = ln x and n·f written ln(x^n))
      const n = v.p;
      const fL = v.kind === "ln" ? `\\ln\\left(x^{${n}}\\right)` : `${n === 1 ? "" : n}\\mathrm{e}^{\\frac{1}{2}x}`;
      const mx = mul(v.m, Q(-n));
      given = `${fL} ${mx[0] < 0 ? "-" : "+"} ${mx[0] === mx[1] || -mx[0] === mx[1] ? "" : latex([Math.abs(mx[0]), mx[1]])}x = ${latex(mul(v.c, Q(n)))}`;
      const first = v.kind === "ln" ? `\\(\\ln\\left(x^{${n}}\\right) = ${n}\\ln x\\), so ` : "";
      rearrange = `${first}\\(${n === 1 ? "" : n}${curve.latex} = ${n === 1 ? "" : `${n}\\left(`}${lineL(v.m, v.c).slice(4)}${n === 1 ? "" : "\\right)"}\\)${n === 1 ? "" : `; divide by ${n}`}.`;
    }
    const lineAns = lineText(v.m, v.c);
    const shownLine = lineL(v.m, v.c);
    const rootBoxes = rs.map((r, i) => ({
      id: `r${i + 1}`,
      label: rs.length === 1 ? "\\(x =\\)" : `${["Smallest", "Middle", "Largest"][rs.length === 2 && i === 1 ? 2 : i]} root:`,
      answer: { type: "number" as const, value: round(r, 1), accuracy: { kind: "range" as const, min: round(r - 0.1, 2), max: round(r + 0.1, 2) } }
    }));
    const marksRoots = Object.fromEntries(rootBoxes.map((b) => [b.id, 1]));
    const range = v.kind === "ln" ? "\\(0 < x \\leqslant 6\\)" : `\\(${x[0]} \\leqslant x \\leqslant ${x[1]}\\)`;
    return {
      stem: `The graph of \\(y = ${curve.latex}\\) is drawn for ${range}.`,
      diagram: { svg, alt: `The curve y = ${curve.text === "cubic" ? "a cubic" : curve.latex.replace(/\\[a-z]+|[{}]/g, "")} drawn on a grid for ${range.replace(/\\[a-z]+|[()\\]/g, "")}.` },
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `By drawing a suitable straight line on the graph, you can solve the equation \\(${given}\\). Write down the equation of the line.`,
          boxes: [{ id: "line", label: "", answer: equation(lineAns, ["x", "y"]) }],
          rule: { kind: "all", marks: difficulty === "easy" ? 1 : 2 },
          markScheme: difficulty === "easy" ? [`B1 for \\(${shownLine}\\)`] : [`M1 for rearranging to \\(${curve.latex} = \\ldots\\)`, `A1 for \\(${shownLine}\\)`],
          explanation: `Rearrange so that one side is \\(${curve.latex}\\): ${rearrange} The line to draw is \\(${shownLine}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Draw the line and use the graph to estimate ${rs.length === 1 ? "the root" : `the ${rs.length} roots`} of \\(${given}\\) in this range, to 1 decimal place.`,
          boxes: rootBoxes,
          rule: { kind: "each", marks: marksRoots },
          markScheme: rs.map((r) => `B1 for \\(${round(r, 1)}\\) (accept \\(${round(r - 0.1, 2)}\\) to \\(${round(r + 0.1, 2)}\\))`),
          explanation: `The roots are the \\(x\\)-coordinates where the line \\(${shownLine}\\) crosses the curve: \\(x \\approx ${rs.map((r) => round(r, 1)).join("\\), \\(")}\\).`
        }
      ]
    };
  }
};

export { roots };
