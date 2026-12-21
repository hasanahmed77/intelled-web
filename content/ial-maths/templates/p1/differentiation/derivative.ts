// DF1: differentiate a sum of powers, expanding or dividing first when needed (pattern catalogue: differentiation.md).
// Spec: 1M Differentiation of xⁿ and sums of powers.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, type Pattern } from "../../../lib/common";
import { diff, termsL, termsV, times, timesPower, tidy, type Term } from "../../../lib/calculus";

/**
 * easy: a polynomial with one negative power. medium: fractional powers (roots).
 * hard: (px + q)(x + r) / √x or (a x³ + b x + c) / x², to rewrite as powers first.
 */
type Params = { terms: Term[]; shown: string };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    if (difficulty === "easy") {
      const t: Term[] = [[Q(nz(6)), Q(rng.pick([3, 4]))], [Q(nz(8)), Q(rng.pick([1, 2]))], [Q(nz(9)), Q(-rng.pick([1, 2, 3]))]];
      if (rng.bool(0.5)) t.push([Q(nz(9)), Q(0)]);
      return { terms: t, shown: termsL(t) };
    }
    if (difficulty === "medium") {
      const t: Term[] = [
        [Q(nz(8)), rng.pick([Q(1, 2), Q(3, 2), Q(5, 2)])],
        [Q(nz(9)), rng.pick([Q(-1, 2), Q(-3, 2)])],
        [Q(nz(6)), Q(rng.pick([1, 2]))]
      ];
      return { terms: t, shown: termsL(t) };
    }
    if (rng.bool(0.5)) {
      const [p, q, r] = [rng.int(1, 4), nz(6), nz(5)];
      const t = timesPower(times([[Q(p), Q(1)], [Q(q), Q(0)]], [[Q(1), Q(1)], [Q(r), Q(0)]]), Q(-1, 2));
      const lin = (a: number, b: number) => `${a === 1 ? "" : a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
      return { terms: t, shown: `\\frac{(${lin(p, q)})(${lin(1, r)})}{\\sqrt{x}}` };
    }
    const top: Term[] = [[Q(nz(5)), Q(3)], [Q(nz(7)), Q(1)], [Q(nz(8)), Q(0)]];
    return { terms: timesPower(top, Q(-2)), shown: `\\frac{${termsL(top)}}{${rng.pick([""])}x^{2}}` };
  },
  accept: (v) => tidy(v.terms).length >= 3,
  build(v, difficulty) {
    const d = diff(v.terms);
    const hard = difficulty === "hard";
    return {
      stem: `\\(y = ${v.shown}\\)${hard ? ", \\(x > 0\\)" : difficulty === "medium" ? ", \\(x > 0\\)" : ", \\(x \\ne 0\\)"}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find \\(\\frac{dy}{dx}\\), giving each term in its simplest form.`,
          boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(termsV(d), ["x"], { form: "simplified" }) }],
          rule: { kind: "all", marks: hard ? 4 : 3 },
          markScheme: [
            ...(hard ? [`M1 (on the paper) for writing \\(y = ${termsL(v.terms, { negatives: "power" })}\\)`] : []),
            "M1 (on the paper) for \\(x^{n} \\to x^{n - 1}\\) on at least one term",
            `A1 A1 (${hard ? 4 : 3} marks in all) for \\(\\frac{dy}{dx} = ${termsL(d)}\\), every term right and simplified`
          ],
          explanation: `${hard ? `First write \\(y\\) as a sum of powers of \\(x\\): \\(y = ${termsL(v.terms, { negatives: "power" })}\\). ` : `Write each term as a power of \\(x\\): \\(y = ${termsL(v.terms, { negatives: "power" })}\\). `}Multiply by the power, then take one off the power: \\(\\frac{dy}{dx} = ${termsL(d)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-differentiation-derivative",
  subject: "ial-maths",
  paper: 1,
  topic: "differentiation",
  specRefs: ["1M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DF1: differentiate a sum of powers",
  ...pattern
});
