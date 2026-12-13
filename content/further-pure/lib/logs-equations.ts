// Indices and logarithms, patterns IL4–IL7 (pattern catalogue: content/further-pure/analysis/patterns/logarithms.md).
import type { ExactSpec } from "@/features/marking/types";
import {
  equation,
  exponentOf,
  fracLatex,
  fractionSpec,
  joinTerms,
  linear,
  logL,
  num,
  reduce,
  sf3,
  type Pattern
} from "./logs";

// ---------------------------------------------------------------------------
// IL4 · Simultaneous equations with logs
// ---------------------------------------------------------------------------

/**
 * easy:   log_a x − log_a y = n,            x − y = D          (x = a^n y)
 * medium: log_a x − log_{a²}(y²) = n,       log_b(x − y) = m   (x = a^n y)
 * hard:   log_{a²} x − log_a y = 1,         x − ky = D         (x = a² y², a quadratic in y)
 */
type IL4 = { a: number; n: number; y: number; b: number; m: number; k: number };

export const il4: Pattern<IL4> = {
  pick(rng, difficulty) {
    const a = rng.pick([2, 3, 4, 5]);
    if (difficulty === "hard") return { a, n: 1, y: rng.int(1, 6), b: 0, m: 0, k: rng.int(1, 20) };
    if (difficulty === "easy") return { a, n: rng.int(1, 2), y: rng.int(1, 12), b: 0, m: 0, k: 0 };
    return { a, n: rng.int(1, 2), y: 0, b: rng.int(2, 10), m: rng.int(1, 4), k: 0 };
  },
  accept(v, difficulty) {
    const A = v.a ** v.n;
    if (difficulty === "easy") return A >= 3 && A <= 25;
    if (difficulty === "medium") {
      const total = v.b ** v.m;
      return A >= 3 && A <= 25 && total % (A - 1) === 0 && total / (A - 1) >= 2 && total / (A - 1) <= 60 && total <= 1000;
    }
    const D = v.a ** 2 * v.y * v.y - v.k * v.y;
    return D > 0 && D <= 500;
  },
  build(v, difficulty) {
    const { a, n } = v;
    const A = a ** n;
    let y = v.y;
    let x: number;
    let eq1: string;
    let eq2: string;
    let relation: string;
    let relationL: string;
    let steps: string;
    let marks: number;
    let relMarks: number;
    if (difficulty === "hard") {
      x = a * a * y * y;
      const D = x - v.k * y;
      eq1 = `${logL(a * a, "x")} - ${logL(a, "y")} = 1`;
      eq2 = `${linear(1, 0)} - ${v.k === 1 ? "" : v.k}y = ${D}`;
      relation = `x = ${a * a}y^2`;
      relationL = `x = ${a * a}y^{2}`;
      const other = reduce(-D, a * a * y);
      steps = `\\(${logL(a * a, "x")} = \\frac{1}{2}${logL(a, "x")} = ${logL(a, "\\sqrt{x}")}\\), so \\(${logL(a, "\\frac{\\sqrt{x}}{y}")} = 1\\), \\(\\sqrt{x} = ${a}y\\) and \\(${relationL}\\). Substitute into the second equation: \\(${a * a}y^{2} - ${v.k === 1 ? "" : v.k}y - ${D} = 0\\), so \\(y = ${y}\\) or \\(y = ${fracLatex(other[0], other[1])}\\). A log needs \\(y > 0\\), so \\(y = ${y}\\) and \\(x = ${x}\\).`;
      marks = 7;
      relMarks = 4;
    } else if (difficulty === "medium") {
      const total = v.b ** v.m;
      y = total / (A - 1);
      x = A * y;
      eq1 = `${logL(a, "x")} - ${logL(a * a, "y^{2}")} = ${n}`;
      eq2 = `${logL(v.b, "x - y")} = ${v.m}`;
      relation = `x = ${A}y`;
      relationL = `x = ${A}y`;
      steps = `\\(${logL(a * a, "y^{2}")} = \\frac{2${logL(a, "y")}}{2} = ${logL(a, "y")}\\), so \\(${logL(a, "\\frac{x}{y}")} = ${n}\\) and \\(${relationL}\\). The second equation gives \\(x - y = ${v.b}^{${v.m}} = ${total}\\). Substitute: \\(${A - 1}y = ${total}\\), so \\(y = ${y}\\) and \\(x = ${x}\\).`;
      marks = 7;
      relMarks = 4;
    } else {
      x = A * y;
      const D = x - y;
      eq1 = `${logL(a, "x")} - ${logL(a, "y")} = ${n}`;
      eq2 = `x - y = ${D}`;
      relation = `x = ${A}y`;
      relationL = `x = ${A}y`;
      steps = `\\(${logL(a, "x")} - ${logL(a, "y")} = ${logL(a, "\\frac{x}{y}")}\\), so \\(\\frac{x}{y} = ${a}^{${n}}\\) and \\(${relationL}\\). Substitute: \\(${A}y - y = ${D}\\), so \\(y = ${y}\\) and \\(x = ${x}\\).`;
      marks = 6;
      relMarks = 3;
    }
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve the simultaneous equations\n\\(${eq1}\\)\n\\(${eq2}\\)\nShow clear algebraic working.`,
          boxes: [
            { id: "rel", label: "Working: \\(x\\) in terms of \\(y\\) from the log equation", answer: equation(relation, ["x", "y"]) },
            { id: "x", label: "\\(x =\\)", answer: num(x) },
            { id: "y", label: "\\(y =\\)", answer: num(y) }
          ],
          rule: { kind: "final", final: ["x", "y"], marks, method: [{ box: "rel", marks: relMarks }] },
          markScheme: [
            ...(difficulty === "easy" ? [] : [`M1 for changing to base ${a}${difficulty === "medium" ? " and using the power law" : ""}`]),
            `M1 for combining the logs into one: \\(${logL(a, difficulty === "hard" ? "\\frac{\\sqrt{x}}{y}" : "\\frac{x}{y}")} = ${n}\\)`,
            `M1 for removing the logs`,
            `A1 for \\(${relationL}\\)`,
            `M1 for substituting into the other equation${difficulty === "medium" ? `, with \\(x - y = ${v.b ** v.m}\\)` : ""}${difficulty === "hard" ? " and solving the quadratic (rejecting the negative root)" : ""}`,
            `A1 for \\(x = ${x}\\), A1 for \\(y = ${y}\\)`
          ],
          explanation: steps
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IL5 · Graphs of log and exponential functions: intercepts and asymptotes
// ---------------------------------------------------------------------------

/** easy y = log_a x + c; medium y = log_a(x + k) with k = a^j; hard y = a^x − k. */
type IL5 = { a: number; c: number; j: number; k: number };

export const il5: Pattern<IL5> = {
  pick(rng, difficulty) {
    const a = rng.int(2, 9);
    if (difficulty === "easy") return { a, c: rng.pick([-3, -2, -1, 1, 2, 3]), j: 0, k: 0 };
    if (difficulty === "medium") return { a, c: 0, j: rng.int(1, 3), k: 0 };
    return { a, c: 0, j: 0, k: rng.int(2, 20) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.a ** Math.abs(v.c) <= 1000;
    if (difficulty === "medium") return v.a ** v.j <= 100;
    return v.k !== v.a;
  },
  build(v, difficulty) {
    const { a } = v;
    if (difficulty === "easy") {
      const xInt = v.c > 0 ? fractionSpec(1, a ** v.c) : fractionSpec(a ** -v.c, 1);
      const xIntL = v.c > 0 ? `\\frac{1}{${a ** v.c}}` : `${a ** -v.c}`;
      const curve = `y = ${logL(a, "x")} ${v.c > 0 ? "+" : "-"} ${Math.abs(v.c)}`;
      return {
        stem: `The curve \\(C\\) has equation \\(${curve}\\), \\(x > 0\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write down the equation of the asymptote to \\(C\\).",
            boxes: [{ id: "asym", label: "Asymptote:", answer: equation("x = 0", ["x", "y"]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for \\(x = 0\\) (the \\(y\\)-axis)"],
            explanation: `\\(${logL(a, "x")}\\) is only defined for \\(x > 0\\), and it decreases without limit as \\(x\\) approaches 0. So the curve gets closer and closer to the \\(y\\)-axis: the asymptote is \\(x = 0\\).`
          },
          {
            id: "b",
            label: "",
            stem: "Find the \\(x\\)-coordinate of the point where \\(C\\) crosses the \\(x\\)-axis.",
            boxes: [
              {
                id: "xint",
                label: "\\(x =\\)",
                answer: xInt,
                commonErrors: [{ match: fractionSpec(-v.c, 1), feedback: `At the axis \\(y = 0\\), so \\(${logL(a, "x")} = ${-v.c}\\). That is the log of \\(x\\), not \\(x\\) itself: \\(x = ${a}^{${-v.c}}\\).` }]
              }
            ],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(${logL(a, "x")} = ${-v.c}\\)`, `A1 for \\(x = ${xIntL}\\)`],
            explanation: `On the \\(x\\)-axis \\(y = 0\\), so \\(${logL(a, "x")} = ${-v.c}\\) and \\(x = ${a}^{${-v.c}} = ${xIntL}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const k = a ** v.j;
      const curve = `y = ${logL(a, `x + ${k}`)}`;
      return {
        stem: `The curve \\(C\\) has equation \\(${curve}\\), \\(x > -${k}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write down the equation of the asymptote to \\(C\\).",
            boxes: [
              {
                id: "asym",
                label: "Asymptote:",
                answer: equation(`x = -${k}`, ["x", "y"]),
                commonErrors: [{ match: equation(`y = -${k}`, ["x", "y"]), feedback: "A log curve has a vertical asymptote: where the inside of the log is 0. Its equation is \\(x = \\ldots\\)." }]
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(x = -${k}\\)`],
            explanation: `The log is defined only when \\(x + ${k} > 0\\). As \\(x\\) approaches \\(-${k}\\), \\(y\\) decreases without limit, so the asymptote is \\(x = -${k}\\).`
          },
          {
            id: "b",
            label: "",
            stem: "Where does \\(C\\) meet each coordinate axis?",
            boxes: [
              { id: "xint", label: "Crosses the \\(x\\)-axis at \\(x =\\)", answer: num(1 - k) },
              { id: "yint", label: "Crosses the \\(y\\)-axis at \\(y =\\)", answer: num(v.j) }
            ],
            rule: { kind: "each", marks: { xint: 1, yint: 1 } },
            markScheme: [`B1 for \\((${1 - k}, 0)\\)`, `B1 for \\((0, ${v.j})\\)`],
            explanation: `On the \\(x\\)-axis \\(y = 0\\): \\(x + ${k} = ${a}^{0} = 1\\), so \\(x = ${1 - k}\\). On the \\(y\\)-axis \\(x = 0\\): \\(y = ${logL(a, k)} = ${v.j}\\) because \\(${a}^{${v.j}} = ${k}\\).`
          }
        ]
      };
    }
    const { k } = v;
    const power = exponentOf(k, a);
    const xIntSpec: ExactSpec = power !== null ? { type: "exact", value: `${power}` } : { type: "exact", value: `log_${a}(${k})` };
    const xIntL = power !== null ? `${power}` : logL(a, k);
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${a}^{x} - ${k}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Write down the equation of the asymptote to \\(C\\).",
          boxes: [
            {
              id: "asym",
              label: "Asymptote:",
              answer: equation(`y = -${k}`, ["x", "y"]),
              commonErrors: [{ match: equation(`x = -${k}`, ["x", "y"]), feedback: `\\(${a}^{x}\\) gets close to 0 as \\(x\\) becomes very negative, so \\(y\\) gets close to \\(-${k}\\): the asymptote is horizontal, \\(y = \\ldots\\).` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(y = -${k}\\)`],
          explanation: `As \\(x\\) becomes very negative, \\(${a}^{x}\\) gets close to 0 (but never reaches it), so \\(y\\) gets close to \\(-${k}\\). The asymptote is \\(y = -${k}\\).`
        },
        {
          id: "b",
          label: "",
          stem: `Where does \\(C\\) meet each coordinate axis?${power === null ? " Give the \\(x\\)-coordinate exactly, as a logarithm." : ""}`,
          boxes: [
            { id: "yint", label: "Crosses the \\(y\\)-axis at \\(y =\\)", answer: num(1 - k) },
            { id: "xint", label: "Crosses the \\(x\\)-axis at \\(x =\\)", answer: xIntSpec }
          ],
          rule: { kind: "each", marks: { yint: 1, xint: 2 } },
          markScheme: [`B1 for \\((0, ${1 - k})\\)`, `M1 for \\(${a}^{x} = ${k}\\)`, `A1 for \\(x = ${xIntL}\\) (exact)`],
          explanation: `On the \\(y\\)-axis \\(x = 0\\): \\(y = ${a}^{0} - ${k} = ${1 - k}\\). On the \\(x\\)-axis \\(y = 0\\): \\(${a}^{x} = ${k}\\), so \\(x = ${logL(a, k)}${power !== null ? ` = ${power}` : ""}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IL6 · Combine logs and solve
// ---------------------------------------------------------------------------

/**
 * easy:   log_a(px + q) − log_a x = n            linear
 * medium: log_a x + log_a(x + d) = n             x(x + d) = a^n, one root rejected
 * hard:   log_a(x + p) = 1 + log_{a²}(x² + r)    (x + p)² = a²(x² + r), answers to 3 s.f.
 */
type IL6 = { a: number; n: number; p: number; q: number; d: number; x0: number; r: number };

/** Roots of the hard quadratic (a² − 1)x² − 2px + (a²r − p²) = 0 that keep x + p > 0. */
export function il6HardRoots(a: number, p: number, r: number): { roots: number[]; valid: number[] } {
  const [A, B, C] = [a * a - 1, -2 * p, a * a * r - p * p];
  const disc = B * B - 4 * A * C;
  if (disc <= 0) return { roots: [], valid: [] };
  const roots = [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)];
  return { roots, valid: roots.filter((x) => x + p > 1e-9) };
}

export const il6: Pattern<IL6> = {
  pick(rng, difficulty) {
    const a = rng.pick([2, 3, 5]);
    if (difficulty === "easy") return { a, n: rng.int(1, 2), p: rng.int(1, 9), q: rng.int(1, 30), d: 0, x0: 0, r: 0 };
    if (difficulty === "medium") return { a: rng.pick([2, 3, 4, 5, 6, 10]), n: rng.int(1, 4), p: 0, q: 0, d: 0, x0: rng.int(1, 12), r: 0 };
    return { a: rng.pick([2, 3]), n: 0, p: rng.int(1, 12), q: 0, d: 0, x0: 0, r: rng.int(1, 15) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") {
      const den = v.a ** v.n - v.p;
      return den > 0 && v.q % den !== 0 && v.q / den < 50;
    }
    if (difficulty === "medium") {
      const target = v.a ** v.n;
      const d = target / v.x0 - v.x0;
      return target <= 1000 && Number.isInteger(d) && d >= 1;
    }
    const { roots, valid } = il6HardRoots(v.a, v.p, v.r);
    if (valid.length === 0) return false;
    // roots far enough apart and not whole numbers (the question asks for 3 s.f.)
    return Math.abs(roots[1] - roots[0]) > 0.5 && roots.every((x) => Math.abs(x - Math.round(x)) > 0.01 && Math.abs(x) >= 0.1);
  },
  build(v, difficulty) {
    const { a } = v;
    if (difficulty === "easy") {
      const { n, p, q } = v;
      const A = a ** n;
      const inside = linear(p, q);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Solve \\(${logL(a, inside)} - ${logL(a, "x")} = ${n}\\).\nGive \\(x\\) as a fraction in lowest terms.`,
            boxes: [
              { id: "work", label: "Working: the equation without logs", answer: equation(`${inside} = ${A}x`, ["x"]) },
              {
                id: "x",
                label: "\\(x =\\)",
                answer: fractionSpec(q, A - p),
                commonErrors: il6EasySlip(v)
              }
            ],
            rule: { kind: "final", final: "x", marks: 3, method: [{ box: "work", marks: 2 }] },
            markScheme: [
              `M1 for combining: \\(${logL(a, `\\frac{${inside}}{x}`)} = ${n}\\)`,
              `M1 for removing the log: \\(${inside} = ${A}x\\)`,
              `A1 for \\(x = ${fracLatex(q, A - p)}\\) cao`
            ],
            explanation: `Subtracting logs divides: \\(${logL(a, `\\frac{${inside}}{x}`)} = ${n}\\). In index form \\(\\frac{${inside}}{x} = ${a}^{${n}} = ${A}\\), so \\(${inside} = ${A}x\\), \\(${A - p}x = ${q}\\) and \\(x = ${fracLatex(q, A - p)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const target = a ** v.n;
      const x0 = v.x0;
      const d = target / x0 - x0;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Solve \\(${logL(a, "x")} + ${logL(a, `x + ${d}`)} = ${v.n}\\).\nShow clear algebraic working.`,
            boxes: [
              { id: "quad", label: "Working: the equation without logs", answer: equation(`x^2 + ${d}x - ${target} = 0`, ["x"]) },
              {
                id: "x",
                label: "\\(x =\\)",
                answer: num(x0),
                commonErrors: [{ match: num(-(x0 + d)), feedback: `\\(${logL(a, "x")}\\) needs \\(x > 0\\), so \\(x = ${-(x0 + d)}\\) is rejected.` }]
              }
            ],
            rule: { kind: "final", final: "x", marks: 4, method: [{ box: "quad", marks: 2 }] },
            markScheme: [
              `M1 for combining: \\(${logL(a, `x(x + ${d})`)} = ${v.n}\\)`,
              `M1 for removing the log to get \\(x^{2} + ${d}x - ${target} = 0\\)`,
              `M1 for solving their quadratic`,
              `A1 for \\(x = ${x0}\\) only (\\(x = ${-(x0 + d)}\\) rejected)`
            ],
            explanation: `Adding logs multiplies: \\(${logL(a, `x(x + ${d})`)} = ${v.n}\\), so \\(x(x + ${d}) = ${a}^{${v.n}} = ${target}\\) and \\(x^{2} + ${d}x - ${target} = 0\\). This factorises as \\((x - ${x0})(x + ${x0 + d}) = 0\\). A log needs \\(x > 0\\), so \\(x = ${-(x0 + d)}\\) is rejected and \\(x = ${x0}\\).`
          }
        ]
      };
    }
    const { p, r } = v;
    const { roots, valid } = il6HardRoots(a, p, r);
    const A2 = a * a;
    const quadL = `${joinTerms([[A2 - 1, "x^{2}"], [-2 * p, "x"], [A2 * r - p * p, ""]])} = 0`;
    const quadValue = `${joinTerms([[A2 - 1, "x^2"], [-2 * p, "x"], [A2 * r - p * p, ""]])} = 0`;
    const rejected = roots.filter((x) => !valid.includes(x));
    const show = (x: number) => Number(x.toPrecision(3));
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve \\(${logL(a, `x + ${p}`)} = 1 + ${logL(A2, `x^{2} + ${r}`)}\\).\nGive your answers to 3 significant figures. Show clear algebraic working.`,
          boxes: [
            { id: "quad", label: "Working: the equation without logs, as a quadratic", answer: equation(quadValue, ["x"]) },
            {
              id: "x",
              label: "\\(x =\\)",
              answer: { type: "set", items: valid.map(sf3) },
              commonErrors: rejected.length ? [{ match: { type: "set", items: roots.map(sf3) }, feedback: `Check each root in the original equation: \\(x = ${show(rejected[0])}\\) makes \\(x + ${p}\\) negative, so its log is undefined.` }] : []
            }
          ],
          rule: { kind: "final", final: "x", marks: 7, method: [{ box: "quad", marks: 4 }] },
          markScheme: [
            `M1 for changing to base ${a}: \\(${logL(A2, `x^{2} + ${r}`)} = \\frac{1}{2}${logL(a, `x^{2} + ${r}`)}\\)`,
            `M1 for the power law and writing 1 as a log: \\(${logL(a, `(x + ${p})^{2}`)} = ${logL(a, `${A2}(x^{2} + ${r})`)}\\)`,
            `M1 for removing the logs: \\((x + ${p})^{2} = ${A2}(x^{2} + ${r})\\)`,
            `A1 for \\(${quadL}\\)`,
            `M1 for solving their quadratic`,
            `A1 for \\(x = ${valid.map(show).join("\\) and \\(x = ")}\\)${rejected.length ? ` (\\(x = ${show(rejected[0])}\\) rejected)` : ""}`
          ],
          explanation: `Change to base ${a}: \\(${logL(A2, `x^{2} + ${r}`)} = \\frac{1}{2}${logL(a, `x^{2} + ${r}`)}\\). Multiply the equation by 2 and write \\(2 = ${logL(a, A2)}\\): \\(${logL(a, `(x + ${p})^{2}`)} = ${logL(a, `${A2}(x^{2} + ${r})`)}\\). So \\((x + ${p})^{2} = ${A2}(x^{2} + ${r})\\), which rearranges to \\(${quadL}\\). The quadratic formula gives \\(x = ${roots.map(show).join("\\) or \\(x = ")}\\).${rejected.length ? ` A log needs \\(x + ${p} > 0\\), so \\(x = ${show(rejected[0])}\\) is rejected.` : " Both make \\(x + " + p + "\\) positive, so both are solutions."}`
        }
      ]
    };
  }
};

/** log(px + q) − log x read as log(px + q − x): x = (A − q)/(p − 1). */
function il6EasySlip(v: IL6) {
  const A = v.a ** v.n;
  if (v.p === 1) return [];
  const [n, d] = reduce(A - v.q, v.p - 1);
  const [cn, cd] = reduce(v.q, A - v.p);
  if (n * cd === cn * d) return [];
  return [{ match: fractionSpec(n, d), feedback: "Subtracting logs divides what is inside: \\(\\log m - \\log n = \\log \\frac{m}{n}\\), not \\(\\log (m - n)\\)." }];
}

// ---------------------------------------------------------------------------
// IL7 · Index laws with an unknown power: the expression is a constant
// ---------------------------------------------------------------------------

/** (p^c)^(αx + β), written with the number p^c. */
type Power = { c: number; alpha: number; beta: number };
type IL7 = { p: number; top: Power[]; bottom: Power[]; minus: boolean };

const powerTerm = (p: number, t: Power) => `${p ** t.c}^{${linear(t.alpha, t.beta)}}`;
const xCoefficient = (ts: Power[]) => ts.reduce((s, t) => s + t.c * t.alpha, 0);
const constPart = (t: Power) => t.c * t.beta;

/** The value of the expression as [top, bottom]. */
export function il7Value(v: IL7): [number, number] {
  const down = v.bottom.reduce((s, t) => s + constPart(t), 0);
  if (v.minus) {
    const [t1, t2] = v.top;
    const numerator = v.p ** constPart(t1) - v.p ** constPart(t2);
    return down >= 0 ? reduce(numerator, v.p ** down) : reduce(numerator * v.p ** -down, 1);
  }
  const e = v.top.reduce((s, t) => s + constPart(t), 0) - down;
  return e >= 0 ? reduce(v.p ** e, 1) : reduce(1, v.p ** -e);
}

export const il7: Pattern<IL7> = {
  pick(rng, difficulty) {
    const p = rng.pick([2, 3]);
    const cs = p === 2 ? [1, 2, 3, 4] : [1, 2, 3];
    const term = (xCoef: number, betas: number[]): Power | null => {
      const options = cs.filter((c) => xCoef % c === 0);
      const c = rng.pick(options);
      return { c, alpha: xCoef / c, beta: rng.pick(betas) };
    };
    const A = rng.pick([2, 3, 4, 6, 8, 12]);
    if (difficulty === "easy") {
      const a1 = rng.int(1, A - 1);
      const top = [term(a1, [-1, 0, 1, 2, 3]), term(A - a1, [-1, 0, 1, 2, 3])] as Power[];
      return { p, top, bottom: [term(A, [-2, -1, 0, 1, 2]) as Power], minus: false };
    }
    const top = [term(A, [1, 2, 3, 4]), term(A, [0, 1, 2, 3])] as Power[];
    if (difficulty === "medium") return { p, top, bottom: [term(A, [-1, 0, 1, 2]) as Power], minus: true };
    const b1 = rng.int(1, A - 1);
    return { p, top, bottom: [term(b1, [-1, 0, 1, 2]), term(A - b1, [0, 1, 2])] as Power[], minus: true };
  },
  accept(v) {
    const all = [...v.top, ...v.bottom];
    // different bases make it a real question; no x-free term
    if (new Set(all.map((t) => t.c)).size < 2 || all.some((t) => t.alpha === 0)) return false;
    if (xCoefficient(v.top.slice(0, v.minus ? 1 : 2)) !== xCoefficient(v.bottom)) return false;
    if (v.minus && constPart(v.top[0]) <= constPart(v.top[1])) return false;
    const [n, d] = il7Value(v);
    return n !== 0 && Math.abs(n) <= 2000 && d <= 2000 && !(d === 1 && n === 1);
  },
  build(v, difficulty) {
    const { p, top, bottom, minus } = v;
    const A = xCoefficient(minus ? [top[0]] : top);
    const numeratorL = minus ? `${powerTerm(p, top[0])} - ${powerTerm(p, top[1])}` : `${powerTerm(p, top[0])} \\times ${powerTerm(p, top[1])}`;
    const denominatorL = bottom.map((t) => powerTerm(p, t)).join(" \\times ");
    const [n, d] = il7Value(v);
    const asPower = (t: Power) => `${p}^{${linear(t.c * t.alpha, t.c * t.beta)}}`;
    const down = bottom.reduce((s, t) => s + constPart(t), 0);
    const e1 = constPart(top[0]);
    const e2 = constPart(top[1]);
    const stem = `Show that \\(\\frac{${numeratorL}}{${denominatorL}}\\) is a constant for all values of \\(x\\), and find its value.${d === 1 ? "" : " Give the value as a fraction in lowest terms."}`;
    if (!minus) {
      const e = e1 + e2 - down;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem,
            boxes: [
              { id: "power", label: `Working: the expression as a single power \\(${p}^{k}\\), \\(k =\\)`, answer: num(e) },
              { id: "value", label: "Value:", answer: fractionSpec(n, d) }
            ],
            rule: { kind: "final", final: "value", marks: 3, method: [{ box: "power", marks: 2 }] },
            markScheme: [
              `M1 for writing every term as a power of ${p}: ${[...top, ...bottom].filter((t) => t.c > 1).map((t) => `\\(${powerTerm(p, t)} = ${asPower(t)}\\)`).join(", ")}`,
              `M1 for adding and subtracting the powers: \\(${p}^{${e}}\\)`,
              `A1 for \\(${fracLatex(n, d)}\\) cao`
            ],
            explanation: `Write every term as a power of ${p}: ${[...top, ...bottom].filter((t) => t.c > 1).map((t) => `\\(${powerTerm(p, t)} = ${asPower(t)}\\)`).join(", ")}. Multiplying adds powers and dividing subtracts them. The \\(x\\) terms cancel (\\(${A}x\\) on top and bottom), leaving \\(${p}^{${e}} = ${fracLatex(n, d)}\\).`
          }
        ]
      };
    }
    const bracket = p ** e1 - p ** e2;
    const wrong = reduce(p ** (e1 - e2), 1);
    const [wn, wd] = down >= 0 ? reduce(wrong[0], p ** down) : reduce(wrong[0] * p ** -down, 1);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [
            { id: "top", label: `Working: the numerator as \\(${p}^{${A}x} \\times k\\), where \\(k =\\)`, answer: num(bracket) },
            {
              id: "value",
              label: "Value:",
              answer: fractionSpec(n, d),
              commonErrors: wn * d !== n * wd ? [{ match: fractionSpec(wn, wd), feedback: `\\(${p}^{${e1}} - ${p}^{${e2}}\\) is not \\(${p}^{${e1 - e2}}\\): powers subtract when you divide, not when you subtract. Work out \\(${p ** e1} - ${p ** e2}\\).` }] : []
            }
          ],
          rule: { kind: "final", final: "value", marks: 4, method: [{ box: "top", marks: 2 }] },
          markScheme: [
            `M1 for writing every term as a power of ${p}`,
            `M1 for taking out the common factor: \\(${p}^{${A}x}(${p}^{${e1}} - ${p}^{${e2}}) = ${p}^{${A}x} \\times ${bracket}\\)`,
            `M1 for the denominator as ${down === 0 ? `\\(${p}^{${A}x}\\)` : `\\(${p}^{${A}x} \\times ${p}^{${down}}\\)`} and cancelling \\(${p}^{${A}x}\\)`,
            `A1 for \\(${fracLatex(n, d)}\\) cao`
          ],
          explanation: `Write every term as a power of ${p}: ${[...top, ...bottom].filter((t) => t.c > 1).map((t) => `\\(${powerTerm(p, t)} = ${asPower(t)}\\)`).join(", ")}. The numerator is \\(${p}^{${A}x}(${p}^{${e1}} - ${p}^{${e2}}) = ${p}^{${A}x} \\times ${bracket}\\). The denominator is ${down === 0 ? `\\(${p}^{${A}x}\\)` : `\\(${p}^{${A}x} \\times ${p}^{${down}}\\)`}${difficulty === "hard" ? " (multiplying adds the powers)" : ""}. Cancel \\(${p}^{${A}x}\\): ${down === 0 ? `the value is \\(${bracket}\\)` : `\\(\\frac{${bracket}}{${p}^{${down}}} = ${fracLatex(n, d)}\\)`}.`
        }
      ]
    };
  }
};
