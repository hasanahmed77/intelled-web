// IS3: rationalise a denominator into the form a + b√c (pattern catalogue: indices-and-surds.md).
// Spec: 1B Surds and rationalising denominators (1.2).
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { type Pattern } from "../../../lib/common";

/** (p + q√n) / (r + s√n), with integer answer A + B√n. */
type Params = { n: number; p: number; q: number; r: number; s: number; context: boolean };

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11, 13];
const surdL = (a: number, b: number, n: number) => {
  const bs = b === 0 ? "" : `${Math.abs(b) === 1 ? "" : Math.abs(b)}\\sqrt{${n}}`;
  if (a === 0) return b < 0 ? `-${bs}` : bs || "0";
  return b === 0 ? `${a}` : `${a} ${b < 0 ? "-" : "+"} ${bs}`;
};
/** (p + q√n)(r − s√n) / (r² − s²n) */
function answer(v: Params): [number, number] | null {
  const den = v.r * v.r - v.s * v.s * v.n;
  const A = v.p * v.r - v.q * v.s * v.n;
  const B = v.q * v.r - v.p * v.s;
  if (den === 0 || A % den !== 0 || B % den !== 0) return null;
  return [A / den, B / den];
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const n = rng.pick(SQUARE_FREE);
    if (difficulty === "easy") {
      // k / (√n ± m)
      return { n, p: rng.int(1, 12) * rng.pick([1, 2, 3, 4]), q: 0, r: rng.pick([-3, -2, -1, 1, 2, 3]), s: 1, context: false };
    }
    if (difficulty === "medium") {
      return { n, p: rng.int(-6, 9), q: rng.pick([-2, -1, 1, 2, 3]), r: rng.int(1, 5), s: rng.pick([-1, 1]), context: false };
    }
    // hard: x√n − rx = p, i.e. x = p / (√n − r), set as an equation to solve
    return { n, p: rng.int(2, 40), q: 0, r: -rng.int(1, 4), s: 1, context: true };
  },
  accept(v) {
    const a = answer(v);
    if (!a || a[1] === 0 || a[0] === 0) return false;
    return Math.abs(a[0]) <= 60 && Math.abs(a[1]) <= 30;
  },
  build(v) {
    const [A, B] = answer(v)!;
    const denL = v.s === 1 ? `\\sqrt{${v.n}} ${v.r < 0 ? "-" : "+"} ${Math.abs(v.r)}` : surdL(v.r, v.s, v.n);
    const conj = v.s === 1 ? `\\sqrt{${v.n}} ${v.r < 0 ? "+" : "-"} ${Math.abs(v.r)}` : surdL(v.r, -v.s, v.n);
    const numL = surdL(v.p, v.q, v.n);
    const d2 = v.s === 1 ? v.n - v.r * v.r : v.r * v.r - v.s * v.s * v.n; // as displayed: (denL)(conj)
    const spec: ExactSpec = { type: "exact", value: `${A} + (${B})*sqrt(${v.n})`, form: "a+b√c", rationalised: true, simplestSurd: true };
    const wrongSign: ExactSpec = { type: "exact", value: `${-A} + (${-B})*sqrt(${v.n})` };
    const fraction = `\\frac{${numL}}{${denL}}`;
    const stem = v.context
      ? `Show each step of your working: an answer from a calculator alone earns no marks.\n\nSolve the equation\n\\(x\\sqrt{${v.n}} - ${Math.abs(v.r) === 1 ? "" : Math.abs(v.r)}x = ${v.p}\\)\nGive \\(x\\) as \\(a + b\\sqrt{${v.n}}\\) with whole numbers \\(a\\) and \\(b\\).`
      : `Show each step of your working.\n\nWrite \\(${fraction}\\) as \\(a + b\\sqrt{${v.n}}\\) with whole numbers \\(a\\) and \\(b\\).`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [
            ...(v.context ? [{ id: "frac", label: "\\(x\\) as a fraction:", answer: { type: "exact" as const, value: `${v.p}/(sqrt(${v.n}) - ${-v.r})` } }] : []),
            { id: "ans", label: v.context ? "\\(x =\\)" : "", answer: spec, commonErrors: [{ match: wrongSign, feedback: `Check the sign of the denominator: \\((${denL})(${conj}) = ${d2}\\).` }] }
          ],
          rule: v.context ? { kind: "final", final: "ans", marks: 3, method: [{ box: "frac", marks: 1 }] } : { kind: "all", marks: 2 },
          markScheme: [
            ...(v.context ? [`M1 (1 mark) for factorising to \\(x = ${fraction}\\) (or any equal value)`] : []),
            `M1 A1 (${v.context ? "3 marks in all" : "2 marks"}) for \\(${surdL(A, B, v.n)}\\) in the form asked, after multiplying the top and bottom by \\(${conj}\\)`
          ],
          explanation: `${v.context ? `Take out the factor \\(x\\): \\(x(${denL}) = ${v.p}\\), so \\(x = ${fraction}\\). ` : ""}Multiply the top and bottom by \\(${conj}\\): the denominator becomes \\(${v.s === 1 ? `${v.n} - ${v.r * v.r}` : `${v.r * v.r} - ${v.n}`} = ${d2}\\) and the numerator \\((${numL})(${conj}) = ${surdL(A * d2, B * d2, v.n)}\\). Dividing by \\(${d2}\\) gives \\(${surdL(A, B, v.n)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-indices-and-surds-rationalise",
  subject: "ial-maths",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS3: rationalise or simplify a surd answer",
  ...pattern
});
