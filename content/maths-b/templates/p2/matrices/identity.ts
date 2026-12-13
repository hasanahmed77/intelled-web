// MX2, MX4 on Paper 2: the identity and zero matrices (pattern catalogue: matrices.md; spec 5D).
// Easy: A = (a b; c −a): A² (M1 A1), A² = kI: k (B1), and B with A + B = O, the zero matrix (B1).
// Medium: A² = pA + qI: A² (M1), equations from the entries (M1), p and q (A1 A1, both needed).
// Hard: A = (x b; c −x) with A² = I: the values of x (M1 A², M1 x² + bc = 1, A1 both), then A⁻¹ (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { add, det, matLatex, matSpec, mul, type M } from "../../../lib/matrices";

type Params = { e: number[]; s: number };

const br = (n: number) => (n < 0 ? `(${n})` : String(n));

export default defineTemplate<Params>({
  id: "mb2-matrices-identity",
  subject: "maths-b",
  paper: 2,
  topic: "matrices",
  specRefs: ["5B", "5D", "5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MX2, MX4: products equal to a multiple of the identity matrix; the zero matrix; A² = I",
  pick: (rng, difficulty) => {
    const e = [rng.int(-6, 7), rng.int(-6, 7), rng.int(-6, 7), rng.int(-6, 7)];
    const s = rng.int(2, 7);
    if (difficulty !== "hard") return { e, s };
    const t = rng.int(2, 9);
    // bc = 1 − s²: b a divisor of s² − 1 (either sign), c the matching cofactor
    const n = t * t - 1;
    const divisors = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0 && d <= 16 && n / d <= 16);
    const b = rng.pick(divisors) * rng.pick([1, -1]);
    return { e: [e[0], b, -n / b, e[3]], s: t };
  },
  accept: ({ e, s }, difficulty) => {
    if (e.some((v) => v === 0)) return false;
    if (difficulty === "easy") return e[0] * e[0] + e[1] * e[2] !== 0 && e[0] * e[0] + e[1] * e[2] !== 1;
    if (difficulty === "medium") {
      const tr = e[0] + e[3];
      const d = det([[e[0], e[1]], [e[2], e[3]]]);
      return tr !== 0 && d !== 0 && e[0] !== e[3];
    }
    // hard: x² + bc = 1 with x = ±s, so bc = 1 − s²
    return e[1] * e[2] === 1 - s * s;
  },
  build: ({ e, s }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const A: M = [[e[0], e[1]], [e[2], -e[0]]];
      const A2 = mul(A, A);
      const k = A2[0][0];
      const B = add(A, A, -1, 0);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out \\(\\mathbf{A}^{2}\\)",
          boxes: [{ id: "a2", label: "", answer: matSpec(A2), commonErrors: [{ match: matSpec(A.map((r) => r.map((v) => v * v))), feedback: "\\(\\mathbf{A}^{2} = \\mathbf{A}\\mathbf{A}\\): multiply rows by columns, don't square each entry." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for a correct row-by-column method (two correct entries)", `A1 for \\(${matLatex(A2)}\\)`],
          explanation: `\\(${matLatex(A)}${matLatex(A)} = ${matLatex([[`${br(e[0])} \\times ${br(e[0])} + ${br(e[1])} \\times ${br(e[2])}`, `${br(e[0])} \\times ${br(e[1])} + ${br(e[1])} \\times ${br(-e[0])}`], [`${br(e[2])} \\times ${br(e[0])} + ${br(-e[0])} \\times ${br(e[2])}`, `${br(e[2])} \\times ${br(e[1])} + ${br(-e[0])} \\times ${br(-e[0])}`]])} = ${matLatex(A2)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "\\(\\mathbf{A}^{2} = k\\mathbf{I}\\), where \\(\\mathbf{I}\\) is the \\(2 \\times 2\\) identity matrix. Write down the value of \\(k\\)",
          boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "number", value: k } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${k} (ft their \\(\\mathbf{A}^{2}\\) if it is a multiple of \\(\\mathbf{I}\\))`],
          explanation: `\\(\\mathbf{I} = ${matLatex([[1, 0], [0, 1]])}\\), so \\(${matLatex(A2)} = ${k}${matLatex([[1, 0], [0, 1]])}\\) and \\(k = ${k}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "\\(\\mathbf{A} + \\mathbf{B} = \\mathbf{O}\\), where \\(\\mathbf{O}\\) is the \\(2 \\times 2\\) zero matrix. Find \\(\\mathbf{B}\\)",
          boxes: [{ id: "b", label: "\\(\\mathbf{B} =\\)", answer: matSpec(B) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${matLatex(B)}\\)`],
          explanation: `Every entry of \\(\\mathbf{O}\\) is 0, so \\(\\mathbf{B} = -\\mathbf{A} = ${matLatex(B)}\\)`
        }
      );
      return { stem: `\\(\\mathbf{A} = ${matLatex(A)}\\)`, parts };
    }
    if (difficulty === "medium") {
      const A: M = [[e[0], e[1]], [e[2], e[3]]];
      const A2 = mul(A, A);
      const p = e[0] + e[3];
      const q = -det(A);
      parts.push({
        id: "a",
        label: "",
        stem: "Find the value of \\(p\\) and the value of \\(q\\)",
        boxes: [
          { id: "a2", label: "Working: \\(\\mathbf{A}^{2}\\)", answer: matSpec(A2) },
          { id: "p", label: "\\(p =\\)", answer: { type: "number", value: p } },
          { id: "q", label: "\\(q =\\)", answer: { type: "number", value: q } }
        ],
        rule: { kind: "final", final: ["p", "q"], marks: 4, method: [{ box: "a2", marks: 1 }] },
        markScheme: [`M1 for \\(\\mathbf{A}^{2} = ${matLatex(A2)}\\)`, `M1 for two equations from the entries, e.g. \\(${A2[0][1]} = ${e[1]}p\\) and \\(${A2[0][0]} = ${e[0]}p + q\\)`, `A1 for \\(p = ${p}\\)`, `A1 for \\(q = ${q}\\)`],
        explanation: `\\(\\mathbf{A}^{2} = ${matLatex(A2)}\\) and \\(p\\mathbf{A} + q\\mathbf{I} = ${matLatex([[`${e[0]}p + q`, `${e[1]}p`], [`${e[2]}p`, `${e[3]}p + q`]])}\\)\nTop right: \\(${A2[0][1]} = ${e[1]}p\\), so \\(p = ${p}\\)\nTop left: \\(${A2[0][0]} = ${br(e[0])} \\times ${br(p)} + q\\), so \\(q = ${q}\\)`
      });
      return { stem: `\\(\\mathbf{A} = ${matLatex(A)}\\) and \\(\\mathbf{I}\\) is the \\(2 \\times 2\\) identity matrix.\n\\(\\mathbf{A}^{2} = p\\mathbf{A} + q\\mathbf{I}\\), where \\(p\\) and \\(q\\) are numbers.`, parts };
    }
    const [b, c] = [e[1], e[2]];
    const A = (x: number | string): Array<Array<number | string>> => [[x, b], [c, typeof x === "number" ? -x : `-${x}`]];
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the possible values of \\(x\\)",
        boxes: [
          { id: "eq", label: "Working: the top-left entry of \\(\\mathbf{A}^{2}\\), in terms of \\(x\\)", answer: { type: "expression", value: `x^2 + ${b * c}`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "set", items: [{ type: "number", value: s }, { type: "number", value: -s }] } }
        ],
        rule: { kind: "final", final: "x", marks: 3, method: [{ box: "eq", marks: 1 }] },
        markScheme: [`M1 for \\(\\mathbf{A}^{2}\\) with top-left entry \\(x^{2} ${b * c < 0 ? "-" : "+"} ${Math.abs(b * c)}\\)`, `M1 for \\(x^{2} ${b * c < 0 ? "-" : "+"} ${Math.abs(b * c)} = 1\\)`, `A1 for \\(x = ${s}\\) and \\(x = -${s}\\)`],
        explanation: `\\(\\mathbf{A}^{2} = ${matLatex([[`x^{2} ${b * c < 0 ? "-" : "+"} ${Math.abs(b * c)}`, "0"], ["0", `x^{2} ${b * c < 0 ? "-" : "+"} ${Math.abs(b * c)}`]])}\\)\n\\(\\mathbf{A}^{2} = \\mathbf{I}\\) gives \\(x^{2} ${b * c < 0 ? "-" : "+"} ${Math.abs(b * c)} = 1\\), so \\(x^{2} = ${s * s}\\) and \\(x = \\pm ${s}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Take \\(x = ${s}\\). Write down \\(\\mathbf{A}^{-1}\\)`,
        boxes: [{ id: "inv", label: "\\(\\mathbf{A}^{-1} =\\)", answer: matSpec(A(s) as number[][]) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${matLatex(A(s))}\\)`],
        explanation: `\\(\\mathbf{A}\\mathbf{A} = \\mathbf{I}\\), so \\(\\mathbf{A}\\) is its own inverse: \\(\\mathbf{A}^{-1} = \\mathbf{A} = ${matLatex(A(s))}\\)`
      }
    );
    return { stem: `\\(\\mathbf{A} = ${matLatex(A("x"))}\\), where \\(x\\) is a number, and \\(\\mathbf{I}\\) is the \\(2 \\times 2\\) identity matrix.\n\\(\\mathbf{A}^{2} = \\mathbf{I}\\)`, parts };
  }
});
