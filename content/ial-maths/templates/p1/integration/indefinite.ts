// IG1: the indefinite integral of a sum of powers, expanding or dividing first when needed (pattern catalogue: integration.md).
// Spec: 1O Indefinite integration of xⁿ.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, type Pattern } from "../../../lib/common";
import { integrate, termsL, termsV, times, timesPower, tidy, type Term } from "../../../lib/calculus";

/** easy: polynomial with one negative power. medium: roots. hard: (x + a)²/√x or (p − q/x)², expanded first. */
type Params = { terms: Term[]; shown: string };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    if (difficulty === "easy") {
      const t: Term[] = [[Q(rng.pick([2, 3, 4, 6, 8, 9, 12]) * rng.pick([-1, 1])), Q(rng.pick([2, 3]))], [Q(nz(9)), Q(rng.pick([0, 1]))], [Q(nz(4) * 2), Q(-rng.pick([2, 3]))]];
      return { terms: t, shown: termsL(t) };
    }
    if (difficulty === "medium") {
      const t: Term[] = [[Q(nz(4) * 3), rng.pick([Q(1, 2), Q(3, 2)])], [Q(nz(6)), rng.pick([Q(-1, 2), Q(-3, 2)])], [Q(nz(9)), Q(rng.pick([0, 1]))]];
      return { terms: t, shown: termsL(t) };
    }
    if (rng.bool(0.5)) {
      const a = nz(9);
      const sq = times([[Q(1), Q(1)], [Q(a), Q(0)]], [[Q(1), Q(1)], [Q(a), Q(0)]]);
      return { terms: timesPower(sq, Q(-1, 2)), shown: `\\frac{(x ${a < 0 ? "-" : "+"} ${Math.abs(a)})^{2}}{\\sqrt{x}}` };
    }
    const [p, q] = [rng.int(1, 7), nz(9)];
    const f: Term[] = [[Q(p), Q(1)], [Q(-q), Q(-1)]];
    return { terms: times(f, f), shown: `\\left(${termsL(f)}\\right)^{2}` };
  },
  accept: (v) => tidy(v.terms).length >= 3 && !v.terms.some(([, n]) => n[0] === -n[1]) || false,
  build(v, difficulty) {
    const I = integrate(v.terms);
    const hard = difficulty === "hard";
    return {
      stem: `Find \\(\\int ${v.shown.startsWith("\\frac") || v.shown.startsWith("\\left") ? v.shown : `\\left(${v.shown}\\right)`} \\, dx\\)${difficulty === "easy" ? "" : ", \\(x > 0\\)"}, giving each term in its simplest form.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [{ id: "i", label: "Integral:", answer: expr(termsV(I), ["x"], { form: "simplified", plusConstant: true }) }],
          rule: { kind: "all", marks: hard ? 5 : 4 },
          markScheme: [
            ...(hard ? [`M1 (on the paper) for writing the integrand as \\(${termsL(v.terms, { negatives: "power" })}\\)`] : []),
            "M1 (on the paper) for \\(x^{n} \\to x^{n + 1}\\) on at least one term",
            `A1 A1 A1 (${hard ? 5 : 4} marks in all) for \\(${termsL(I)} + c\\), every term simplified, with the constant`
          ],
          explanation: `${hard ? `Expand first: the integrand is \\(${termsL(v.terms, { negatives: "power" })}\\). ` : `As powers of \\(x\\): \\(${termsL(v.terms, { negatives: "power" })}\\). `}Add one to each power and divide by the new power: \\(${termsL(I)} + c\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-integration-indefinite",
  subject: "ial-maths",
  paper: 1,
  topic: "integration",
  specRefs: ["1O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IG1: indefinite integral of powers",
  ...pattern
});
