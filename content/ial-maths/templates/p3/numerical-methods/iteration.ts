// NM1 + NM2: a root in an interval, then iteration (pattern catalogue: numerical-methods.md).
// Spec: 3L Locating roots; iteration.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { dp, sf, type Pattern } from "../../../lib/common";
import { safeSf } from "../../../lib/models";
import { safeDp } from "../../../lib/trig";

/**
 * easy: a cubic, x = ∛(ax + b). medium: with eˣ or ln x. hard: with sin or cos (radians).
 * Each: f at both ends and the conclusion, x₂ and x₃, then the root to 3 d.p.
 */
type Fam = { f: (x: number) => number; g: (x: number) => number; fL: string; gL: string; lo: number; root: number; x: number[]; trig: boolean; whole: boolean };
type Params = { fam: Fam };

/** Keeps a family only if the iteration converges quickly and every rounded value is safe. */
function prepare(f: (x: number) => number, g: (x: number) => number, fL: string, gL: string, trig = false, whole = false): Fam | null {
  for (let lo = 1; lo <= 5; lo++) {
    if (!(f(lo) * f(lo + 1) < 0)) continue;
    const xs = [lo + (Math.abs(f(lo)) < Math.abs(f(lo + 1)) ? 0 : 1)];
    for (let i = 0; i < 80; i++) xs.push(g(xs[i]));
    const root = xs[80];
    if (!Number.isFinite(root) || Math.abs(f(root)) > 1e-9 || root <= lo || root >= lo + 1) return null;
    if (Math.abs(xs[12] - root) > 2e-5 || Math.abs(xs[2] - xs[1]) < 2e-3) return null;
    // the same x₃ whether or not x₂ was rounded to 4 d.p. first
    if (!safeDp([xs[1], xs[2]], 4) || g(Number(xs[1].toFixed(4))).toFixed(4) !== xs[2].toFixed(4) || !safeDp([root], 3)) return null;
    if (!whole && (!safeSf(f(lo), 3) || !safeSf(f(lo + 1), 3))) return null;
    if (Math.abs(f(lo)) < 0.05 || Math.abs(f(lo + 1)) < 0.05) return null;
    return { f, g, fL, gL, lo, root, x: xs.slice(0, 3), trig, whole };
  }
  return null;
}
const keep = (xs: Array<Fam | null>) => xs.filter((x): x is Fam => x !== null);
const co = (n: number) => (n === 1 ? "" : `${n}`);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const EASY = keep(range(1, 9).flatMap((a) => range(1, 30).map((b) => prepare((x) => x ** 3 - a * x - b, (x) => Math.cbrt(a * x + b), `x^{3} - ${co(a)}x - ${b}`, `\\sqrt[3]{${co(a)}x_{n} + ${b}}`, false, true))));
const MEDIUM = keep([
  ...range(1, 9).flatMap((a) => range(1, 12).map((b) => prepare((x) => Math.exp(x) - a * x - b, (x) => Math.log(a * x + b), `e^{x} - ${co(a)}x - ${b}`, `\\ln(${co(a)}x_{n} + ${b})`))),
  ...range(1, 4).flatMap((a) => range(2, 9).map((b) => prepare((x) => x - a * Math.log(x) - b, (x) => a * Math.log(x) + b, `x - ${co(a)}\\ln x - ${b}`, `${co(a)}\\ln x_{n} + ${b}`))),
  ...range(3, 20).flatMap((a) => range(1, 4).map((b) => prepare((x) => x * x - a + b * Math.log(x), (x) => Math.sqrt(a - b * Math.log(x)), `x^{2} + ${co(b)}\\ln x - ${a}`, `\\sqrt{${a} - ${co(b)}\\ln x_{n}}`)))
]);
const HARD = keep([
  ...range(1, 5).flatMap((a) => range(2, 25).map((b) => prepare((x) => x * x - a * Math.sin(x) - b, (x) => Math.sqrt(a * Math.sin(x) + b), `x^{2} - ${co(a)}\\sin x - ${b}`, `\\sqrt{${co(a)}\\sin x_{n} + ${b}}`, true))),
  ...range(1, 5).flatMap((a) => range(2, 25).map((b) => prepare((x) => x * x - a * Math.cos(x) - b, (x) => Math.sqrt(a * Math.cos(x) + b), `x^{2} - ${co(a)}\\cos x - ${b}`, `\\sqrt{${co(a)}\\cos x_{n} + ${b}}`, true))),
  ...range(2, 6).flatMap((a) => range(2, 25).map((b) => prepare((x) => a * x - Math.cos(x) - b, (x) => (Math.cos(x) + b) / a, `${a}x - \\cos x - ${b}`, `\\frac{\\cos x_{n} + ${b}}{${a}}`, true)))
]);
const LISTS = { easy: EASY, medium: MEDIUM, hard: HARD };

