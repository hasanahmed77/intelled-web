// I1: solve a linear inequality (pattern catalogue: inequalities.md).
// M1 A1 (both marks for the correct inequality: the method mark is for collecting terms, which a
// correct answer implies). Easy: x terms collect to a positive coefficient. Medium: a bracket
// with a minus sign in front, so the x coefficient is negative and the sign reverses.
// Hard: a fraction on one side, so both sides are multiplied first.
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import { reduced, signed } from "../../../lib/equations";
import { OPS, flip, oneSided, oneSidedLatex, opLatex, type Op } from "../../../lib/inequalities";

type Params = { a: number; b: number; c: number; d: number; e: number; k: number; op: number };

const bracket = (k: number, b: number) => `${k === 1 ? "" : k}(x${signed(b)})`;

export default defineTemplate<Params>({
  id: "mb1-inequalities-linear",
  subject: "maths-b",
  paper: 1,
  topic: "inequalities",
  specRefs: ["3J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "I1: solve a linear inequality",
  pick: (rng) => ({
    a: rng.int(2, 7),
    b: rng.int(-9, 9),
    c: rng.int(-12, 30),
    d: rng.int(0, 5),
    e: rng.int(-9, 9),
    k: rng.int(2, 5),
    op: rng.int(0, 3)
  }),
  accept: ({ a, b, c, d, e, k }, difficulty) => {
    if (b === 0) return false;
    if (difficulty === "easy") return c % a === 0 && c !== 0;
    if (difficulty === "medium") {
      // c − a(x + b) op d x + e  →  −(a + d) x op e − c + a b
      if (d === 0 || e === 0) return false;
      const [, den] = reduced(c - a * b - e, a + d);
      return den <= 6 && c - a * b - e !== 0;
    }
    // (a x + b)/k op d x + e  →  (a − k d) x op k e − b
    if (gcd(gcd(a, b), k) !== 1 || d === 0 || a - k * d === 0) return false;
    const [, den] = reduced(k * e - b, a - k * d);
    return den <= 9 && k * e - b !== 0;
  },
  build: ({ a, b, c, d, e, k, op: opIndex }, difficulty) => {
    const op: Op = OPS[opIndex];
    let stem: string;
    let p: number; // the collected form: q x op' p
    let q: number;
    let steps: string[];
    const wrong: Array<{ p: number; q: number; op: Op; why: string }> = [];
    if (difficulty === "easy") {
      // (a + d) x + b op d x + c'   with c' = c + b so the answer is c / a
      const rhs = c + b;
      stem = `${polyLatex([a + d, b])} ${opLatex(op)} ${d === 0 ? rhs : polyLatex([d, rhs])}`;
      p = c;
      q = a;
      steps = [`Collect the \\(x\\) terms on the left and the numbers on the right: \\(${a}x ${opLatex(op)} ${rhs}${signed(-b)} = ${c}\\)`];
      wrong.push({ p: rhs + b, q: a, op, why: `Moving \\(${b > 0 ? "+" : "-"}${Math.abs(b)}\\) to the other side changes its sign: \\(${rhs}${signed(-b)}\\).` });
    } else if (difficulty === "medium") {
      stem = `${c} - ${bracket(a, b)} ${opLatex(op)} ${polyLatex([d, e])}`;
      p = e - c + a * b;
      q = -(a + d);
      steps = [
        `Expand: \\(${c} - ${a}x${signed(-a * b)} ${opLatex(op)} ${polyLatex([d, e])}\\) (the minus sign multiplies both terms in the bracket)`,
        `Collect: \\(${-(a + d)}x ${opLatex(op)} ${e}${signed(-(c - a * b))} = ${p}\\)`
      ];
    } else {
      stem = `\\frac{${polyLatex([a, b])}}{${k}} ${opLatex(op)} ${polyLatex([d, e])}`;
      p = k * e - b;
      q = a - k * d;
      steps = [
        `Multiply both sides by ${k}: \\(${polyLatex([a, b])} ${opLatex(op)} ${polyLatex([k * d, k * e])}\\)`,
        `Collect: \\(${q === 1 ? "" : q === -1 ? "-" : q}x ${opLatex(op)} ${k * e}${signed(-b)} = ${p}\\)`
      ];
      wrong.push({ p: e - b, q, op: q < 0 ? flip(op) : op, why: `Multiply every term by ${k}, including \\(${polyLatex([d, e])}\\) on the right.` });
    }
    // dividing by a negative number reverses the sign
    const finalOp = q < 0 ? flip(op) : op;
    const [n, m] = reduced(p, q);
    if (q < 0) {
      steps.push(`Divide by \\(${q}\\); dividing by a negative number reverses the inequality sign.`);
      wrong.push({ p, q, op, why: `You divided by \\(${q}\\), a negative number, so the inequality sign must be reversed.` });
    } else {
      steps.push(`Divide by \\(${q}\\).`);
    }
    const answer = oneSided("x", finalOp, n, m);
    const answerLatex = oneSidedLatex("x", finalOp, n, m);
    const commonErrors = wrong
      .map((w) => ({ spec: oneSided("x", w.op, ...reduced(w.p, w.q)), why: w.why }))
      .filter((w) => w.spec.value !== answer.value)
      .map((w) => ({ match: w.spec, feedback: w.why }));
    return {
      stem: `Solve \\(${stem}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [{ id: "ans", label: "", answer, commonErrors: commonErrors.length ? commonErrors : undefined }],
          rule: { kind: "all", marks: 2 },
          markScheme: [
            `M1 for collecting the \\(x\\) terms and the numbers (any inequality sign or = in the working)`,
            `A1 for \\(${answerLatex}\\) (oe; both marks for the correct inequality; = or the wrong sign in the answer is A0)`
          ],
          explanation: `${steps.join("\n")}\n\\(${answerLatex}\\)`
        }
      ]
    };
  }
});
