// Cubic helpers for the factor theorem templates (pattern catalogue: factor-theorem.md).
import type { QuestionPart } from "@/features/content/template";
import type { ExactSpec, ItemSpec, NumberSpec } from "@/features/marking/types";
import { gcd, mul, polyLatex, type Poly } from "./algebra";

/** A linear factor ax + b, a > 0. */
export type Lin = [number, number];

/** The cubic (or any polynomial) with these linear factors. */
export const product = (factors: Lin[], k = 1): Poly => factors.reduce<Poly>((p, f) => mul(p, f), [k]);

/** The root of ax + b as a reduced fraction p/q, q > 0. */
export function rootOf([a, b]: Lin): [number, number] {
  const g = gcd(a, b) || 1;
  const sign = a < 0 ? -1 : 1;
  return [(-b / g) * sign, (a / g) * sign];
}

/** −1/2 → "-1/2", 3 → "3" (for the marking engine). */
export const ratValue = ([p, q]: [number, number]) => (q === 1 ? `${p}` : `${p}/${q}`);

/** LaTeX for p/q: −\frac{1}{2}, 3. */
export function ratLatex([p, q]: [number, number]): string {
  if (q === 1) return `${p}`;
  return `${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}`;
}

/** An answer spec for the exact value p/q. */
export const ratSpec = (r: [number, number]): NumberSpec | ExactSpec =>
  r[1] === 1 ? { type: "number", value: r[0] } : { type: "exact", value: ratValue(r) };

/** Item specs for a set of roots. */
export const rootItems = (roots: [number, number][]): ItemSpec[] => roots.map(ratSpec);

/** The roots of these factors, distinct, in increasing order. */
export function rootsOf(factors: Lin[]): [number, number][] {
  const seen = new Map<string, [number, number]>();
  for (const f of factors) {
    const r = rootOf(f);
    seen.set(ratValue(r), r);
  }
  return [...seen.values()].sort((x, y) => x[0] / x[1] - y[0] / y[1]);
}

function reduce(p: number, q: number): [number, number] {
  const g = gcd(p, q) || 1;
  const s = q < 0 ? -1 : 1;
  return [(s * p) / g, (s * q) / g];
}

/** The value of each term of p at x = r, as reduced fractions (zero terms left out). */
export function termValues(poly: Poly, [p, q]: [number, number]): [number, number][] {
  const n = poly.length - 1;
  return poly
    .map((c, i) => (c === 0 ? null : reduce(c * p ** (n - i), q ** (n - i))))
    .filter((t): t is [number, number] => t !== null);
}

/** The value of p at x = r as a reduced fraction. */
export function valueAt(poly: Poly, r: [number, number]): [number, number] {
  return termValues(poly, r).reduce<[number, number]>(([a, b], [c, d]) => reduce(a * d + c * b, b * d), [0, 1]);
}

/** The substitution written out: 2(-5)^{3} + 9(-5)^{2} - 11(-5) - 30. */
export function substitutionLatex(poly: Poly, r: [number, number]): string {
  const n = poly.length - 1;
  const v = r[1] === 1 ? `(${r[0]})` : `\\left(${ratLatex(r)}\\right)`;
  let out = "";
  poly.forEach((c, i) => {
    if (c === 0) return;
    const power = n - i;
    const sign = c < 0 ? (out ? " - " : "-") : out ? " + " : "";
    const a = Math.abs(c);
    const body = power === 0 ? `${a}` : `${a === 1 ? "" : a}${v}${power > 1 ? `^{${power}}` : ""}`;
    out += sign + body;
  });
  return out;
}

/** The term values added up: -250 + 225 + 55 - 30. */
export function termsLatex(poly: Poly, r: [number, number]): string {
  return termValues(poly, r)
    .map((t, i) => {
      const s = ratLatex([Math.abs(t[0]), t[1]]);
      return t[0] < 0 ? (i ? ` - ${s}` : `-${s}`) : i ? ` + ${s}` : s;
    })
    .join("");
}

/** (x - 2) written with the given letter: for labels. */
export const linLatex = ([a, b]: Lin, x = "x") => `(${polyLatex([a, b], x)})`;

/**
 * FT1: "use the factor theorem to show that (ax + b) is a factor of f(x)", marked through its
 * working: M1 the value of x substituted, A1 f of that value is 0.
 */
export function showFactorPart(fn: string, poly: Poly, given: Lin, id = "a", label = "(a)"): QuestionPart {
  const r = rootOf(given);
  const wrong: [number, number] = [-r[0], r[1]];
  const g = linLatex(given);
  return {
    id,
    label,
    stem: `Using the factor theorem, prove that \\(${g}\\) is a factor of \\(${fn}(x)\\).`,
    boxes: [
      {
        id: "x",
        label: "Working: the value of \\(x\\) you substitute",
        answer: ratSpec(r),
        commonErrors:
          r[0] === 0
            ? undefined
            : [{ match: ratSpec(wrong), feedback: `\\(${g} = 0\\) when \\(x = ${ratLatex(r)}\\), not \\(${ratLatex(wrong)}\\). Substitute the value that makes the factor zero.` }]
      },
      { id: "value", label: `\\(${fn}\\) of that value \\(=\\)`, answer: { type: "number", value: 0 } }
    ],
    rule: { kind: "each", marks: { x: 1, value: 1 } },
    markScheme: [`M1 for substituting \\(x = ${ratLatex(r)}\\)`, `A1 for \\(${fn}\\left(${ratLatex(r)}\\right) = 0\\), so \\(${g}\\) is a factor`],
    explanation:
      `\\(${g} = 0\\) when \\(x = ${ratLatex(r)}\\), so work out \\(${fn}\\left(${ratLatex(r)}\\right)\\):\n` +
      `\\(${substitutionLatex(poly, r)} = ${termsLatex(poly, r)} = 0\\)\n` +
      `By the factor theorem, \\(${fn}\\left(${ratLatex(r)}\\right) = 0\\) means \\(${g}\\) is a factor. (Long division is not the factor theorem.)`
  };
}

