// SQ1, SQ4 on Paper 2 (pattern catalogue: sequences.md).
// Easy: three numerical terms with the rule "multiply by d then add k", d and k unknown (M1 A1 A1),
// then the 5th term (B1).
// Medium: (a) one term minus another from a quadratic nth term (M1 A1); (b) the first two terms
// are algebraic, d and k given: form the equation (M1), x (A1) and the 3rd term (B1).
// Hard: (a) as Medium; (b) three algebraic terms, k given and d unknown: two equations, eliminate
// x, a quadratic in d, the root that fits the condition (M1 M1 M1 A1 A1; all 5 for the right d).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import { solutionLatex } from "../../../lib/equations";

type Params = { a1: number; b1: number; a2: number; a3: number; x0: number; d: number; k: number; p: number; q: number; i: number; j: number; t1: number };

const lin = (a: number, b: number) => polyLatex([a, b]);
const ruleText = (d: string | number, k: number) => `multiply the term before by ${d}, then ${k < 0 ? `subtract ${-k}` : `add ${k}`}`;
const ordinal = (n: number) => `${n}${({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n] ?? "th"}`;

/** Hard: b2, b3 so that the terms fit at x0 with multiplier d; the quadratic A d² + B d + C = 0. */
function hardTerms({ a1, b1, a2, a3, x0, d, k }: Params) {
  const b2 = d * (a1 * x0 + b1) + k - a2 * x0;
  const b3 = d * (a2 * x0 + b2) + k - a3 * x0;
  const P = b2 - k;
  const Q = b3 - k;
  // (P − b1 d)(a2 d − a3) = (Q − b2 d)(a1 d − a2)
  let quad = [b2 * a1 - b1 * a2, P * a2 + b1 * a3 - Q * a1 - b2 * a2, Q * a2 - P * a3];
  const g = quad.reduce((acc, v) => gcd(acc, v), 0) || 1;
  const s = quad[0] < 0 ? -1 : 1;
  quad = quad.map((v) => (s * v) / g);
  return { b2, b3, quad };
}

/** The other root of the quadratic, as p/q. */
function otherRoot(quad: number[], d: number): [number, number] {
  // product of roots C/A: other = C / (A d)
  return [quad[2], quad[0] * d];
}

