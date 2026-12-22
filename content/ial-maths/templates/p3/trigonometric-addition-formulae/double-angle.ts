// AD3: equations with double angles (pattern catalogue: trigonometric-addition-formulae.md).
// Spec: 3F Double angle formulae.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, gcd, polyLatex, type Pattern } from "../../../lib/common";
import { listL, safe1dp, safeDp, setDp, setPlaces, solveDeg, solveRad } from "../../../lib/trig";

/**
 * easy: a sin 2x = b sin x (or cos x): factorise, four solutions.
 * medium: a cos 2x + b cos x + c = 0: a quadratic in cos x with one root rejected, degrees.
 * hard: a cos 2x + b sin x + c = 0: a quadratic in sin x with two valid roots, radians to 3 d.p.
 */
type Params = { a: number; b: number; cosine: boolean; p: number; q: number; r: number; p2: number; q2: number };

const co = (k: number, f: string) => `${k === 1 ? "" : k === -1 ? "-" : k}${f}`;
const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);
const sgCo = (k: number, f: string) => `${k < 0 ? "-" : "+"} ${co(Math.abs(k), f)}`;

/** (q s - p)(q2 s - p2) scaled so the s² coefficient is even: [A, B, C]. */
function quad(v: Params, second: [number, number]): [number, number, number] {
  const [p2, q2] = second;
  const t: [number, number, number] = [v.q * q2, -(v.q * p2 + v.p * q2), v.p * p2];
  return t[0] % 2 === 0 ? t : [2 * t[0], 2 * t[1], 2 * t[2]];
}

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: rng.int(1, 6), b: nz(9), cosine: rng.bool(), p: nz(4), q: rng.int(2, 5), r: rng.pick([-1, 1]) * rng.int(2, 4), p2: nz(4), q2: rng.int(2, 5) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return Math.abs(v.b) < 2 * v.a && gcd(v.a, v.b) === 1 && safe1dp(solveDeg(v.cosine ? "sin" : "cos", v.b / (2 * v.a)));
    if (Math.abs(v.p) >= v.q || gcd(v.p, v.q) !== 1) return false;
    if (difficulty === "medium") { const [, B] = quad(v, [v.r, 1]); return B !== 0 && safe1dp(solveDeg("cos", v.p / v.q)); }
    const [, B] = quad(v, [v.p2, v.q2]);
    return Math.abs(v.p2) < v.q2 && gcd(v.p2, v.q2) === 1 && v.p * v.q2 !== v.p2 * v.q && B !== 0 && safeDp([...solveRad("sin", v.p / v.q), ...solveRad("sin", v.p2 / v.q2)], 3);
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    if (difficulty === "easy") {
      // 2a sin x cos x = b sin x (or b cos x)
      const f = v.cosine ? "\\cos x" : "\\sin x", other = v.cosine ? "\\sin x" : "\\cos x", o = v.cosine ? "sin" : "cos";
      const zero = v.cosine ? [90, 270] : [0, 180];
      const val = Q(v.b, 2 * v.a);
      const rest = solveDeg(o as "sin" | "cos", v.b / (2 * v.a));
      const xs = [...new Set([...zero, ...rest])].sort((x, y) => x - y);
      return {
        stem: `Solve \\(${co(v.a, "\\sin 2x")} = ${co(v.b, f)}\\) for \\(0 \\le x < 360${deg}\\). Round any answer that is not exact to 1 decimal place.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "c", label: `When \\(${f} \\ne 0\\), \\(${other} =\\)`, answer: exactQ(val) },
            { id: "x", label: "All solutions, \\(x =\\)", answer: setDp(xs), commonErrors: [{ match: setDp(rest), feedback: `Dividing by \\(${f}\\) loses the solutions where \\(${f} = 0\\). Factorise instead.` }] }
          ],
          rule: { kind: "final", final: "x", marks: 5, method: [{ box: "c", marks: 2 }] },
          markScheme: [`M1 (on the paper) for \\(\\sin 2x = 2\\sin x\\cos x\\)`, `A1 (2 marks) for \\(${other} = ${fracLatex(val[0], val[1])}\\)`, `B1 (on the paper) for \\(x = ${listL(zero)}\\)`, `A1 A1 (5 in all) for \\(x = ${listL(xs)}\\) and no others`],
          explanation: `\\(\\sin 2x = 2\\sin x\\cos x\\), so \\(${f}(${2 * v.a}${other} ${sg(-v.b)}) = 0\\). Either \\(${f} = 0\\), which gives \\(x = ${listL(zero)}\\), or \\(${other} = ${fracLatex(val[0], val[1])}\\), which gives \\(x = ${listL(rest)}\\).`
        }]
      };
    }
    const med = difficulty === "medium";
    const [A, B, C] = quad(v, med ? [v.r, 1] : [v.p2, v.q2]);
    const f = med ? "\\cos x" : "\\sin x", s = med ? "c" : "s";
    // medium: A c² = (A/2)(1 + cos 2x). hard: A s² = (A/2)(1 - cos 2x).
    const lead = med ? A / 2 : -A / 2, con = C + A / 2;
    const flip = lead < 0 ? -1 : 1;
    const lhs = `${co(lead * flip, "\\cos 2x")} ${sgCo(B * flip, f)} ${con === 0 ? "" : sg(con * flip)}`.trim();
    const factor = med ? [v.r, 1] : [v.p2, v.q2];
    const factored = `(${polyLatex([v.q, -v.p], s)})(${polyLatex([factor[1], -factor[0]], s)}) = 0`;
    const xs = med ? solveDeg("cos", v.p / v.q) : [...solveRad("sin", v.p / v.q), ...solveRad("sin", v.p2 / v.q2)].sort((x, y) => x - y);
    const ans = med ? listL(xs) : xs.map((x) => x.toFixed(3)).join(", ");
    const identity = med ? "\\cos 2x = 2\\cos^{2} x - 1" : "\\cos 2x = 1 - 2\\sin^{2} x";
    return {
      stem: med
        ? `Solve \\(${lhs} = 0\\) for \\(0 \\le x < 360${deg}\\). Give your answers to 1 decimal place.`
        : `Solve \\(${lhs} = 0\\) for \\(0 \\le x < 2\\pi\\). Give your answers in radians to 3 decimal places.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "q", label: `A quadratic equation in \\(${s}\\), where \\(${s} = ${f}\\):`, answer: { type: "equation", value: `${A}*${s}^2 + (${B})*${s} + (${C}) = 0`, variables: [s] } },
          { id: "x", label: "\\(x =\\)", answer: med ? setDp(xs) : setPlaces(xs, 3) }
        ],
        rule: { kind: "final", final: "x", marks: 6, method: [{ box: "q", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for using \\(${identity}\\): \\(${polyLatex([A, B, C], s)} = 0\\) (or a multiple)`, `M1 A1 (on the paper) for ${med ? `\\(${f} = ${fracLatex(v.p, v.q)}\\), rejecting \\(${f} = ${v.r}\\)` : `\\(${f} = ${fracLatex(v.p, v.q)}\\) and \\(${f} = ${fracLatex(v.p2, v.q2)}\\)`}`, `A1 A1 (6 in all) for \\(x = ${ans}\\) and no others`],
        explanation: `Use \\(${identity}\\), because the other term has \\(${f}\\) in it. This gives \\(${polyLatex([A, B, C], s)} = 0\\), so \\(${factored}\\). ${med ? `\\(${f} = ${v.r}\\) is impossible, so \\(${f} = ${fracLatex(v.p, v.q)}\\)` : `So \\(${f} = ${fracLatex(v.p, v.q)}\\) or \\(${f} = ${fracLatex(v.p2, v.q2)}\\)`}: \\(x = ${ans}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-addition-double-angle",
  subject: "ial-maths", paper: 3, topic: "trigonometric-addition-formulae", specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "AD3: equations with double angles",
  ...pattern
});