const slug = (t: string) => t.toLowerCase().replace(/\\/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const choiceOf = (texts: string[]): ChoiceSpec => ({ type: "choice", options: texts.map((text) => ({ id: slug(text), text })), answer: slug(texts[0]) });

const pattern: Pattern<Params> = {
  pick: (rng, difficulty) => ({ fam: rng.pick(LISTS[difficulty as keyof typeof LISTS]) }),
  build({ fam: q }) {
    const hi = q.lo + 1, [fa, fb] = [q.f(q.lo), q.f(hi)];
    const val = (v: number) => (q.whole ? { type: "number" as const, value: Math.round(v) } : sf(v, 3));
    const shown = (v: number) => `${val(v).value}`;
    const rad = q.trig ? ", where \\(x\\) is in radians" : "";
    return {
      stem: `\\(f(x) = ${q.fL}\\)${rad}. The equation \\(f(x) = 0\\) has a root \\(\\alpha\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: `Work out \\(f(${q.lo})\\) and \\(f(${hi})\\)${q.whole ? "" : " to 3 significant figures"}, and say why they show that \\(\\alpha\\) is between \\(${q.lo}\\) and \\(${hi}\\).`,
          boxes: [
            { id: "l", label: `\\(f(${q.lo}) =\\)`, answer: val(fa) },
            { id: "h", label: `\\(f(${hi}) =\\)`, answer: val(fb) },
            { id: "w", label: "Reason:", answer: choiceOf(["The sign changes and f is continuous between the two values", "The two values are close together", "Both values are close to zero", "The curve is increasing between the two values"]) }
          ],
          rule: { kind: "each", marks: { l: 1, h: 1, w: 1 } as Record<string, number> },
          markScheme: [`M1 A1 (1 mark each) for \\(f(${q.lo}) = ${shown(fa)}\\) and \\(f(${hi}) = ${shown(fb)}\\)`, "A1 (1 mark) for: the sign changes and \\(f\\) is continuous"],
          explanation: `\\(f(${q.lo}) = ${shown(fa)}\\) and \\(f(${hi}) = ${shown(fb)}\\). The sign changes and \\(f\\) is continuous on this interval, so the curve crosses the \\(x\\)-axis between them.${q.trig ? " Keep your calculator in radian mode." : ""}`
        },
        {
          id: "b", label: "(b)", stem: `Use \\(x_{n+1} = ${q.gL}\\) with \\(x_{1} = ${q.x[0]}\\) to find \\(x_{2}\\) and \\(x_{3}\\), each to 4 decimal places.`,
          boxes: [{ id: "p", label: "\\(x_{2} =\\)", answer: dp(q.x[1], 4) }, { id: "q", label: "\\(x_{3} =\\)", answer: dp(q.x[2], 4) }],
          rule: { kind: "each", marks: { p: 2, q: 1 } as Record<string, number> },
          markScheme: [`M1 A1 (2 marks) for \\(x_{2} = ${q.x[1].toFixed(4)}\\)`, `A1 (1 mark) for \\(x_{3} = ${q.x[2].toFixed(4)}\\)`],
          explanation: `Put \\(x_{1} = ${q.x[0]}\\) into the formula to get \\(x_{2} = ${q.x[1].toFixed(4)}\\). Then put the unrounded \\(x_{2}\\) back in to get \\(x_{3} = ${q.x[2].toFixed(4)}\\).`
        },
        {
          id: "c", label: "(c)", stem: "Keep using the formula to find \\(\\alpha\\) to 3 decimal places.",
          boxes: [{ id: "r", label: "\\(\\alpha =\\)", answer: dp(q.root, 3) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(${q.root.toFixed(3)}\\)`],
          explanation: `Use the answer key on your calculator until the values stop changing. They settle at \\(\\alpha = ${q.root.toFixed(3)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-numerical-iteration",
  subject: "ial-maths", paper: 3, topic: "numerical-methods", specRefs: ["3L"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "NM1 + NM2: sign change, then iteration to a root",
  ...pattern
});
