// NPF8: order of operations (pattern catalogue: number-and-factors.md). Spec-based (1A):
// Pearson doesn't set it alone, so the marks are ours: B1 easy; medium and hard M1 for the
// bracket or power worked out, A1 for the answer.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { numberSpec } from "../../../lib/number";

/** One calculation: how it is written, its value, the bracket/power step and the usual wrong value. */
type Calc = {
  latex: string;
  value: number;
  /** Medium/hard: the inner step (latex and value) that earns the method mark. */
  step?: { latex: string; value: number };
  /** The usual mistake and what it is. */
  slip: { value: number; feedback: string };
  working: string;
};

type Params = { calc: Calc };

const neg = (n: number) => (n < 0 ? `(${n})` : `${n}`);

function easy(rng: Rng): Calc {
  const shape = rng.int(0, 2);
  if (shape === 0) {
    const [a, b, c] = [rng.int(2, 20), rng.int(2, 9), rng.int(2, 9)];
    return {
      latex: `${a} + ${b} \\times ${c}`,
      value: a + b * c,
      slip: { value: (a + b) * c, feedback: "Multiply before you add: work out the multiplication first." },
      working: `Multiplication comes before addition: \\(${b} \\times ${c} = ${b * c}\\), then \\(${a} + ${b * c} = ${a + b * c}\\).`
    };
  }
  if (shape === 1) {
    const [a, b, c, d] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(1, 15)];
    return {
      latex: `${a} \\times (${b} + ${c}) - ${d}`,
      value: a * (b + c) - d,
      slip: { value: a * b + c - d, feedback: "Work out the bracket first, then multiply the whole bracket." },
      working: `Brackets first: \\(${b} + ${c} = ${b + c}\\). Then \\(${a} \\times ${b + c} = ${a * (b + c)}\\), and \\(${a * (b + c)} - ${d} = ${a * (b + c) - d}\\).`
    };
  }
  const c = rng.int(2, 9);
  const q = rng.int(2, 9);
  const a = rng.int(c * q + 1, c * q + 30);
  const b = c * q;
  return {
    latex: `${a} - ${b} \\div ${c}`,
    value: a - q,
    slip: { value: (a - b) / c, feedback: "Divide before you subtract: work out the division first." },
    working: `Division comes before subtraction: \\(${b} \\div ${c} = ${q}\\), then \\(${a} - ${q} = ${a - q}\\).`
  };
}

function medium(rng: Rng): Calc {
  if (rng.bool()) {
    // a − b × (c − d)², with c − d negative
    const [a, b, c] = [rng.int(20, 60), rng.int(2, 5), rng.int(1, 6)];
    const d = c + rng.int(2, 4);
    const sq = (c - d) ** 2;
    return {
      latex: `${a} - ${b} \\times (${c} - ${d})^{2}`,
      value: a - b * sq,
      step: { latex: `(${c} - ${d})^{2}`, value: sq },
      slip: { value: a + b * sq, feedback: `A negative number squared is positive: \\((${c - d})^{2} = ${sq}\\), not \\(-${sq}\\).` },
      working: `Brackets first: \\(${c} - ${d} = ${c - d}\\). Then the power: \\((${c - d})^{2} = ${sq}\\). Then multiply: \\(${b} \\times ${sq} = ${b * sq}\\). Finally \\(${a} - ${b * sq} = ${a - b * sq}\\).`
    };
  }
  // (−a)² − b × c
  const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
  return {
    latex: `(-${a})^{2} - ${b} \\times ${c}`,
    value: a * a - b * c,
    step: { latex: `(-${a})^{2}`, value: a * a },
    slip: { value: -(a * a) - b * c, feedback: `\\((-${a})^{2} = (-${a}) \\times (-${a}) = ${a * a}\\): a negative times a negative is positive.` },
    working: `Powers first: \\((-${a})^{2} = ${a * a}\\). Then multiply: \\(${b} \\times ${c} = ${b * c}\\). Then \\(${a * a} - ${b * c} = ${a * a - b * c}\\).`
  };
}

function hard(rng: Rng): Calc {
  // (a × (b − c) + d) ÷ e, whole at every step
  const [a, b] = [rng.int(2, 9), rng.int(2, 12)];
  // a negative somewhere: the bracket comes out negative, or c is negative
  const c = rng.bool() ? b + rng.int(2, 8) : -rng.int(2, 9);
  const inner = a * (b - c);
  const e = rng.pick([2, 3, 4, 5, 6]);
  // d makes the bracket a multiple of e
  const base = rng.int(-6, 10) * e;
  const d = base - inner;
  const top = inner + d;
  const ignoringInner = a * b - c + d;
  return {
    latex: `(${a} \\times (${b} - ${neg(c)}) ${d < 0 ? "-" : "+"} ${Math.abs(d)}) \\div ${e}`,
    value: top / e,
    step: { latex: `${a} \\times (${b} - ${neg(c)}) ${d < 0 ? "-" : "+"} ${Math.abs(d)}`, value: top },
    slip: {
      value: ignoringInner % e === 0 ? ignoringInner / e : NaN,
      feedback: `Work out the inner bracket \\((${b} - ${neg(c)}) = ${b - c}\\) first, then multiply it by ${a}.`
    },
    working: `Innermost bracket first: \\(${b} - ${neg(c)} = ${b - c}\\). Then \\(${a} \\times ${neg(b - c)} = ${inner}\\), and \\(${inner} ${d < 0 ? "-" : "+"} ${Math.abs(d)} = ${top}\\). Finally \\(${neg(top)} \\div ${e} = ${top / e}\\).`
  };
}

const MAKERS: Record<Difficulty, (rng: Rng) => Calc> = { easy, medium, hard };

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-order-of-operations",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF8: work out a calculation with brackets, powers, negatives and the four operations",
  pick: (rng, difficulty) => ({ calc: MAKERS[difficulty](rng) }),
  accept: ({ calc }) =>
    Number.isInteger(calc.value) &&
    calc.value !== calc.slip.value &&
    calc.value !== 0 &&
    !/[+-] 0\)/.test(calc.latex) &&
    (calc.step === undefined || (calc.step.value !== calc.value && calc.step.value !== 0)) &&
    // no huge constants in a non-calculator question
    (calc.latex.match(/\d+/g) ?? []).every((n) => Number(n) <= 60) &&
    Math.abs(calc.value) <= 200,
  build: ({ calc }) => {
    const commonErrors = Number.isInteger(calc.slip.value) ? [{ match: numberSpec(calc.slip.value), feedback: calc.slip.feedback }] : [];
    const answerBox = { id: "answer", label: "Answer:", answer: numberSpec(calc.value, "plain"), commonErrors };
    const stem = `Work out \\(${calc.latex}\\)`;
    if (!calc.step) {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem,
            boxes: [answerBox],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${calc.value} cao`],
            explanation: calc.working
          }
        ]
      };
    }
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [{ id: "step", label: `Working: \\(${calc.step.latex} =\\)`, answer: numberSpec(calc.step.value) }, answerBox],
          rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "step", marks: 1 }] },
          markScheme: [`M1 for \\(${calc.step.latex} = ${calc.step.value}\\)`, `A1 for ${calc.value} cao`],
          explanation: calc.working
        }
      ]
    };
  }
});
