// MX1, MX3, MX4, MX5 on Paper 2 (pattern catalogue: matrices.md).
// Easy (MX5): two shops' sales (a 2 × 3 matrix of items) and prices (3 × 1): the product (M1 A1) and
// the total takings (B1).
// Medium (MX3): a 2 × 2 matrix with x in two entries whose determinant is zero: a quadratic in x
// (M1 ad − bc, M1 solving, A1 both values).
// Hard (MX1, MX3): kA − mB (B2), then det(BC) = value where C has x: det B × det C (M1), the
// equation (M1), x > 0 (A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { add, det, matLatex, matSpec, mul, type M } from "../../../lib/matrices";
import { polyLatex } from "../../../lib/algebra";

type Params = { q: number[]; pr: number[]; r1: number; r2: number; a: number[]; b: number[]; k: number; m: number; shop: number };

const SHOPS = [
  ["bread rolls", "cakes", "pies"],
  ["pens", "notebooks", "folders"],
  ["apples", "melons", "bunches of grapes"],
  ["coffees", "teas", "juices"]
];
const sq = (e: number[]): M => [[e[0], e[1]], [e[2], e[3]]];

export default defineTemplate<Params>({
  id: "mb2-matrices-determinants",
  subject: "maths-b",
  paper: 2,
  topic: "matrices",
  specRefs: ["5A", "5B", "5C", "5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MX5, MX3, MX1: totals from a product of data matrices; x from a zero determinant; x from the determinant of a product",
  pick: (rng) => ({
    q: [rng.int(5, 40), rng.int(5, 40), rng.int(5, 40), rng.int(5, 40), rng.int(5, 40), rng.int(5, 40)],
    pr: [rng.int(1, 9) * 5, rng.int(2, 12) * 10, rng.int(3, 15) * 5],
    r1: rng.int(-6, 6),
    r2: rng.int(-6, 6),
    a: [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)],
    b: [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)],
    k: rng.int(2, 5),
    m: rng.int(2, 4),
    shop: rng.int(0, SHOPS.length - 1)
  }),
  accept: ({ r1, r2, a, b }, difficulty) => {
    if (difficulty === "medium") return r1 < r2 && r1 !== 0 && r2 !== 0 && r1 + r2 !== 0;
    if (difficulty === "hard") return det(sq(b)) !== 0 && Math.abs(det(sq(b))) <= 10 && a.filter((v) => v === 0).length <= 1 && b.every((v) => v !== 0) && r2 >= 1 && (r2 + 1) ** 2 !== (Math.abs(r1) % 4) + 1;
    return true;
  },
  build: ({ q, pr, r1, r2, a, b, k, m, shop }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const items = SHOPS[shop];
      const Q: M = [q.slice(0, 3), q.slice(3)];
      const P: M = [[pr[0]], [pr[1]], [pr[2]]];
      const T = mul(Q, P);
      const total = T[0][0] + T[1][0];
      stem = `Two market stalls, \\(X\\) and \\(Y\\), sell ${items[0]}, ${items[1]} and ${items[2]}.\nThe matrix \\(\\mathbf{N}\\) shows the numbers sold on one day (row 1 for stall \\(X\\), row 2 for stall \\(Y\\); columns in the order ${items.join(", ")}).\nThe matrix \\(\\mathbf{P}\\) shows the price of each, in cents.\n\\(\\mathbf{N} = ${matLatex(Q)}\\), \\(\\mathbf{P} = ${matLatex(P)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(\\mathbf{NP}\\)",
          boxes: [{ id: "np", label: "", answer: matSpec(T) }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for one entry correct", `A1 for \\(${matLatex(T)}\\)`],
          explanation: `\\(${q[0]} \\times ${pr[0]} + ${q[1]} \\times ${pr[1]} + ${q[2]} \\times ${pr[2]} = ${T[0][0]}\\)\n\\(${q[3]} \\times ${pr[0]} + ${q[4]} \\times ${pr[1]} + ${q[5]} \\times ${pr[2]} = ${T[1][0]}\\)\n\\(\\mathbf{NP} = ${matLatex(T)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the total amount, in cents, taken by the two stalls together that day.",
          boxes: [{ id: "tot", label: "", answer: { type: "number", value: total } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${total}`],
          explanation: `The entries of \\(\\mathbf{NP}\\) are each stall's takings: \\(${T[0][0]} + ${T[1][0]} = ${total}\\) cents`
        }
      );
    } else if (difficulty === "medium") {
      // M = [[x, p], [q, x + s]]: det = x² + s x − pq = (x − r1)(x − r2) → s = −(r1 + r2), pq = −r1 r2
      const s = -(r1 + r2);
      const pq = -r1 * r2;
      // split pq into p·q with small factors
      let p = 1;
      for (let f = 2; f <= Math.sqrt(Math.abs(pq)); f++) if (pq % f === 0) p = f;
      const qv = pq / p;
      // where x and x + s sit on the diagonal, and which of p, q is on top, vary with `shop`
      const xs = `x ${s < 0 ? `- ${-s}` : `+ ${s}`}`;
      const diag = shop % 2 === 0 ? ["x", xs] : [xs, "x"];
      const off = shop < 2 ? [p, qv] : [qv, p];
      stem = `\\(\\mathbf{M} = ${matLatex([[diag[0], off[0]], [off[1], diag[1]]])}\\)\nGiven that the determinant of \\(\\mathbf{M}\\) is zero,`;
      parts.push({
        id: "a",
        label: "",
        stem: "find the possible values of \\(x\\). Show your working.",
        boxes: [
          { id: "q", label: "Working: the determinant of \\(\\mathbf{M}\\) in terms of \\(x\\)", answer: { type: "expression", value: `x^2 + ${s}*x - ${pq}`, variables: ["x"] } },
          { id: "xs", label: "\\(x =\\)", answer: { type: "set", items: [r1, r2].map((r) => ({ type: "number" as const, value: r })) } }
        ],
        rule: { kind: "final", final: "xs", marks: 3, method: [{ box: "q", marks: 1 }] },
        markScheme: [`M1 for \\(x(x ${s < 0 ? `- ${-s}` : `+ ${s}`}) - ${p} \\times ${qv < 0 ? `(${qv})` : qv}\\)`, `M1 for solving \\(${polyLatex([1, s, -pq])} = 0\\)`, `A1 for \\(x = ${r1}\\) and \\(x = ${r2}\\)`],
        explanation: `\\(\\det \\mathbf{M} = x(x ${s < 0 ? `- ${-s}` : `+ ${s}`}) - ${p} \\times ${qv < 0 ? `(${qv})` : qv} = ${polyLatex([1, s, -pq])} = 0\\)\n\\((x ${r1 < 0 ? `+ ${-r1}` : `- ${r1}`})(x ${r2 < 0 ? `+ ${-r2}` : `- ${r2}`}) = 0\\), so \\(x = ${r1}\\) or \\(x = ${r2}\\)`
      });
    } else {
      const A = sq(a);
      const B = sq(b);
      const C = add(A, B, k, -m);
      // C = [[x, c0], [1, x]], det C = x² − c0; x = r2 + 1 (at least 2), c0 from 1 to 4
      const xv = r2 + 1;
      const c0 = ((Math.abs(r1) % 4) + 1);
      const value = det(B) * (xv * xv - c0);
      stem = `\\(\\mathbf{A} = ${matLatex(A)}\\), \\(\\mathbf{B} = ${matLatex(B)}\\) and \\(\\mathbf{C} = ${matLatex([["x", c0], [1, "x"]])}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${k}\\mathbf{A} - ${m}\\mathbf{B}\\)`,
          boxes: [{ id: "c", label: "", answer: matSpec(C) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${matLatex(C)}\\) (B1 for two or three entries correct)`],
          explanation: `\\(${k}\\mathbf{A} - ${m}\\mathbf{B} = ${matLatex(add(A, A, k, 0))} - ${matLatex(add(B, B, m, 0))} = ${matLatex(C)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The determinant of \\(\\mathbf{BC}\\) is ${value}\nGiven that \\(x > 0\\), find the value of \\(x\\)`,
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: `${det(B)}*(x^2 - ${c0}) = ${value}`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: xv } }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "eq", marks: 2 }] },
          markScheme: [`M1 for \\(\\det \\mathbf{B} = ${det(B)}\\) and \\(\\det \\mathbf{C} = x^{2} - ${c0}\\) (or finding \\(\\mathbf{BC}\\))`, `M1 for \\(${det(B)}(x^{2} - ${c0}) = ${value}\\)`, `A1 for \\(x = ${xv}\\)`],
          explanation: `\\(\\det(\\mathbf{BC}) = \\det \\mathbf{B} \\times \\det \\mathbf{C}\\)\n\\(\\det \\mathbf{B} = ${det(B)}\\), \\(\\det \\mathbf{C} = x^{2} - ${c0}\\)\n\\(${det(B)}(x^{2} - ${c0}) = ${value}\\), so \\(x^{2} = ${xv * xv}\\) and \\(x = ${xv}\\) (as \\(x > 0\\))`
        }
      );
    }
    return { stem, parts };
  }
});
