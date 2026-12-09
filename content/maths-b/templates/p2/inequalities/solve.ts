// I1, I5, I6 on Paper 2 (pattern catalogue: inequalities.md): (a) a linear inequality (M1 A1),
// (b) a quadratic inequality whose solution is between two critical values (M1 A1 A1, critical
// values in a working box), (c) the integers that satisfy both (B2, all and no others).
// Easy: k(x + m) op n, whole-number boundary. Medium: k(m − x) op n, the sign reverses.
// Hard: (a x + b)/k op x + e and a quadratic that needs rearranging.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, signed, solutionLatex } from "../../../lib/equations";
import { OPS, flip, integersBetween, oneSided, oneSidedLatex, opLatex, type Op } from "../../../lib/inequalities";

type Params = { r1: number; r2: number; qStrict: boolean; k: number; m: number; n: number; a: number; op: number };

const bracket = (k: number, inner: string) => `${k}(${inner})`;

/** Does x satisfy "x op t"? */
const holds = (x: number, op: Op, t: number) => (op === "<" ? x < t : op === "<=" ? x <= t : op === ">" ? x > t : x >= t);

/** The linear inequality in (a): the stem, the collected form q x op p, and steps. */
function linear({ k, m, n, a, op: opIndex }: Params, difficulty: string) {
  const op: Op = OPS[opIndex];
  if (difficulty === "easy") {
    // k(x + m) op n  →  k x op n − k m
    return { stem: `${bracket(k, `x${signed(m)}`)} ${opLatex(op)} ${n}`, q: k, p: n - k * m, op, steps: [`Expand: \\(${polyLatex([k, k * m])} ${opLatex(op)} ${n}\\)`, `\\(${k}x ${opLatex(op)} ${n - k * m}\\)`] };
  }
  if (difficulty === "medium") {
    // k(m − x) op n  →  −k x op n − k m
    return { stem: `${bracket(k, `${m} - x`)} ${opLatex(op)} ${n}`, q: -k, p: n - k * m, op, steps: [`Expand: \\(${k * m} - ${k}x ${opLatex(op)} ${n}\\)`, `\\(-${k}x ${opLatex(op)} ${n - k * m}\\)`] };
  }
  // (a x + m)/k op x + n  →  (a − k) x op k n − m
  return {
    stem: `\\frac{${polyLatex([a, m])}}{${k}} ${opLatex(op)} ${polyLatex([1, n])}`,
    q: a - k,
    p: k * n - m,
    op,
    steps: [`Multiply both sides by ${k}: \\(${polyLatex([a, m])} ${opLatex(op)} ${polyLatex([k, k * n])}\\)`, `Collect: \\(${a - k === 1 ? "" : a - k === -1 ? "-" : a - k}x ${opLatex(op)} ${k * n - m}\\)`]
  };
}

