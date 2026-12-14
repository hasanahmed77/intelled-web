// Rates of change and small changes (pattern catalogue:
// content/further-pure/analysis/patterns/rates-of-change.md).
import type { QuestionContent } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";
import { constant, exactSpec } from "./calculus";
import type { Pattern } from "./logs";
import { latex, mul, Q, text, type Q as Rat } from "./rational";

const num = (n: number): NumberSpec => ({ type: "number", value: n });
const expr = (value: string, v: string): ExpressionSpec => ({ type: "expression", value, variables: [v] });
const piL = (r: Rat) => (r[1] === 1 ? `${r[0] === 1 ? "" : r[0]}\\pi` : `\\frac{${r[0] === 1 ? "" : r[0]}\\pi}{${r[1]}}`);
const coefL = (r: Rat) => (r[0] === r[1] ? "" : latex(r));

// ---------------------------------------------------------------------------
// RC1 · Connected rates of change
// ---------------------------------------------------------------------------

/**
 * easy:   V = kh³ or V = ph² + qh; dV/dt constant; dh/dt at a depth
 * medium: a sphere, dV/dt = Aπ; the radius from a given volume, then dr/dt
 * hard:   a cone (radius of the surface a multiple of the depth), dV/dt = Aπ: dh/dt, then the rate the surface area grows
 */
type RC1 = { form: number; k: number; p: number; q: number; rate: number; H: number; lam: Rat };

