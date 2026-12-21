// IS2: solve an exponential equation by writing every term as a power of one prime (pattern catalogue: indices-and-surds.md).
// Spec: 1A Laws of indices for rational exponents (1.1).
import { defineTemplate } from "@/features/content/template";
import { Q, add, div, exactQ, fracLatex, mul, sub, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/** A factor base^(αx + β), base = prime^i; or a constant prime^c shown as `shown`. */
type Factor = { kind: "pow"; i: number; a: number; b: number } | { kind: "const"; c: Rat; shown: string };
type Params = { prime: number; left: Factor[]; right: Factor[] };

const linL = (a: number, b: number) => {
  const ax = a === 0 ? "" : a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
  if (b === 0) return ax || "0";
  if (!ax) return `${b}`;
  return `${ax} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
};
const factorL = (p: number, f: Factor) => (f.kind === "const" ? f.shown : `${p ** f.i}^{${linL(f.a, f.b)}}`);
/** Power of the prime contributed, as [x coefficient, constant]. */
const exponent = (f: Factor): [Rat, Rat] => (f.kind === "const" ? [Q(0), f.c] : [Q(f.i * f.a), Q(f.i * f.b)]);
const total = (fs: Factor[]) => fs.map(exponent).reduce<[Rat, Rat]>((s, [x, c]) => [add(s[0], x), add(s[1], c)], [Q(0), Q(0)]);

function solve(v: Params): Rat | null {
  const [lx, lc] = total(v.left);
  const [rx, rc] = total(v.right);
  const den = sub(lx, rx);
  if (den[0] === 0) return null;
  return div(sub(rc, lc), den);
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const prime = rng.pick([2, 3, 5]);
    const maxI = prime === 2 ? 4 : 2;
    const pow = (): Factor => ({ kind: "pow", i: rng.int(1, maxI), a: rng.int(1, 3), b: rng.int(-4, 4) });
    if (difficulty === "easy") return { prime, left: [pow()], right: [pow()] };
    if (difficulty === "medium") return { prime, left: [pow(), pow()], right: [pow()] };
    // hard: a constant written as a fraction or a root of the prime
    const k = rng.int(1, prime === 2 ? 5 : 3);
    const consts: Factor[] = [
      { kind: "const", c: Q(-k), shown: `\\frac{1}{${prime ** k}}` },
      { kind: "const", c: Q(1, 2), shown: `\\sqrt{${prime}}` },
      { kind: "const", c: Q(-1, 2), shown: `\\frac{1}{\\sqrt{${prime}}}` },
      { kind: "const", c: Q(2 * k + 1, 2), shown: `${prime ** k}\\sqrt{${prime}}` }
    ];
    return { prime, left: [pow(), pow()], right: [rng.pick(consts), pow()] };
  },
  accept(v) {
    const x = solve(v);
    if (!x || x[0] === 0 || x[1] > 6 || Math.abs(x[0] / x[1]) > 12) return false;
    // at least two different bases, so the method is needed
    const bases = new Set([...v.left, ...v.right].filter((f) => f.kind === "pow").map((f) => (f as { i: number }).i));
    return bases.size >= 2;
  },
  build(v) {
    const x = solve(v)!;
    const [lx, lc] = total(v.left);
    const [rx, rc] = total(v.right);
    const side = (fs: Factor[]) => fs.map((f) => factorL(v.prime, f)).join(" \\times ");
    const eqL = (x1: Rat, c: Rat) => {
      const xs = x1[0] === 0 ? "" : `${x1[0] === x1[1] ? "" : fracLatex(x1[0], x1[1])}x`;
      if (!xs) return fracLatex(c[0], c[1]);
      return c[0] === 0 ? xs : `${xs} ${c[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(c[0]), c[1])}`;
    };
    const eqV = (x1: Rat, c: Rat) => `(${x1[0]}/${x1[1]})*x + (${c[0]}/${c[1]})`;
    const powers = [...v.left, ...v.right]
      .filter((f) => f.kind === "pow")
      .map((f) => (f.kind === "pow" ? `\\(${v.prime ** f.i} = ${v.prime}^{${f.i}}\\)` : ""))
      .filter((s, i, a) => a.indexOf(s) === i);
    return {
      stem: "Show each step of your working: an answer from a calculator alone earns no marks.",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Using the laws of indices, solve\n\\(${side(v.left)} = ${side(v.right)}\\)`,
          boxes: [
            { id: "powers", label: `Equation from the powers of ${v.prime}:`, answer: { type: "equation", value: `${eqV(lx, lc)} = ${eqV(rx, rc)}`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: exactQ(x) }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "powers", marks: 2 }] },
          markScheme: [
            `M1 M1 (2 marks) for writing every term as a power of ${v.prime} and equating the powers: \\(${eqL(lx, lc)} = ${eqL(rx, rc)}\\)`,
            `A1 (3 marks in all) for \\(x = ${fracLatex(x[0], x[1])}\\) (cao)`
          ],
          explanation: `Write every base as a power of ${v.prime} (${powers.join(", ")}${v.right.filter((f) => f.kind === "const").map((f) => (f.kind === "const" ? `, \\(${f.shown} = ${v.prime}^{${fracLatex(f.c[0], f.c[1])}}\\)` : "")).join("")}). Multiplying powers adds the indices and a power of a power multiplies them, so each side is a single power of ${v.prime}: \\(${v.prime}^{${eqL(lx, lc)}} = ${v.prime}^{${eqL(rx, rc)}}\\). Equate the powers: \\(${eqL(lx, lc)} = ${eqL(rx, rc)}\\), so \\(x = ${fracLatex(x[0], x[1])}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-indices-and-surds-exponential-equations",
  subject: "ial-maths",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS2: solve an exponential equation with the laws of indices",
  ...pattern
});
