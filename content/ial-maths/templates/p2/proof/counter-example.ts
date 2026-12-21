// PF2: disproof by counter-example (pattern catalogue: proof.md).
// The claim holds below the smallest failing n, so that n is the one answer.
// Spec: 2A Disproof by counter-example.
import { defineTemplate } from "@/features/content/template";
import { polyLatex, type Pattern } from "../../../lib/common";

/**
 * easy/medium: "n² + bn + c is prime for every positive integer n"; easy fails at n ≤ 6, medium at n ≥ 4.
 * hard: "n³ + c is never a square number" (for positive integers n), false at a small n.
 */
type Params = { b: number; c: number };

const prime = (x: number) => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };
const square = (x: number) => x >= 0 && Number.isInteger(Math.sqrt(x));
function firstFail(v: Params, hard: boolean): number | null {
  for (let n = 1; n <= 60; n++) {
    const f = hard ? n ** 3 + v.c : n * n + v.b * n + v.c;
    if (hard ? square(f) : !prime(f)) return n;
  }
  return null;
}
const f = (v: Params, hard: boolean, n: number) => (hard ? n ** 3 + v.c : n * n + v.b * n + v.c);

/** Medium claims (first failure at n ≥ 4) are rare, so list them once. */
const MEDIUM: Params[] = [];
for (let b = -5; b <= 9; b++)
  for (let c = 2; c <= 120; c++) {
    const n = firstFail({ b, c }, false);
    if (n !== null && n >= 4 && f({ b, c }, false, n) >= 2) MEDIUM.push({ b, c });
  }

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { b: 0, c: rng.int(-20, 60) };
    if (difficulty === "medium") return rng.pick(MEDIUM);
    return { b: rng.int(-3, 5), c: rng.int(2, 60) };
  },
  accept(v, difficulty) {
    const n = firstFail(v, difficulty === "hard");
    if (n === null) return false;
    if (difficulty === "hard") return n >= 2 && n <= 12 && v.c !== 0;
    if (f(v, false, n) < 2) return false; // fails by being too small: not a good counter-example
    return difficulty === "easy" ? n >= 2 && n <= 6 : n >= 4;
  },
  build(v, difficulty) {
    const hard = difficulty === "hard";
    const n = firstFail(v, hard)!;
    const val = f(v, hard, n);
    const exprL = hard ? `n^{3} ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}` : polyLatex([1, v.b, v.c], "n");
    const claim = hard ? `\\(${exprL}\\) is never a square number` : `\\(${exprL}\\) is prime`;
    const why = hard ? `\\(${val} = ${Math.sqrt(val)}^{2}\\)` : (() => { for (let i = 2; i * i <= val; i++) if (val % i === 0) return `\\(${val} = ${i} \\times ${val / i}\\)`; return ""; })();
    const below = Array.from({ length: n - 1 }, (_, i) => f(v, hard, i + 1));
    return {
      stem: `A student claims that, for every positive integer \\(n\\), ${claim}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the smallest positive integer \\(n\\) for which the claim is false, and the value of the expression for that \\(n\\).",
          boxes: [
            { id: "n", label: "\\(n =\\)", answer: { type: "number", value: n } },
            { id: "v", label: "Value:", answer: { type: "number", value: val } }
          ],
          rule: { kind: "each", marks: { n: 2, v: 1 } },
          markScheme: [`M1 A1 (2 marks) for \\(n = ${n}\\)`, `A1 (1 mark) for the value \\(${val}\\), ${hard ? "a square number" : "which is not prime"}`],
          explanation: `${below.length ? `For \\(n = ${n === 2 ? "1" : `1\\) to \\(${n - 1}`}\\) the value${n === 2 ? " is" : "s are"} \\(${below.join(", ")}\\): ${hard ? (n === 2 ? "not a square" : "none is a square") : n === 2 ? "prime" : "all prime"}. ` : ""}For \\(n = ${n}\\) the value is ${why}, so ${hard ? "it is a square number" : "it is not prime"}: a counter-example, and the claim is false.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-proof-counter-example",
  subject: "ial-maths",
  paper: 2,
  topic: "proof",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PF2: disproof by counter-example",
  ...pattern
});