export const rc1: Pattern<RC1> = {
  pick(rng, difficulty) {
    const base = { form: rng.int(0, 1), k: rng.int(1, 6), p: rng.int(1, 6), q: rng.int(1, 12), rate: rng.int(2, 60), H: rng.int(1, 8), lam: Q(1) };
    if (difficulty === "medium") return { ...base, rate: rng.int(1, 30) * 4, H: rng.int(2, 6) };
    if (difficulty === "hard") return { ...base, lam: rng.pick([Q(1), Q(1, 2), Q(1, 3), Q(2), Q(3, 2)]), rate: rng.int(2, 40), H: rng.int(2, 9) };
    return base;
  },
  accept(v, difficulty) {
    if (difficulty === "easy") {
      const d = v.form === 0 ? 3 * v.k * v.H * v.H : 2 * v.p * v.H + v.q;
      return v.rate % d !== 0 || v.rate === d; // not a whole number except 1 (keeps fractions common)
    }
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const vL = v.form === 0 ? `${v.k === 1 ? "" : v.k}h^{3}` : `${v.p === 1 ? "" : v.p}h^{2} + ${v.q}h`;
      const vT = v.form === 0 ? `${3 * v.k}*h^2` : `${2 * v.p}*h + ${v.q}`;
      const dvdhL = v.form === 0 ? `${3 * v.k}h^{2}` : `${2 * v.p}h + ${v.q}`;
      const d = v.form === 0 ? 3 * v.k * v.H * v.H : 2 * v.p * v.H + v.q;
      const ans = Q(v.rate, d);
      const wrong = Q(v.rate * d);
      return {
        stem: `Water is poured into a container at a constant rate of ${v.rate} cm³ per second. When the depth of the water is \\(h\\) cm, the volume of water in the container is \\(V\\) cm³, where \\(V = ${vL}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Work out how fast the water level is rising, in cm per second, when \\(h = ${v.H}\\).`,
            boxes: [
              { id: "dvdh", label: "\\(\\frac{\\mathrm{d}V}{\\mathrm{d}h} =\\)", answer: expr(vT, "h") },
              { id: "rate", label: "Rate (cm/s):", answer: exactSpec(ans), commonErrors: [{ match: exactSpec(wrong), feedback: "Divide by \\(\\frac{\\mathrm{d}V}{\\mathrm{d}h}\\): \\(\\frac{\\mathrm{d}h}{\\mathrm{d}t} = \\frac{\\mathrm{d}V}{\\mathrm{d}t} \\div \\frac{\\mathrm{d}V}{\\mathrm{d}h}\\)." }] }
            ],
            rule: { kind: "final", final: "rate", marks: 4, method: [{ box: "dvdh", marks: 1 }] },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}V}{\\mathrm{d}h} = ${dvdhL}\\)`, `M1 for \\(\\frac{\\mathrm{d}h}{\\mathrm{d}t} = \\frac{\\mathrm{d}V}{\\mathrm{d}t} \\div \\frac{\\mathrm{d}V}{\\mathrm{d}h}\\)`, `M1 for substituting \\(h = ${v.H}\\)`, `A1 for \\(${latex(ans)}\\)`],
            explanation: `\\(\\frac{\\mathrm{d}V}{\\mathrm{d}h} = ${dvdhL}\\), which is \\(${d}\\) when \\(h = ${v.H}\\). \\(\\frac{\\mathrm{d}h}{\\mathrm{d}t} = \\frac{${v.rate}}{${d}} = ${latex(ans)}\\) cm/s.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // V = 4/3 π r³; at r = H, V = 4/3 π H³; dV/dt = Aπ → dr/dt = A/(4H²)
      const V0 = Q(4 * v.H ** 3, 3);
      const ans = Q(v.rate, 4 * v.H * v.H);
      return {
        stem: `A spherical balloon is being inflated so that its volume increases at a constant rate of \\(${v.rate}\\pi\\) cm³ per second. (The volume of a sphere of radius \\(r\\) is \\(\\frac{4}{3}\\pi r^{3}\\).)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the rate at which the radius is increasing at the instant when the volume of the balloon is \\(${piL(V0)}\\) cm³.`,
            boxes: [
              { id: "r", label: "Radius at that instant (cm):", answer: num(v.H) },
              { id: "rate", label: "Rate (cm/s):", answer: exactSpec(ans) }
            ],
            rule: { kind: "final", final: "rate", marks: 4, method: [{ box: "r", marks: 1 }] },
            markScheme: [`M1 for \\(r = ${v.H}\\) from \\(\\frac{4}{3}\\pi r^{3} = ${piL(V0)}\\)`, `M1 for \\(\\frac{\\mathrm{d}V}{\\mathrm{d}r} = 4\\pi r^{2}\\)`, `M1 for \\(\\frac{\\mathrm{d}r}{\\mathrm{d}t} = ${v.rate}\\pi \\div 4\\pi r^{2}\\)`, `A1 for \\(${latex(ans)}\\)`],
            explanation: `\\(\\frac{4}{3}\\pi r^{3} = ${piL(V0)}\\) gives \\(r^{3} = ${v.H ** 3}\\), \\(r = ${v.H}\\). \\(\\frac{\\mathrm{d}V}{\\mathrm{d}r} = 4\\pi r^{2} = ${4 * v.H * v.H}\\pi\\), so \\(\\frac{\\mathrm{d}r}{\\mathrm{d}t} = \\frac{${v.rate}\\pi}{${4 * v.H * v.H}\\pi} = ${latex(ans)}\\) cm/s.`
          }
        ]
      };
    }
    // hard: cone, surface radius = λ × depth; V = (1/3)π λ² h³; dh/dt = A/(λ² H²); surface area πλ²h² → dS/dt = 2A/H · π
    const lam = v.lam;
    const lam2 = mul(lam, lam);
    const vCoef = mul(lam2, Q(1, 3)); // V = vCoef π h³
    const dhdt = Q(v.rate * lam2[1], lam2[0] * v.H * v.H);
    const dSdt = Q(2 * v.rate, v.H);
    const lamText = lam[0] === lam[1] ? "equal to the depth" : lam[1] === 1 ? `${lam[0]} times the depth` : lam[0] === 1 ? `\\(\\frac{1}{${lam[1]}}\\) of the depth` : `\\(${latex(lam)}\\) times the depth`;
    return {
      stem: `Water flows into an inverted cone (vertex down) at a constant rate of \\(${v.rate}\\pi\\) cm³ per second. When the depth of the water is \\(h\\) cm, the radius of the water's surface is ${lamText}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the volume of water, \\(V\\) cm³, in terms of \\(\\pi\\) and \\(h\\). Then find the rate at which the depth is increasing when \\(h = " + v.H + "\\).",
          boxes: [
            { id: "v", label: "\\(V =\\)", answer: expr(`(${text(vCoef)})*pi*h^3`, "h") },
            { id: "rate", label: "\\(\\frac{\\mathrm{d}h}{\\mathrm{d}t}\\) (cm/s):", answer: exactSpec(dhdt) }
          ],
          rule: { kind: "final", final: "rate", marks: 5, method: [{ box: "v", marks: 2 }] },
          markScheme: [`M1 for the radius \\(${coefL(lam)}h\\), A1 for \\(V = ${piL(vCoef).replace("\\pi", "\\pi h^{3}")}\\)`, `M1 for \\(\\frac{\\mathrm{d}V}{\\mathrm{d}h} = ${piL(lam2).replace("\\pi", "\\pi h^{2}")}\\)`, "M1 for dividing the rates", `A1 for \\(${latex(dhdt)}\\)`],
          explanation: `\\(V = \\frac{1}{3}\\pi (${coefL(lam)}h)^{2}h = ${piL(vCoef).replace("\\pi", "\\pi h^{3}")}\\). \\(\\frac{\\mathrm{d}V}{\\mathrm{d}h} = ${piL(lam2).replace("\\pi", "\\pi h^{2}")}\\), which is \\(${piL(mul(lam2, Q(v.H * v.H)))}\\) at \\(h = ${v.H}\\). \\(\\frac{\\mathrm{d}h}{\\mathrm{d}t} = \\frac{${v.rate}\\pi}{${piL(mul(lam2, Q(v.H * v.H)))}} = ${latex(dhdt)}\\) cm/s.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the exact rate at which the area of the water's surface is increasing when \\(h = ${v.H}\\).`,
          boxes: [{ id: "srate", label: "Rate (cm²/s):", answer: constant(`(${text(dSdt)})*pi`) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for \\(A = ${piL(lam2).replace("\\pi", "\\pi h^{2}")}\\), M1 for \\(\\frac{\\mathrm{d}A}{\\mathrm{d}t} = \\frac{\\mathrm{d}A}{\\mathrm{d}h}\\times\\frac{\\mathrm{d}h}{\\mathrm{d}t}\\)`, `A1ft for \\(${piL(dSdt)}\\)`],
          explanation: `\\(A = \\pi(${coefL(lam)}h)^{2}\\), \\(\\frac{\\mathrm{d}A}{\\mathrm{d}h} = ${piL(mul(lam2, Q(2)))}h\\). At \\(h = ${v.H}\\): \\(\\frac{\\mathrm{d}A}{\\mathrm{d}t} = ${piL(mul(lam2, Q(2 * v.H)))} \\times ${latex(dhdt)} = ${piL(dSdt)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RC2 · Small changes: percentage change
// ---------------------------------------------------------------------------

/**
 * x increases by p%.
 * easy:   y = ax^n: y increases by about np%
 * medium: y = x² + bx: about p(2x + b)/(x + b) %
 * hard:   y = e^{kx}/x: about p(kx − 1) %
 */
type RC2 = { a: number; n: Rat; b: number; k: number; m: number; p: number };

export const rc2: Pattern<RC2> = {
  pick(rng) {
    return { a: rng.int(2, 9), n: rng.pick([Q(2), Q(3), Q(4), Q(1, 2), Q(3, 2), Q(-1), Q(-2), Q(5, 2)]), b: rng.int(1, 9) * (rng.bool() ? 1 : -1), k: rng.int(1, 6), m: rng.pick([-1, 1, 2, 3]), p: rng.pick([1, 2, 3, 4, 5]) };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    const pcL = `${v.p}\\%`;
    if (difficulty === "easy") {
      const nL = v.n[1] === 1 ? `${v.n[0]}` : latex(v.n);
      const pct = mul(v.n, Q(v.p));
      return {
        stem: `\\(y = ${v.a}x^{${nL}}\\), \\(x > 0\\). The value of \\(x\\) is increased by \\(${pcL}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Use calculus to find the approximate percentage change in \\(y\\).",
            boxes: [
              { id: "dy", label: "\\(\\delta y \\approx\\)", answer: expr(`(${text(mul(Q(v.a), mul(v.n, Q(v.p, 100))))})*x^(${text(v.n)})`, "x") },
              { id: "pct", label: "Percentage change (%):", answer: exactSpec(pct), commonErrors: [{ match: exactSpec(Q(v.p)), feedback: "Use \\(\\delta y \\approx \\frac{\\mathrm{d}y}{\\mathrm{d}x}\\delta x\\) with \\(\\delta x = \\frac{" + v.p + "x}{100}\\), then divide by \\(y\\)." }] }
            ],
            rule: { kind: "final", final: "pct", marks: 3, method: [{ box: "dy", marks: 2 }] },
            markScheme: [`M1 for \\(\\delta y \\approx \\frac{\\mathrm{d}y}{\\mathrm{d}x}\\delta x\\) with \\(\\delta x = \\frac{${v.p}x}{100}\\)`, `M1 for \\(\\delta y \\approx ${coefL(mul(Q(v.a), mul(v.n, Q(v.p, 100))))}x^{${nL}}\\)`, `A1 for \\(${latex(pct)}\\%\\)`],
            explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${latex(mul(Q(v.a), v.n))}x^{${latex([v.n[0] - v.n[1], v.n[1]])}}\\) and \\(\\delta x = \\frac{${v.p}x}{100}\\), so \\(\\delta y \\approx ${latex(mul(Q(v.a), mul(v.n, Q(v.p, 100))))}x^{${nL}}\\), which is \\(\\frac{${latex(mul(v.n, Q(v.p)))}}{100}y\\): an increase of about \\(${latex(pct)}\\%\\).`.replace("\\frac{-", "-\\frac{")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const b = v.b;
      const yL = `x^{2} ${b < 0 ? "-" : "+"} ${Math.abs(b)}x`;
      const sb = `${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
      const pm = v.p === 1 ? "" : `${v.p}*`;
      const pctV = `${pm}(2*x ${sb})/(x ${sb})`;
      return {
        stem: `\\(y = ${yL}\\), \\(x > ${Math.max(0, -b)}\\). The value of \\(x\\) is increased by \\(${pcL}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Use calculus to find, in terms of \\(x\\), the approximate percentage increase in \\(y\\). Give it as a single fraction.",
            boxes: [
              { id: "dy", label: "\\(\\delta y \\approx\\)", answer: expr(`${pm}x*(2*x ${sb})/100`, "x") },
              { id: "pct", label: "Percentage increase:", answer: expr(pctV, "x") }
            ],
            rule: { kind: "final", final: "pct", marks: 4, method: [{ box: "dy", marks: 2 }] },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2x ${b < 0 ? "-" : "+"} ${Math.abs(b)}\\)`, `M1 for \\(\\delta y \\approx (2x ${b < 0 ? "-" : "+"} ${Math.abs(b)})\\frac{${v.p}x}{100}\\)`, `M1 for \\(\\frac{\\delta y}{y}\\times 100\\)`, `A1 for \\(\\frac{${v.p}(2x ${b < 0 ? "-" : "+"} ${Math.abs(b)})}{x ${b < 0 ? "-" : "+"} ${Math.abs(b)}}\\)`],
            explanation: `\\(\\delta y \\approx (2x ${b < 0 ? "-" : "+"} ${Math.abs(b)})\\times\\frac{${v.p}x}{100}\\). Divide by \\(y = x(x ${b < 0 ? "-" : "+"} ${Math.abs(b)})\\) and multiply by 100: \\(\\frac{${v.p}(2x ${b < 0 ? "-" : "+"} ${Math.abs(b)})}{x ${b < 0 ? "-" : "+"} ${Math.abs(b)}}\\) per cent.`
          }
        ]
      };
    }
    const k = v.k;
    const m = v.m;
    const pL = v.p === 1 ? "" : `${v.p}`;
    const yL = m === -1 ? `\\frac{\\mathrm{e}^{${k}x}}{x}` : `${m === 1 ? "x" : `x^{${m}}`}\\mathrm{e}^{${k}x}`;
    const facL = m === -1 ? `${k}x - 1` : `${k}x + ${m}`;
    const facT = m === -1 ? `${k}*x - 1` : `${k}*x + ${m}`;
    const dT = m === -1 ? `e^(${k}*x)*(${facT})/x^2` : `${m === 1 ? "" : m === 2 ? "x*" : `x^${m - 1}*`}e^(${k}*x)*(${facT})`;
    const dL = m === -1 ? `\\frac{\\mathrm{e}^{${k}x}(${facL})}{x^{2}}` : `${m === 2 ? "x" : m === 1 ? "" : `x^{${m - 1}}`}\\mathrm{e}^{${k}x}(${facL})`;
    const rule = m === -1 ? "quotient rule" : "product rule";
    return {
      stem: `\\(y = ${yL}\\), \\(x > 0\\). The value of \\(x\\) is increased by \\(${pcL}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Use calculus to find, in terms of \\(x\\), the approximate percentage change in \\(y\\).",
          boxes: [
            { id: "dydx", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: expr(dT, "x") },
            { id: "pct", label: "Percentage change:", answer: expr(v.p === 1 ? facT : `${v.p}*(${facT})`, "x") }
          ],
          rule: { kind: "final", final: "pct", marks: 5, method: [{ box: "dydx", marks: 2 }] },
          markScheme: [`M1 A1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${dL}\\) (${rule})`, `M1 for \\(\\delta y \\approx \\frac{\\mathrm{d}y}{\\mathrm{d}x}\\times\\frac{${v.p}x}{100}\\)`, "M1 for dividing by \\(y\\) and multiplying by 100", `A1 for \\(${pL}(${facL})\\%\\)`],
          explanation: `By the ${rule}, \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${dL}\\). \\(\\delta y \\approx ${dL}\\times\\frac{${v.p}x}{100} = \\frac{${v.p}(${facL})}{100}y\\): a change of about \\(${pL}(${facL})\\%\\).`
        }
      ]
    };
  }
};
