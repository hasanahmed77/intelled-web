// IS1: write expressions in the form kxⁿ (pattern catalogue: indices-and-surds.md).
// Spec: 1A Laws of indices for rational exponents (1.1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { Q, add, div, exactQ, fracLatex, monoL, mul, neg, sub, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/** p = a·x^m and q = b·x^s, shown in root/fraction form. */
type Params = { p: { k: Rat; n: Rat; shown: string }; q: { k: Rat; n: Rat; shown: string }; ask: Array<"pq" | "p/q" | "q/p" | "inv-pq" | "pq2" | "p2/q" | "p3"> };

const prod = (a: { k: Rat; n: Rat }, b: { k: Rat; n: Rat }) => ({ k: mul(a.k, b.k), n: add(a.n, b.n) });
const quot = (a: { k: Rat; n: Rat }, b: { k: Rat; n: Rat }) => ({ k: div(a.k, b.k), n: sub(a.n, b.n) });
const power = (a: { k: Rat; n: Rat }, e: number) => ({ k: Q(a.k[0] ** e, a.k[1] ** e), n: mul(a.n, Q(e)) });
const inv = (a: { k: Rat; n: Rat }) => ({ k: div(Q(1), a.k), n: neg(a.n) });

const ASK: Record<Params["ask"][number], { L: string; f: (p: { k: Rat; n: Rat }, q: { k: Rat; n: Rat }) => { k: Rat; n: Rat }; how: string }> = {
  pq: { L: "pq", f: prod, how: "multiply the coefficients and add the powers" },
  "p/q": { L: "\\frac{p}{q}", f: quot, how: "divide the coefficients and subtract the powers" },
  "q/p": { L: "\\frac{q}{p}", f: (p, q) => quot(q, p), how: "divide the coefficients and subtract the powers" },
  "inv-pq": { L: "(pq)^{-1}", f: (p, q) => inv(prod(p, q)), how: "find \\(pq\\), then take the reciprocal: the coefficient is inverted and the power changes sign" },
  pq2: { L: "pq^{2}", f: (p, q) => prod(p, power(q, 2)), how: "square \\(q\\) first (square the coefficient, double the power), then multiply by \\(p\\)" },
  "p2/q": { L: "\\frac{p^{2}}{q}", f: (p, q) => quot(power(p, 2), q), how: "square \\(p\\) first, then divide by \\(q\\)" },
  p3: { L: "p^{3}", f: (p) => power(p, 3), how: "cube the coefficient and multiply the power by 3" }
};

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      // p = a√x, q = b x^s
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const s = rng.int(2, 4);
      return {
        p: { k: Q(a), n: Q(1, 2), shown: `${a}\\sqrt{x}` },
        q: { k: Q(b), n: Q(s), shown: `${b}x^{${s}}` },
        ask: rng.pick([["pq", "q/p"], ["pq", "p3"], ["p/q", "pq"]] as const).slice() as Params["ask"]
      };
    }
    if (difficulty === "medium") {
      // p = \frac{\sqrt[r]{x}}{a}, q = \frac{b}{x^s}
      const r = rng.pick([3, 4]);
      const a = rng.int(2, 6);
      const b = rng.int(2, 9);
      const s = rng.int(1, 3);
      return {
        p: { k: Q(1, a), n: Q(1, r), shown: `\\frac{\\sqrt[${r}]{x}}{${a}}` },
        q: { k: Q(b), n: Q(-s), shown: `\\frac{${b}}{x${s === 1 ? "" : `^{${s}}`}}` },
        ask: rng.pick([["inv-pq", "pq2"], ["inv-pq", "p2/q"], ["pq2", "p/q"]] as const).slice() as Params["ask"]
      };
    }
    // hard: p = \sqrt[r]{c^r x^t} = c x^{t/r}, q = \frac{b}{x\sqrt{x}} or \frac{b}{\sqrt[3]{x}}
    const r = rng.pick([2, 3]);
    const c = rng.int(2, r === 2 ? 7 : 4);
    const t = rng.pick(r === 2 ? [1, 3, 5] : [1, 2, 4, 5]);
    const b = rng.int(2, 9);
    const qRoot = rng.bool();
    return {
      p: { k: Q(c), n: Q(t, r), shown: r === 2 ? `\\sqrt{${c * c}x${t === 1 ? "" : `^{${t}}`}}` : `\\sqrt[3]{${c ** 3}x${t === 1 ? "" : `^{${t}}`}}` },
      q: qRoot ? { k: Q(b), n: Q(-3, 2), shown: `\\frac{${b}}{x\\sqrt{x}}` } : { k: Q(b), n: Q(-1, 3), shown: `\\frac{${b}}{\\sqrt[3]{x}}` },
      ask: rng.pick([["inv-pq", "p2/q"], ["pq2", "inv-pq"], ["p2/q", "pq"]] as const).slice() as Params["ask"]
    };
  },
  accept(v) {
    // no answer collapses to a constant (n = 0) or to x itself with k = 1
    return v.ask.every((a) => {
      const r = ASK[a].f(v.p, v.q);
      return r.n[0] !== 0 && !(r.k[0] === r.k[1] && r.n[0] === r.n[1]);
    });
  },
  build(v) {
    const parts: QuestionPart[] = v.ask.map((a, i) => {
      const r = ASK[a].f(v.p, v.q);
      const commonErrors =
        a === "inv-pq"
          ? [{ match: exactQ(neg(div(Q(1), r.k))), feedback: "A power of \\(-1\\) means the reciprocal, not a minus sign: \\((pq)^{-1} = \\frac{1}{pq}\\)." }]
          : [];
      return {
        id: i === 0 ? "a" : "b",
        label: i === 0 ? "(a)" : "(b)",
        stem: `Write \\(${ASK[a].L}\\) in the form \\(kx^{n}\\).`,
        boxes: [
          { id: "k", label: "\\(k =\\)", answer: exactQ(r.k), commonErrors },
          { id: "n", label: "\\(n =\\)", answer: exactQ(r.n) }
        ],
        rule: { kind: "each", marks: { k: 1, n: 1 } },
        markScheme: [`B1 for \\(n = ${fracLatex(r.n[0], r.n[1])}\\) (M1 on the paper: one index law used correctly)`, `B1 for \\(k = ${fracLatex(r.k[0], r.k[1])}\\) (A1: both right)`],
        explanation: `Write \\(p = ${monoL(v.p.k, v.p.n)}\\) and \\(q = ${monoL(v.q.k, v.q.n)}\\) as powers of \\(x\\), then ${ASK[a].how}: \\(${ASK[a].L} = ${monoL(r.k, r.n)}\\), so \\(k = ${fracLatex(r.k[0], r.k[1])}\\) and \\(n = ${fracLatex(r.n[0], r.n[1])}\\).`
      };
    });
    return {
      stem: `Given that \\(p = ${v.p.shown}\\) and \\(q = ${v.q.shown}\\), express each of the following in the form \\(kx^{n}\\), where \\(k\\) and \\(n\\) are fully simplified constants.`,
      parts
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-indices-and-surds-powers",
  subject: "ial-maths",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS1: write expressions in the form kx^n",
  ...pattern
});