export default defineTemplate<Params>({
  id: "mb2-inequalities-solve",
  subject: "maths-b",
  paper: 2,
  topic: "inequalities",
  specRefs: ["3J", "3K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "I1, I5, I6: solve a linear and a quadratic inequality, then the integers satisfying both",
  pick: (rng) => ({
    r1: rng.int(-6, 2),
    r2: rng.int(1, 8),
    qStrict: rng.bool(),
    k: rng.int(2, 5),
    m: rng.int(-6, 6),
    n: rng.int(-20, 20),
    a: rng.int(1, 7),
    op: rng.int(0, 3)
  }),
  accept: (params, difficulty) => {
    const { r1, r2, k, m, a, n } = params;
    if (r2 - r1 < 4 || r1 + r2 === 0 || m === 0) return false;
    if (difficulty === "hard" && (a === k || (a % k === 0 && m % k === 0) || n === 0)) return false;
    const { q, p, op } = linear(params, difficulty);
    const [pn, pd] = reduced(p, q);
    if (difficulty === "easy" && pd !== 1) return false;
    if (pd > 6) return false;
    const t = pn / pd;
    const finalOp = q < 0 ? flip(op) : op;
    // the boundary cuts the quadratic's interval, leaving 2 to 5 integers
    if (!(t > r1 + 0.5 && t < r2 - 0.5)) return false;
    const ints = integersBetween(r1, !params.qStrict, r2, !params.qStrict).filter((x) => holds(x, finalOp, t));
    return ints.length >= 2 && ints.length <= 5;
  },
  build: (params, difficulty) => {
    const { r1, r2, qStrict } = params;
    const lin = linear(params, difficulty);
    const finalOp = lin.q < 0 ? flip(lin.op) : lin.op;
    const [pn, pd] = reduced(lin.p, lin.q);
    const t = pn / pd;
    const linAnswer = oneSided("x", finalOp, pn, pd);
    const linLatex = oneSidedLatex("x", finalOp, pn, pd);
    const linErrors = lin.q < 0 ? [{ match: oneSided("x", lin.op, pn, pd), feedback: `You divided by \\(${lin.q}\\), a negative number, so the inequality sign must be reversed.` }] : undefined;

    // quadratic (x − r1)(x − r2) qop 0, shown expanded (hard: rearranged as x² qop B x + C)
    const qop: Op = qStrict ? "<" : "<=";
    const B = -(r1 + r2);
    const C = r1 * r2;
    const quadShown = difficulty === "hard" ? `x^{2} ${opLatex(qop)} ${polyLatex([-B, -C])}` : `${polyLatex([1, B, C])} ${opLatex(qop)} 0`;
    const quadValue = `${r1} ${qop} x ${qop} ${r2}`;
    const quadLatex = `${r1} ${opLatex(qop)} x ${opLatex(qop)} ${r2}`;
    const outside = qStrict ? `x < ${r1} or x > ${r2}` : `x <= ${r1} or x >= ${r2}`;
    const ints = integersBetween(r1, !qStrict, r2, !qStrict).filter((x) => holds(x, finalOp, t));
    const fac = (r: number) => (r === 0 ? "x" : `(x${signed(-r)})`);

    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Solve \\(${lin.stem}\\)`,
        boxes: [{ id: "lin", label: "", answer: linAnswer, commonErrors: linErrors }],
        rule: { kind: "all", marks: 2 },
        markScheme: ["M1 for collecting the \\(x\\) terms and the numbers (any sign or = in the working)", `A1 for \\(${linLatex}\\) (oe; both marks for the correct inequality)`],
        explanation: `${lin.steps.join("\n")}\nDivide by \\(${lin.q}\\)${lin.q < 0 ? " (a negative number, so the sign reverses)" : ""}: \\(${linLatex}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Solve \\(${quadShown}\\)`,
        boxes: [
          { id: "cv", label: "Working: the critical values", answer: { type: "set", items: [r1, r2].map((v) => ({ type: "number" as const, value: v })) } },
          {
            id: "quad",
            label: "",
            answer: { type: "inequality", variable: "x", value: quadValue },
            commonErrors: [{ match: { type: "inequality", variable: "x", value: outside }, feedback: "A positive quadratic is below the x-axis between its critical values, so the answer is between them." }]
          }
        ],
        rule: { kind: "final", final: "quad", marks: 3, method: [{ box: "cv", marks: 2 }] },
        markScheme: [
          `M1 for ${difficulty === "hard" ? `rearranging to \\(${polyLatex([1, B, C])} ${opLatex(qop)} 0\\) and ` : ""}factorising: \\(${fac(r1)}${fac(r2)}\\)`,
          `A1 for the critical values ${r1} and ${r2}`,
          `A1 for \\(${quadLatex}\\)`,
          "(all 3 marks for the correct final answer)"
        ],
        explanation: `${difficulty === "hard" ? `Rearrange: \\(${polyLatex([1, B, C])} ${opLatex(qop)} 0\\)\n` : ""}Factorise: \\(${fac(r1)}${fac(r2)} ${opLatex(qop)} 0\\), critical values ${r1} and ${r2}.\nThe U-shaped graph is below the x-axis between them: \\(${quadLatex}\\)`
      },
      {
        id: "c",
        label: "(c)",
        stem: "Write down all the integers that satisfy both inequalities.",
        boxes: [{ id: "ints", label: "", answer: { type: "set", items: ints.map((v) => ({ type: "number" as const, value: v })) } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`B2 for ${ints.join(", ")} (all, and no others)`, "(B1 on the paper for one missing or one extra; here both marks or none)"],
        explanation: `From (b): ${integersBetween(r1, !qStrict, r2, !qStrict).join(", ")}. Keep those with \\(${linLatex}\\): ${ints.join(", ")}`
      }
    ];
    return { stem: "", parts };
  }
});
