// EL2 + EL4: log equations with the laws of logs, and logs in terms of a (pattern catalogue: exponentials-and-logarithms.md).
// Spec: 2H Laws of logarithms.
import { defineTemplate } from "@/features/content/template";
import { exactQ, expr, polyLatex, Q, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: log_b x = a: write log_b(b^m x) and log_b(x^k / b^n) in terms of a.
 * medium: log_b x + log_b(x + k) = n (one root rejected).
 * hard: 2 log_b(x + p) − log_b(x + q) = n, a quadratic with one root rejected (it makes a log undefined).
 */
type Params = { b: number; m: number; k: number; n: number; r: number; s: number };

function valid(v: Params, difficulty: "medium" | "hard"): boolean {
  if (difficulty === "medium") return v.r * (v.r + v.k) === v.b ** v.n;
  const p = v.k, q = v.s, B = v.b ** v.n;
  const sum = B - 2 * p, prod = p * p - B * q;
  const disc = sum * sum - 4 * prod;
  if (disc <= 0 || !Number.isInteger(Math.sqrt(disc))) return false;
  const [x1, x2] = [(sum - Math.sqrt(disc)) / 2, (sum + Math.sqrt(disc)) / 2];
  if (!Number.isInteger(x1)) return false;
  const ok = (x: number) => x + p > 0 && x + q > 0;
  return ok(x2) !== ok(x1) && B <= 125 && p !== q;
}
/** Valid medium and hard parameters are rare, so list them once. */
const LISTS = { medium: [] as Params[], hard: [] as Params[] };
for (const b of [2, 3, 4, 5, 6, 7, 8, 9, 10])
  for (let n = 1; n <= 6 && b ** n <= 1000; n++)
    for (let k = 1; k <= 30; k++) {
      for (let r = 1; r <= 40; r++) if (valid({ b, n, k, r, m: 1, s: 0 }, "medium")) LISTS.medium.push({ b, n, k, r, m: 1, s: 0 });
      if (k <= 12) for (let s = -10; s <= 10; s++) if (valid({ b, n, k, r: 1, m: 1, s }, "hard")) LISTS.hard.push({ b, n, k, r: 1, m: 1, s });
    }

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty !== "easy") return rng.pick(LISTS[difficulty]);
    return { b: rng.pick([2, 3, 4, 5]), m: rng.int(1, 3), k: rng.int(1, 9), n: rng.int(1, 3), r: rng.int(1, 12), s: rng.int(-6, 6) };
  },
  accept(v, difficulty) {
    if (difficulty !== "easy") return valid(v, difficulty);
    return v.m !== v.n;
  },
  build(v, difficulty) {
    const b = v.b;
    if (difficulty === "easy") {
      const B = b ** v.m;
      const kk = v.k % 3 + 2;
      return {
        stem: `Given that \\(\\log_{${b}} x = a\\), write each of these in terms of \\(a\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `\\(\\log_{${b}} (${B}x)\\)`, boxes: [{ id: "e", label: "", answer: expr(`a + ${v.m}`, ["a"]), commonErrors: [{ match: expr(`${B}*a`, ["a"]), feedback: "Log of a product is a sum: \\(\\log(MN) = \\log M + \\log N\\)." }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${v.m} + a\\)`], explanation: `\\(\\log_{${b}} ${B} + \\log_{${b}} x = ${v.m} + a\\).` },
          { id: "b", label: "(b)", stem: `\\(\\log_{${b}} \\left(\\frac{x^{${kk}}}{${b ** v.n}}\\right)\\)`, boxes: [{ id: "e", label: "", answer: expr(`${kk}*a - ${v.n}`, ["a"]) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 A1 (2 marks) for \\(${kk}a - ${v.n}\\)`], explanation: `\\(\\log_{${b}} x^{${kk}} - \\log_{${b}} ${b ** v.n} = ${kk}a - ${v.n}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const B = b ** v.n;
      const other = -v.r - v.k;
      return {
        stem: `Solve \\(\\log_{${b}} x + \\log_{${b}} (x + ${v.k}) = ${v.n}\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "q", label: "The equation without logs (a quadratic in \\(x\\), \\(= 0\\)):", answer: { type: "equation", value: `x^2 + ${v.k}*x - ${B} = 0`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: { type: "set", items: [exactQ(Q(v.r))] }, commonErrors: [{ match: { type: "set", items: [exactQ(Q(v.r)), exactQ(Q(other))] }, feedback: `\\(x = ${other}\\) makes \\(\\log_{${b}} x\\) undefined: reject it.` }] }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "q", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(x(x + ${v.k}) = ${b}^{${v.n}}\\), i.e. \\(x^{2} + ${v.k}x - ${B} = 0\\)`, `M1 A1 (4 in all) for \\(x = ${v.r}\\) only, rejecting \\(${other}\\)`],
          explanation: `\\(\\log_{${b}} [x(x + ${v.k})] = ${v.n}\\), so \\(x(x + ${v.k}) = ${B}\\): \\(x^{2} + ${v.k}x - ${B} = 0\\), \\((x - ${v.r})(x + ${v.r + v.k}) = 0\\). \\(x = ${other}\\) is negative, so its log is undefined: \\(x = ${v.r}\\).`
        }]
      };
    }
    const p = v.k, q = v.s, B = b ** v.n;
    const sum = B - 2 * p, prod = p * p - B * q;
    const disc = Math.sqrt(sum * sum - 4 * prod);
    const [x1, x2] = [(sum - disc) / 2, (sum + disc) / 2];
    const ok = (x: number) => x + p > 0 && x + q > 0;
    const [good, bad] = ok(x1) ? [x1, x2] : [x2, x1];
    const qL = q === 0 ? "x" : `x ${q < 0 ? "-" : "+"} ${Math.abs(q)}`;
    return {
      stem: `Solve \\(2\\log_{${b}} (x + ${p}) - \\log_{${b}} (${qL}) = ${v.n}\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "q", label: "The equation without logs (a quadratic in \\(x\\), \\(= 0\\)):", answer: { type: "equation", value: `x^2 + ${2 * p - B}*x + ${prod} = 0`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "set", items: [exactQ(Q(good))] }, commonErrors: [{ match: { type: "set", items: [exactQ(Q(x1)), exactQ(Q(x2))] }, feedback: `\\(x = ${bad}\\) makes one of the logs undefined: reject it.` }] }
        ],
        rule: { kind: "final", final: "x", marks: 5, method: [{ box: "q", marks: 3 }] },
        markScheme: [`M1 (on the paper) for \\(\\log_{${b}} \\frac{(x + ${p})^{2}}{${qL}} = ${v.n}\\)`, `M1 A1 (3 marks) for \\((x + ${p})^{2} = ${B}(${qL})\\), i.e. \\(${polyLatex([1, 2 * p - B, prod])} = 0\\)`, `M1 A1 (5 in all) for \\(x = ${good}\\) only`],
        explanation: `Power law then quotient law: \\(\\log_{${b}} \\frac{(x + ${p})^{2}}{${qL}} = ${v.n}\\), so \\((x + ${p})^{2} = ${B}(${qL})\\), which gives \\(${polyLatex([1, 2 * p - B, prod])} = 0\\) with roots \\(${x1}\\) and \\(${x2}\\). \\(x = ${bad}\\) makes ${bad + p <= 0 ? `\\(x + ${p}\\)` : `\\(${qL}\\)`} zero or negative, so the answer is \\(x = ${good}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-exp-log-log-equations",
  subject: "ial-maths",
  paper: 2,
  topic: "exponentials-and-logarithms",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EL2 + EL4: laws of logs",
  ...neatly(pattern)
});
