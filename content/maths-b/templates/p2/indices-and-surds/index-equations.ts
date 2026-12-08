// IS9: solve an equation with the unknown in the power by writing both sides as powers
// of the same prime (pattern catalogue: indices-and-surds.md; written from spec 1C).
// M1 for each side as a power of the base (working boxes), A1 for x.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { fracLatex, fractionSpec, reduce } from "../../../lib/surds";

/** (b^p)^(αx + β) = (b^q)^(γx + δ) × b^w; q = 0 means the right side is the number b^w. */
type Params = { b: number; p: number; alpha: number; beta: number; q: number; gamma: number; delta: number; w: number };

function pick(rng: Rng, difficulty: Difficulty): Params {
  const b = rng.pick([2, 3, 5]);
  const sign = () => (rng.bool() ? 1 : -1);
  if (difficulty === "easy") {
    return { b, p: 1, alpha: rng.int(1, 3), beta: rng.int(1, 5) * sign(), q: 0, gamma: 0, delta: 0, w: rng.int(2, b === 2 ? 7 : 4) };
  }
  // medium converts both sides (4 and 8, 9 and 27, 25 and 125); hard may leave one side as b
  const [p, q] = rng.shuffle(difficulty === "medium" ? [2, 3] : [1, 2, 3]).slice(0, 2);
  return {
    b,
    p,
    alpha: difficulty === "hard" ? rng.int(1, 3) : 1,
    beta: rng.int(1, 4) * sign(),
    q,
    gamma: difficulty === "hard" ? rng.int(1, 3) : 1,
    delta: rng.int(1, 4) * sign(),
    w: difficulty === "hard" ? rng.int(1, 3) * sign() : 0
  };
}

/** x as a fraction [top, bottom]. */
function solve({ p, alpha, beta, q, gamma, delta, w }: Params): [number, number] | null {
  const den = p * alpha - q * gamma;
  return den === 0 ? null : reduce(q * delta + w - p * beta, den);
}

