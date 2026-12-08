// FP1: the four operations with mixed numbers, no calculator (pattern catalogue:
// fractions-percentages-ratio.md). Pearson: M1 improper fractions, M1 a common denominator
// (or the product / the reciprocal), A1 cao; an improper answer in simplest form is accepted.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { fractionValueSpec, gcd, improperLatex, lcm, mixedLatex, simplestSpec } from "../../../lib/fractions";
import { reduce } from "../../../lib/surds";

type Op = "+" | "-" | "×" | "÷";
type Mixed = { w: number; n: number; d: number };
type Params = { op: Op; a: Mixed; b: Mixed };

const top = (m: Mixed) => m.w * m.d + m.n;
const latex = (m: Mixed) => `${m.w}\\frac{${m.n}}{${m.d}}`;
const OP_LATEX: Record<Op, string> = { "+": "+", "-": "-", "×": "\\times", "÷": "\\div" };

function mixed(rng: Rng, d: number, wMax: number): Mixed {
  let n = rng.int(1, d - 1);
  while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
  return { w: rng.int(1, wMax), n, d };
}

function pick(rng: Rng, difficulty: Difficulty): Params {
  if (difficulty === "easy") {
    const d1 = rng.pick([2, 3, 4, 5]);
    const d2 = d1 * rng.pick([2, 3]);
    const [a, b] = rng.shuffle([mixed(rng, d1, 5), mixed(rng, d2, 5)]);
    return { op: rng.pick(["+", "-"] as const), a, b };
  }
  if (difficulty === "medium") {
    const op = rng.pick(["+", "-", "×"] as const);
    const [d1, d2] = rng.shuffle(rng.pick([[3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [4, 7]]));
    return { op, a: mixed(rng, d1, op === "×" ? 3 : 6), b: mixed(rng, d2, op === "×" ? 3 : 5) };
  }
  const op = rng.pick(["-", "÷"] as const);
  const [d1, d2] = rng.shuffle(rng.pick([[3, 4], [3, 5], [4, 5], [5, 6], [3, 8], [4, 9], [6, 7], [5, 8]]));
  return { op, a: mixed(rng, d1, op === "÷" ? 4 : 7), b: mixed(rng, d2, op === "÷" ? 3 : 4) };
}

function result({ op, a, b }: Params): [number, number] {
  const [p1, q1, p2, q2] = [top(a), a.d, top(b), b.d];
  if (op === "+") return reduce(p1 * q2 + p2 * q1, q1 * q2);
  if (op === "-") return reduce(p1 * q2 - p2 * q1, q1 * q2);
  if (op === "×") return reduce(p1 * p2, q1 * q2);
  return reduce(p1 * q2, q1 * p2);
}

export default defineTemplate<Params>({
  id: "mb1-fractions-percentages-ratio-mixed-numbers",
  subject: "maths-b",
  paper: 1,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP1: add, subtract, multiply or divide mixed numbers without a calculator",
  pick,
  accept: (params, difficulty) => {
    const { op, a, b } = params;
    const [p, q] = result(params);
    const fa = a.n / a.d;
    const fb = b.n / b.d;
    // subtraction: Easy and Medium don't borrow, Hard does
    const borrow = op === "-" && fa < fb;
    const borrowOk = op !== "-" || (difficulty === "hard" ? borrow : !borrow);
    return p > 0 && q > 1 && p / q > 1 && borrowOk && (op !== "-" || a.w > b.w) && q <= 72 && p <= 400;
  },
  build: (params, difficulty) => {
    const { op, a, b } = params;
    const [p, q] = result(params);
    const [p1, q1, p2, q2] = [top(a), a.d, top(b), b.d];
    const marks = difficulty === "easy" ? 2 : 3;
    const common = lcm(q1, q2);
    const addSub = op === "+" || op === "-";

    // known mistakes
    const wrongs: { value: [number, number]; feedback: string }[] = [];
    if (op === "-") {
      const fa = a.n / a.d;
      const fb = b.n / b.d;
      if (fa < fb) {
        const [n, d] = reduce(Math.abs(a.n * b.d - b.n * a.d), a.d * b.d);
        wrongs.push({ value: reduce((a.w - b.w) * d + n, d), feedback: `\\(\\frac{${a.n}}{${a.d}}\\) is smaller than \\(\\frac{${b.n}}{${b.d}}\\), so you can't take the fractions the other way round. Change both to improper fractions first.` });
      }
    }
    if (op === "+") wrongs.push({ value: reduce((a.w + b.w) * (a.d + b.d) + a.n + b.n, a.d + b.d), feedback: "Fractions aren't added by adding the tops and the bottoms: write them over a common denominator first." });
    if (op === "×") wrongs.push({ value: reduce(a.w * b.w * a.d * b.d + a.n * b.n, a.d * b.d), feedback: "Multiplying the whole numbers and the fractions separately misses part of the product. Change to improper fractions, then multiply." });
    if (op === "÷") wrongs.push({ value: reduce(p1 * p2, q1 * q2), feedback: "To divide by a fraction, multiply by its reciprocal (turn the second fraction upside down)." });

    const secondBox =
      op === "÷"
        ? { id: "second", label: "The reciprocal of the second number", answer: fractionValueSpec(q2, p2) }
        : addSub
          ? { id: "second", label: "Lowest common denominator", answer: { type: "number" as const, value: common } }
          : { id: "second", label: "The second number as an improper fraction", answer: fractionValueSpec(p2, q2) };

    const step2 = addSub
      ? `\\(${improperLatex((p1 * common) / q1, common)} ${OP_LATEX[op]} ${improperLatex((p2 * common) / q2, common)} = ${improperLatex(op === "+" ? (p1 * common) / q1 + (p2 * common) / q2 : (p1 * common) / q1 - (p2 * common) / q2, common)}\\)`
      : op === "×"
        ? `\\(${improperLatex(p1, q1)} \\times ${improperLatex(p2, q2)} = ${improperLatex(p1 * p2, q1 * q2)}\\)`
        : `\\(${improperLatex(p1, q1)} \\times ${improperLatex(q2, p2)} = ${improperLatex(p1 * q2, q1 * p2)}\\)`;

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Without using a calculator, work out \\(${latex(a)} ${OP_LATEX[op]} ${latex(b)}\\)\nShow every step of your working. Write your answer as a mixed number, fully simplified.`,
          boxes: [
            { id: "first", label: "The first number as an improper fraction", answer: fractionValueSpec(p1, q1) },
            secondBox,
            {
              id: "answer",
              label: "Answer",
              answer: simplestSpec(p, q),
              commonErrors: wrongs
                .filter((w) => w.value[0] * q !== p * w.value[1])
                .map((w) => ({ match: { type: "exact" as const, value: `${w.value[0]}/${w.value[1]}` }, feedback: w.feedback }))
            }
          ],
          rule: { kind: "final", final: "answer", marks, method: [{ box: "first", marks: 1 }, { box: "second", marks: 1 }] },
          markScheme: [
            `M1 for writing the numbers as improper fractions: \\(${improperLatex(p1, q1)}\\) and \\(${improperLatex(p2, q2)}\\)${marks === 2 ? `, or the fractions over the common denominator ${common}` : ""}`,
            ...(marks === 3
              ? [
                  addSub
                    ? `M1 for both over a common denominator, e.g. \\(${improperLatex((p1 * common) / q1, common)}\\) and \\(${improperLatex((p2 * common) / q2, common)}\\)`
                    : op === "×"
                      ? `M1 for multiplying: \\(${improperLatex(p1 * p2, q1 * q2)}\\)`
                      : `M1 for multiplying by the reciprocal \\(${improperLatex(q2, p2)}\\)`
                ]
              : []),
            `A1 for \\(${mixedLatex(p, q)}\\) cao (or \\(${improperLatex(p, q)}\\))`
          ],
          explanation:
            `Change to improper fractions: \\(${latex(a)} = ${improperLatex(p1, q1)}\\) and \\(${latex(b)} = ${improperLatex(p2, q2)}\\).\n` +
            (addSub ? `Write both over the common denominator ${common}: ` : op === "÷" ? "Dividing is multiplying by the reciprocal: " : "Multiply tops and bottoms: ") +
            `${step2}.\nSimplify and write as a mixed number: \\(${mixedLatex(p, q)}\\).`
        }
      ]
    };
  }
});