export default defineTemplate<Params>({
  id: "mb2-sequences-rule",
  subject: "maths-b",
  paper: 2,
  topic: "sequences",
  specRefs: ["3L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SQ1, SQ4: terms from a quadratic nth term; unknowns in a term-to-term rule",
  pick: (rng) => ({
    a1: rng.int(1, 4),
    b1: rng.int(-6, 6),
    a2: rng.int(2, 9),
    a3: rng.int(5, 25),
    x0: rng.int(1, 6),
    d: rng.int(2, 5),
    k: rng.int(-6, 6),
    p: rng.int(2, 5),
    q: rng.int(-9, 9),
    i: rng.int(2, 4),
    j: rng.int(5, 9),
    t1: rng.int(-3, 6)
  }),
  accept: (params, difficulty) => {
    const { a1, b1, a2, a3, x0, d, k, t1, q } = params;
    if (k === 0 || q === 0) return false;
    if (difficulty === "easy") {
      const t2 = d * t1 + k;
      return t2 !== t1 && Math.abs(d * (d * (d * (d * t1 + k) + k) + k) + k) <= 3000;
    }
    if (difficulty === "medium") {
      // d(a1 x + b1) + k = a2 x + b2 with b2 making x0 the solution; the x terms must not cancel
      return d * a1 !== a2 && b1 !== 0;
    }
    if (b1 === 0 || a1 * x0 + b1 === 0) return false;
    const { b2, b3, quad } = hardTerms(params);
    if (quad[0] === 0 || b2 === 0 || b3 === 0 || Math.abs(b2) > 40 || Math.abs(b3) > 80) return false;
    // check d is a root, the other root differs and is not a positive whole number
    if (quad[0] * d * d + quad[1] * d + quad[2] !== 0) return false;
    const [on, od] = otherRoot(quad, d);
    const other = on / od;
    if (Math.abs(other - d) < 1e-9) return false;
    if (other > 0 && Number.isInteger(other)) return false;
    // the other root must give a value of x (no division by zero) so the condition matters
    return a2 * other - a3 !== 0 && Math.abs(quad[1]) <= 200 && Math.abs(quad[2]) <= 300;
  },
  build: (params, difficulty) => {
    const { a1, b1, a2, a3, x0, d, k, p, q, i, j, t1 } = params;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const t2 = d * t1 + k;
      const t3 = d * t2 + k;
      const t4 = d * t3 + k;
      const t5 = d * t4 + k;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(d\\) and the value of \\(k\\).",
          boxes: [
            { id: "d", label: "\\(d =\\)", answer: { type: "number", value: d } },
            { id: "k", label: "\\(k =\\)", answer: { type: "number", value: k } }
          ],
          rule: { kind: "each", marks: { d: 2, k: 1 } },
          markScheme: [`M1 for \\(${t1}d + k = ${t2}\\) and \\(${t2}d + k = ${t3}\\)`, `A1 for \\(d = ${d}\\)`, `A1 for \\(k = ${k}\\)`],
          explanation: `\\(${t1}d + k = ${t2}\\) and \\(${t2}d + k = ${t3}\\)\nSubtract: \\(${t2 - t1}d = ${t3 - t2}\\), so \\(d = ${d}\\) and \\(k = ${k}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the 5th term of the sequence.",
          boxes: [{ id: "t5", label: "", answer: { type: "number", value: t5 }, commonErrors: [{ match: { type: "number", value: t4 }, feedback: `${t4} is the 4th term; apply the rule once more.` }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${t5}`],
          explanation: `4th term: ${t4}; 5th term: \\(${d} \\times ${t4 < 0 ? `(${t4})` : t4}${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${t5}\\)`
        }
      );
      return {
        stem: `The first three terms of a sequence are \\(${t1},\\quad ${t2},\\quad ${t3}\\)\nTo get each new term, the term before it is multiplied by \\(d\\) and then increased by \\(k\\).`,
        parts
      };
    }
    // (a) quadratic nth term p n² + q, the jth term minus the ith term
    const T = (n: number) => p * n * n + q;
    const diff = T(j) - T(i);
    parts.push({
      id: "a",
      label: "(a)",
      stem: `The \\(n\\)th term of a sequence is \\(${p}n^{2}${q < 0 ? ` - ${-q}` : ` + ${q}`}\\)\nFind the ${ordinal(j)} term minus the ${ordinal(i)} term.`,
      boxes: [
        { id: "both", label: `Working: the ${ordinal(i)} term and the ${ordinal(j)} term`, answer: { type: "tuple", items: [T(i), T(j)].map((v) => ({ type: "number" as const, value: v })) } },
        {
          id: "diff",
          label: "",
          answer: { type: "number", value: diff },
          commonErrors: [{ match: { type: "number", value: p * p * (j * j - i * i) }, feedback: `\\(${p}n^{2}\\) means \\(${p} \\times n^{2}\\), not \\((${p}n)^{2}\\).` }]
        }
      ],
      rule: { kind: "final", final: "diff", marks: 2, method: [{ box: "both", marks: 1 }] },
      markScheme: [`M1 for the ${ordinal(i)} term ${T(i)} and the ${ordinal(j)} term ${T(j)}`, `A1 for ${diff}`],
      explanation: `\\(${p} \\times ${i}^{2}${q < 0 ? ` - ${-q}` : ` + ${q}`} = ${T(i)}\\), \\(${p} \\times ${j}^{2}${q < 0 ? ` - ${-q}` : ` + ${q}`} = ${T(j)}\\)\n\\(${T(j)} - ${T(i) < 0 ? `(${T(i)})` : T(i)} = ${diff}\\)`
    });
    if (difficulty === "medium") {
      const b2 = d * (a1 * x0 + b1) + k - a2 * x0;
      const u3 = d * (a2 * x0 + b2) + k;
      parts.push({
        id: "b",
        label: "(b)",
        stem: `A different sequence uses the rule: ${ruleText(d, k)}.\nThe first term is \\(${lin(a1, b1)}\\) and the second term is \\(${lin(a2, b2)}\\).\nFind the value of \\(x\\) and the value of the 3rd term.`,
        boxes: [
          { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: `${d}*(${a1}*x + ${b1}) + ${k} = ${a2}*x + ${b2}`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x0 } },
          { id: "u3", label: "3rd term \\(=\\)", answer: { type: "number", value: u3 } }
        ],
        rule: { kind: "each", marks: { eq: 1, x: 1, u3: 1 } },
        markScheme: [`M1 for \\(${d}(${lin(a1, b1)})${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${lin(a2, b2)}\\)`, `A1 for \\(x = ${x0}\\)`, `B1 for ${u3}`],
        explanation: `\\(${d}(${lin(a1, b1)})${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${lin(a2, b2)}\\)\n\\(${lin(d * a1, d * b1 + k)} = ${lin(a2, b2)}\\), so \\(${d * a1 - a2}x = ${b2 - d * b1 - k}\\) and \\(x = ${x0}\\)\n2nd term: \\(${a2 * x0 + b2}\\); 3rd term: \\(${d} \\times ${a2 * x0 + b2}${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${u3}\\)`
      });
    } else {
      const { b2, b3, quad } = hardTerms(params);
      const [on, od] = otherRoot(quad, d);
      const quadLatex = polyLatex(quad).replace(/x/g, "d");
      parts.push({
        id: "b",
        label: "(b)",
        stem: `A different sequence uses the rule: multiply the term before by \\(d\\), then ${k < 0 ? `subtract ${-k}` : `add ${k}`}.\nThe first three terms are \\(${lin(a1, b1)}\\), \\(${lin(a2, b2)}\\) and \\(${lin(a3, b3)}\\), and \\(d\\) is a positive integer.\nFind the value of \\(d\\). Show all your working.`,
        boxes: [
          { id: "e1", label: "Working: an equation linking the 1st and 2nd terms", answer: { type: "equation", value: `d*(${a1}*x + ${b1}) + ${k} = ${a2}*x + ${b2}`, variables: ["d", "x"] } },
          { id: "e2", label: "Working: an equation linking the 2nd and 3rd terms", answer: { type: "equation", value: `d*(${a2}*x + ${b2}) + ${k} = ${a3}*x + ${b3}`, variables: ["d", "x"] } },
          { id: "quad", label: "Working: a quadratic equation in \\(d\\)", answer: { type: "equation", value: `${quad[0]}*d^2 + ${quad[1]}*d + ${quad[2]} = 0`, variables: ["d"] } },
          { id: "d", label: "\\(d =\\)", answer: { type: "number", value: d } }
        ],
        rule: { kind: "final", final: "d", marks: 5, method: [{ box: "e1", marks: 1 }, { box: "e2", marks: 1 }, { box: "quad", marks: 1 }] },
        markScheme: [
          `M1 for both equations: \\(d(${lin(a1, b1)})${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${lin(a2, b2)}\\) and \\(d(${lin(a2, b2)})${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${lin(a3, b3)}\\)`,
          "M1 for making \\(x\\) the subject of one equation",
          `M1 for eliminating \\(x\\) to get \\(${quadLatex} = 0\\) (oe)`,
          `A1 for \\(d = ${d}\\) and \\(d = ${solutionLatex(on, od)}\\)`,
          `A1 for \\(d = ${d}\\) only (all 5 marks for the correct value with working)`
        ],
        explanation: [
          `\\(d(${lin(a1, b1)})${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${lin(a2, b2)}\\), so \\(x = \\frac{${b2 - k} - ${b1 < 0 ? `(${b1})` : b1}d}{${a1}d - ${a2}}\\)`.replace("1d", "d"),
          `\\(d(${lin(a2, b2)})${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${lin(a3, b3)}\\), so \\(x = \\frac{${b3 - k} - ${b2 < 0 ? `(${b2})` : b2}d}{${a2}d - ${a3}}\\)`,
          `Set these equal and multiply out: \\(${quadLatex} = 0\\)`,
          `\\(d = ${d}\\) or \\(d = ${solutionLatex(on, od)}\\); \\(d\\) is a positive integer, so \\(d = ${d}\\) (and then \\(x = ${x0}\\)).`
        ].join("\n")
      });
    }
    return { stem: "", parts };
  }
});
