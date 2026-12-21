// AS2: arithmetic models in context (pattern catalogue: sequences-and-arithmetic-series.md).
// Spec: 2D Arithmetic series; modelling.
import { defineTemplate } from "@/features/content/template";
import { type Pattern } from "../../../lib/common";

/**
 * easy: a and d given: a later period's amount and the total.
 * medium: the amount in period p and the total over N periods given: find a and d.
 * hard: the first period at the end of which the running total passes T.
 */
type Params = { a: number; d: number; p: number; N: number; T: number; ctx: number };

type Ctx = { unit: string; noun: string; scale: number; intro: (a: number, d: number) => string; medium: (up: number, p: number, tot: number, N: number) => string };
const CTX: Ctx[] = [
  {
    unit: "month",
    noun: "dollars",
    scale: 1,
    intro: (a, d) => `Amina saves money each month. She saves \\(${a}\\) dollars in month 1, and each month after that she saves \\(${d}\\) dollars more than the month before.`,
    medium: (up, p, tot, N) => `Amina saves a fixed amount more each month than the month before. She saves \\(${up}\\) dollars in month ${p}, and \\(${tot}\\) dollars altogether over the first ${N} months.`
  },
  {
    unit: "week",
    noun: "km",
    scale: 5,
    intro: (a, d) => `A runner trains each week. She runs \\(${a}\\) km in week 1, and each week after that \\(${d}\\) km more than the week before.`,
    medium: (up, p, tot, N) => `A runner increases her weekly distance by a fixed amount each week. She runs \\(${up}\\) km in week ${p}, and \\(${tot}\\) km altogether over the first ${N} weeks.`
  },
  {
    unit: "day",
    noun: "loaves",
    scale: 1,
    intro: (a, d) => `A bakery sells loaves each day. It sells \\(${a}\\) loaves on day 1, and each day after that \\(${d}\\) more than the day before.`,
    medium: (up, p, tot, N) => `A bakery sells a fixed number more loaves each day than the day before. It sells \\(${up}\\) loaves on day ${p}, and \\(${tot}\\) loaves altogether over the first ${N} days.`
  }
];
const S = (a: number, d: number, n: number) => (n * (2 * a + (n - 1) * d)) / 2;
const cap = (s: string) => `${s[0].toUpperCase()}${s.slice(1)}`;

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const ctx = rng.int(0, 2);
    const [a, d] = [rng.int(2, 40) * 5, rng.int(1, 8) * 5];
    if (difficulty === "hard") return { a, d, p: 0, N: 0, T: rng.int(20, 120) * 100, ctx };
    return { a, d, p: rng.int(3, 9), N: rng.int(10, 24), T: 0, ctx };
  },
  accept(v, difficulty) {
    if (difficulty !== "hard") return v.p !== v.N;
    for (let n = 1; n < 200; n++) {
      const s = S(v.a, v.d, n);
      if (s === v.T) return false;
      if (s > v.T) return n >= 6;
    }
    return false;
  },
  build(v, difficulty) {
    const c = CTX[v.ctx];
    const k = (x: number) => x / c.scale;
    const u = c.unit;
    if (difficulty === "easy") {
      const q = v.p + 6;
      const uq = v.a + (q - 1) * v.d;
      const tot = S(v.a, v.d, v.N);
      return {
        stem: c.intro(k(v.a), k(v.d)),
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Find the amount for ${u} ${q}.`,
            boxes: [{ id: "u", label: `${cap(u)} ${q}:`, answer: { type: "number", value: k(uq) }, commonErrors: [{ match: { type: "number", value: k(uq + v.d) }, feedback: "The amount for period \\(n\\) is \\(a + (n - 1)d\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 A1 (2 marks) for \\(${k(v.a)} + ${q - 1} \\times ${k(v.d)} = ${k(uq)}\\)`],
            explanation: `An arithmetic sequence with \\(a = ${k(v.a)}\\), \\(d = ${k(v.d)}\\): \\(${k(v.a)} + ${q - 1} \\times ${k(v.d)} = ${k(uq)}\\) ${c.noun}.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find the total over the first ${v.N} ${u}s.`,
            boxes: [{ id: "s", label: "Total:", answer: { type: "number", value: k(tot) } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{${v.N}}{2}(2 \\times ${k(v.a)} + ${v.N - 1} \\times ${k(v.d)}) = ${k(tot)}\\)`],
            explanation: `\\(S_{${v.N}} = \\frac{${v.N}}{2}(2 \\times ${k(v.a)} + ${v.N - 1} \\times ${k(v.d)}) = ${k(tot)}\\) ${c.noun}.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const up = v.a + (v.p - 1) * v.d;
      const tot = S(v.a, v.d, v.N);
      return {
        stem: c.medium(k(up), v.p, k(tot), v.N),
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the amount for ${u} 1 and the fixed increase \\(d\\).`,
            boxes: [
              { id: "a", label: `${cap(u)} 1:`, answer: { type: "number", value: k(v.a) } },
              { id: "d", label: "\\(d =\\)", answer: { type: "number", value: k(v.d) } }
            ],
            rule: { kind: "all", marks: 5 },
            markScheme: [`M1 (on the paper) for \\(a + ${v.p - 1}d = ${k(up)}\\)`, `M1 (on the paper) for \\(\\frac{${v.N}}{2}(2a + ${v.N - 1}d) = ${k(tot)}\\)`, `M1 A1 A1 (5 marks) for solving: \\(a = ${k(v.a)}\\), \\(d = ${k(v.d)}\\)`],
            explanation: `\\(a + ${v.p - 1}d = ${k(up)}\\) and \\(${v.N}a + ${(v.N * (v.N - 1)) / 2}d = ${k(tot)}\\). Solving together: \\(a = ${k(v.a)}\\), \\(d = ${k(v.d)}\\).`
          }
        ]
      };
    }
    let n = 1;
    while (S(v.a, v.d, n) <= v.T) n++;
    return {
      stem: c.intro(k(v.a), k(v.d)),
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find the first ${u} at the end of which the total is more than \\(${k(v.T)}\\) ${c.noun}.`,
          boxes: [{ id: "n", label: `${cap(u)}:`, answer: { type: "number", value: n }, commonErrors: [{ match: { type: "number", value: n - 1 }, feedback: `After ${u} ${n - 1} the total is only \\(${k(S(v.a, v.d, n - 1))}\\): it passes the target during the next ${u}.` }] }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 (on the paper) for \\(\\frac{n}{2}(${2 * k(v.a)} + ${k(v.d)}(n - 1)) > ${k(v.T)}\\)`, "M1 A1 (on the paper) for solving the quadratic", `A1 (4 marks) for ${u} ${n}`],
          explanation: `\\(\\frac{n}{2}(2 \\times ${k(v.a)} + (n - 1) \\times ${k(v.d)}) > ${k(v.T)}\\). The positive root of the matching quadratic is between \\(${n - 1}\\) and \\(${n}\\): after ${u} ${n - 1} the total is \\(${k(S(v.a, v.d, n - 1))}\\), and after ${u} ${n} it is \\(${k(S(v.a, v.d, n))}\\). So ${u} ${n}.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-sequences-models",
  subject: "ial-maths",
  paper: 2,
  topic: "sequences-and-arithmetic-series",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS2: arithmetic models in context",
  ...pattern
});