/** "2x + 3", "x - 1", "3x" */
function linear(a: number, c: number): string {
  const xPart = a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
  return c === 0 ? xPart : `${xPart} ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
}

export default defineTemplate<Params>({
  id: "mb2-indices-and-surds-index-equations",
  subject: "maths-b",
  paper: 2,
  topic: "indices-and-surds",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS9: solve an equation with x in the power by using a common base",
  pick,
  accept: (v, difficulty) => {
    const x = solve(v);
    if (!x || x[0] === 0) return false;
    // the two powers aren't the same bracket (that would make the bases do all the work)
    if (v.q > 0 && v.alpha === v.gamma && v.beta === v.delta) return false;
    const whole = x[1] === 1;
    // easy and medium give whole answers; hard gives a fraction
    return (difficulty === "hard" ? !whole && x[1] <= 9 : whole) && Math.abs(x[0] / x[1]) <= 20;
  },
  build: (v, difficulty) => {
    const { b, p, alpha, beta, q, gamma, delta, w } = v;
    const [xTop, xBottom] = solve(v) as [number, number];
    const leftBase = b ** p;
    const left = `${leftBase}^{${linear(alpha, beta)}}`;
    const right =
      q === 0
        ? `${b ** w}`
        : `${b ** q}^{${linear(gamma, delta)}}${w === 0 ? "" : w > 0 ? ` \\times ${b ** w}` : ` \\div ${b ** -w}`}`;
    const equation = `${left} = ${right}`;

    // the powers of b on each side: "2(x - 3)", "x + 4", "3(2x + 1) - 2" (also the shown answers)
    const times = (k: number, a: number, c: number) => (k === 1 ? linear(a, c) : `${k}(${linear(a, c)})`);
    const leftPower = times(p, alpha, beta);
    const rightPower = q === 0 ? `${w}` : `${times(q, gamma, delta)}${w === 0 ? "" : ` ${w < 0 ? "-" : "+"} ${Math.abs(w)}`}`;
    const expression = (value: string): ExpressionSpec => ({ type: "expression", value, variables: ["x"] });

    // bracket lost on the left: p·αx + β instead of p(αx + β)
    const lost = reduce(q * delta + w - beta, p * alpha - q * gamma);
    const errors =
      p > 1 && (lost[0] !== xTop || lost[1] !== xBottom)
        ? [{ match: fractionSpec(lost[0], lost[1]), feedback: `\\((${b}^{${p}})^{${linear(alpha, beta)}} = ${b}^{${leftPower}}\\): multiply the whole power by ${p}, not just the \\(x\\) term.` }]
        : [];

    const easy = difficulty === "easy";
    const boxes = [
      ...(easy ? [] : [{ id: "left", label: `Working: \\(${left}\\) as a power of ${b}; the power is`, answer: expression(leftPower) }]),
      easy
        ? { id: "right", label: `Working: \\(${b ** w} = ${b}^{k}\\), \\(k =\\)`, answer: { type: "number" as const, value: w } }
        : { id: "right", label: `Working: \\(${right}\\) as a power of ${b}; the power is`, answer: expression(rightPower) },
      { id: "x", label: "\\(x =\\)", answer: fractionSpec(xTop, xBottom), commonErrors: errors }
    ];
    const method = easy
      ? [{ box: "right", marks: 1 }]
      : [
          { box: "left", marks: 1 },
          { box: "right", marks: 1 }
        ];

    // expanded: (pα)x + pβ = (qγ)x + qδ + w
    const [lx, lc, rx, rc] = [p * alpha, p * beta, q * gamma, q * delta + w];
    const rightExpanded = rx === 0 ? `${rc}` : linear(rx, rc);
    const equate = `\\(${leftPower} = ${rightPower}\\)`;
    const solveSteps =
      lx - rx === 1
        ? `\\(${linear(lx, lc)} = ${rightExpanded}\\), so \\(x = ${fracLatex(xTop, xBottom)}\\)`
        : `\\(${linear(lx, lc)} = ${rightExpanded}\\), so \\(${lx - rx === -1 ? "-" : lx - rx}x = ${rc - lc}\\) and \\(x = ${fracLatex(xTop, xBottom)}\\)`;
    const bases = [p > 1 ? `\\(${leftBase} = ${b}^{${p}}\\)` : "", q > 1 ? `\\(${b ** q} = ${b}^{${q}}\\)` : "", Math.abs(w) > 1 ? `\\(${b ** Math.abs(w)} = ${b}^{${Math.abs(w)}}\\)` : ""].filter((text, i, all) => text && all.indexOf(text) === i);

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve \\(${equation}\\).\nShow clear working.${difficulty === "hard" ? " Give your answer as a fraction in its simplest form." : ""}`,
          boxes,
          rule: { kind: "final", final: "x", marks: easy ? 2 : 3, method },
          markScheme: easy
            ? [`M1 for \\(${b ** w} = ${b}^{${w}}\\), so ${equate}`, `A1 for \\(x = ${fracLatex(xTop, xBottom)}\\) cao`]
            : [
                `M1 for the left side as a power of ${b}: \\(${left} = ${b}^{${leftPower}}\\)`,
                `M1 for the right side as a power of ${b}: \\(${right} = ${b}^{${rightPower}}\\)`,
                `A1 for \\(x = ${fracLatex(xTop, xBottom)}\\) cao`
              ],
          explanation: `Write both sides as powers of ${b}${bases.length ? `, using ${bases.join(", ")}` : ""}. A power of a power multiplies the powers; multiplying adds powers and dividing subtracts them. The bases are the same, so the powers are equal: ${equate}. ${easy ? `So \\(x = ${fracLatex(xTop, xBottom)}\\)` : `Expand and solve: ${solveSteps}`}.`
        }
      ]
    };
  }
});