const bracketsL = (fs: Lin[], x = "x") => fs.map((f) => linLatex(f, x)).join("");
const bracketsV = (fs: Lin[], x = "x") => fs.map((f) => `(${polyLatex(f, x).replace(/\{(\d+)\}/g, "$1")})`).join("*");

/** The working that turns the quadratic factor into its brackets, for explanations. */
function quadraticWorking(given: Lin, others: Lin[]): string {
  const q = product(others);
  return (
    `Divide by \\(${linLatex(given)}\\) (or compare coefficients) to find the quadratic factor \\(${polyLatex(q)}\\).\n` +
    `Factorise it: \\(${polyLatex(q)} = ${bracketsL(others)}\\).`
  );
}

/**
 * FT3: "hence factorise f(x) completely": M2 for the quadratic factor (its own box), then the full
 * factorisation for the rest (a correct final answer gets every mark).
 */
export function factorisePart(fn: string, given: Lin, others: Lin[], marks: number, id = "b", label = "(b)"): QuestionPart {
  const all = [given, ...others];
  const q = product(others);
  const ans = bracketsL(all);
  const sloppy = others.find((f) => f[0] !== 1);
  const commonErrors = sloppy
    ? [
        {
          match: {
            type: "expression" as const,
            value: [given, ...others].map((f) => (f === sloppy ? `(x + ${f[1]}/${f[0]})` : `(${polyLatex(f).replace(/\{(\d+)\}/g, "$1")})`)).join("*"),
            variables: ["x"]
          },
          feedback: `\\(${linLatex(sloppy)} = ${sloppy[0]}\\left(x ${sloppy[1] < 0 ? "-" : "+"} \\frac{${Math.abs(sloppy[1])}}{${sloppy[0]}}\\right)\\): writing the bracket with a fraction loses the factor ${sloppy[0]}. Keep whole numbers: \\(${linLatex(sloppy)}\\).`
        }
      ]
    : undefined;
  return {
    id,
    label,
    stem: `Hence write \\(${fn}(x)\\) as a product of three linear factors, showing your working.`,
    boxes: [
      { id: "quad", label: "Working: the quadratic factor", answer: { type: "expression", value: polyLatex(q).replace(/\{(\d+)\}/g, "$1"), variables: ["x"], form: "expanded" } },
      { id: "ans", label: `\\(${fn}(x) =\\)`, answer: { type: "expression", value: bracketsV(all), variables: ["x"], form: "factorised" }, commonErrors }
    ],
    rule: { kind: "final", final: "ans", marks, method: [{ box: "quad", marks: 2 }] },
    markScheme: [
      `M2 for the quadratic factor \\(${polyLatex(q)}\\)`,
      marks === 4 ? `M1 A1 for \\(${ans}\\) (both marks for the full factorisation)` : `A1 for \\(${ans}\\)`
    ],
    explanation: `${quadraticWorking(given, others)}\nSo \\(${fn}(x) = ${ans}\\). Leave it as brackets: don't go on to solve.`
  };
}

/**
 * FT4: "hence solve f(x) = 0" / "find where the curve crosses the x-axis": M2 for the quadratic
 * factor, then all three solutions (a correct final answer gets every mark).
 */
export function solvePart(stem: string, given: Lin, others: Lin[], id = "b", label = "(b)", ansLabel = "\\(x =\\)"): QuestionPart {
  const q = product(others);
  const roots = rootsOf([given, ...others]);
  const quadRoots = rootsOf(others);
  const list = roots.map(ratLatex).join(", \\ ");
  return {
    id,
    label,
    stem,
    boxes: [
      { id: "quad", label: "Working: the quadratic factor", answer: { type: "expression", value: polyLatex(q).replace(/\{(\d+)\}/g, "$1"), variables: ["x"], form: "expanded" } },
      {
        id: "ans",
        label: ansLabel,
        answer: { type: "set", items: rootItems(roots) },
        commonErrors: [
          {
            match: { type: "set", items: rootItems(quadRoots) },
            feedback: `Those are the solutions from the quadratic factor. The factor \\(${linLatex(given)}\\) gives a third: \\(x = ${ratLatex(rootOf(given))}\\).`
          }
        ]
      }
    ],
    rule: { kind: "final", final: "ans", marks: 4, method: [{ box: "quad", marks: 2 }] },
    markScheme: [`M2 for the quadratic factor \\(${polyLatex(q)}\\)`, `M1 A1 for \\(x = ${list}\\) (both marks for all three solutions)`],
    explanation:
      `${quadraticWorking(given, others)}\n` +
      `So \\(${bracketsL([given, ...others])} = 0\\), and each bracket gives a solution: \\(x = ${list}\\).`
  };
}
