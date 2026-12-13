// MX1, MX2, MX5: scalar multiples, sums and products (pattern catalogue: matrices.md).
// Easy: kA − mB with whole-number 2 × 2 matrices (B2), then AB (M1 A1).
// Medium: kA + B with an entry in terms of a letter (B2), then a 2 × 2 by 2 × 1 product (B2) and
// the order of a 1 × 2 by 2 × 2 product (B1).
// Hard: AB = C where B has an unknown p: find p (M1 A1), then BA (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { add, matLatex, matSpec, mul, type M } from "../../../lib/matrices";

type Params = { a: number[]; b: number[]; k: number; m: number; v: number[]; p: number; letter: number };

const LETTERS = ["m", "p", "t", "w"];
const sq = (e: number[]): M => [[e[0], e[1]], [e[2], e[3]]];
const sgn = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);

export default defineTemplate<Params>({
  id: "mb1-matrices-operations",
  subject: "maths-b",
  paper: 1,
  topic: "matrices",
  specRefs: ["5A", "5B", "5C", "5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MX1, MX2: kA ± mB, products and their orders, an unknown entry from AB = C",
  pick: (rng) => ({
    a: [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)],
    b: [rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6), rng.int(-5, 6)],
    k: rng.int(2, 5),
    m: rng.int(2, 4),
    v: [rng.int(-6, 6), rng.int(-6, 6)],
    p: rng.int(-6, 6),
    letter: rng.int(0, LETTERS.length - 1)
  }),
  accept: ({ a, b, v, p }) => a.filter((x) => x === 0).length <= 1 && b.filter((x) => x === 0).length <= 1 && v[0] !== 0 && v[1] !== 0 && p !== 0 && p !== 1 && a[1] !== 0 && b[1] !== 0,
  build: ({ a, b, k, m, v, p, letter }, difficulty) => {
    const A = sq(a);
    const B = sq(b);
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const C = add(A, B, k, -m);
      const P = mul(A, B);
      stem = `\\(\\mathbf{A} = ${matLatex(A)}\\) and \\(\\mathbf{B} = ${matLatex(B)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${k}\\mathbf{A} - ${m}\\mathbf{B}\\)`,
          boxes: [{ id: "c", label: "", answer: matSpec(C), commonErrors: [{ match: matSpec(add(A, B, k, m)), feedback: `Subtract ${m}\\(\\mathbf{B}\\): every entry of \\(\\mathbf{B}\\) is multiplied by ${m} and taken away.` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${matLatex(C)}\\) (B1 for two or three entries correct)`],
          explanation: `\\(${k}\\mathbf{A} = ${matLatex(add(A, A, k, 0))}\\), \\(${m}\\mathbf{B} = ${matLatex(add(B, B, m, 0))}\\)\n\\(${k}\\mathbf{A} - ${m}\\mathbf{B} = ${matLatex(C)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(\\mathbf{AB}\\)",
          boxes: [{ id: "ab", label: "", answer: matSpec(P), commonErrors: [{ match: matSpec(A.map((r, i) => r.map((x, j) => x * B[i][j]))), feedback: "Multiply rows of \\(\\mathbf{A}\\) by columns of \\(\\mathbf{B}\\), not entry by entry." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for a correct row-by-column method for at least two entries", `A1 for \\(${matLatex(P)}\\)`],
          explanation: `Each entry is a row of \\(\\mathbf{A}\\) times a column of \\(\\mathbf{B}\\); for the top left, \\(${a[0]} \\times ${b[0] < 0 ? `(${b[0]})` : b[0]} + ${a[1] < 0 ? `(${a[1]})` : a[1]} \\times ${b[2] < 0 ? `(${b[2]})` : b[2]} = ${P[0][0]}\\)\n\\(\\mathbf{AB} = ${matLatex(P)}\\)`
        }
      );
    } else if (difficulty === "medium") {
      const x = LETTERS[letter];
      // A has an entry in terms of x: top right is (a1)x
      const Atex = [[A[0][0], `${A[0][1] === 1 ? "" : A[0][1] === -1 ? "-" : A[0][1]}${x}`], [A[1][0], A[1][1]]];
      const C = add(A, B, k, 1);
      const col = [[v[0]], [v[1]]];
      const Bv = mul(B, col);
      stem = `\\(\\mathbf{A} = ${matLatex(Atex)}\\), \\(\\mathbf{B} = ${matLatex(B)}\\) and \\(\\mathbf{C} = ${matLatex(col)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${k}\\mathbf{A} + \\mathbf{B}\\). Give each entry in terms of \\(${x}\\) where needed.`,
          boxes: [
            {
              id: "c",
              label: "",
              answer: matSpec([[C[0][0], { type: "expression", value: `${k * A[0][1]}*${x} + ${B[0][1]}`, variables: [x] }], [C[1][0], C[1][1]]])
            }
          ],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${matLatex([[C[0][0], `${k * A[0][1]}${x} ${sgn(B[0][1])}`], [C[1][0], C[1][1]]])}\\) (B1 for two or three entries correct)`],
          explanation: `Multiply every entry of \\(\\mathbf{A}\\) by ${k}, then add the matching entries of \\(\\mathbf{B}\\):\n\\(${matLatex([[C[0][0], `${k * A[0][1]}${x} ${sgn(B[0][1])}`], [C[1][0], C[1][1]]])}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(\\mathbf{BC}\\)",
          boxes: [{ id: "bc", label: "", answer: matSpec(Bv) }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for one entry correct", `A1 for \\(${matLatex(Bv)}\\)`],
          explanation: `\\(${b[0]} \\times ${v[0] < 0 ? `(${v[0]})` : v[0]} + ${b[1] < 0 ? `(${b[1]})` : b[1]} \\times ${v[1] < 0 ? `(${v[1]})` : v[1]} = ${Bv[0][0]}\\) and \\(${b[2]} \\times ${v[0] < 0 ? `(${v[0]})` : v[0]} + ${b[3] < 0 ? `(${b[3]})` : b[3]} \\times ${v[1] < 0 ? `(${v[1]})` : v[1]} = ${Bv[1][0]}\\)\n\\(\\mathbf{BC} = ${matLatex(Bv)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "\\(\\mathbf{D}\\) is a matrix of order \\(1 \\times 2\\). Write down the order of the matrix \\(\\mathbf{DB}\\)",
          boxes: [{ id: "order", label: "", answer: { type: "text", accept: ["1x2", "1 x 2", "1×2", "1 × 2", "1 by 2", "(1,2)", "1*2"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 for \\(1 \\times 2\\)"],
          explanation: "\\((1 \\times 2)(2 \\times 2)\\): the inner numbers match, and the answer has the outer ones: \\(1 \\times 2\\)"
        }
      );
    } else {
      // B has p in the bottom-left entry; AB = C is given
      const Bp: M = [[B[0][0], B[0][1]], [p, B[1][1]]];
      const C = mul(A, Bp);
      const BA = mul(Bp, A);
      const Btex = [[B[0][0], B[0][1]], ["p", B[1][1]]];
      stem = `\\(\\mathbf{A} = ${matLatex(A)}\\) and \\(\\mathbf{B} = ${matLatex(Btex)}\\), where \\(p\\) is a constant.\n\\(\\mathbf{AB} = ${matLatex(C)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(p\\)",
          boxes: [{ id: "p", label: "\\(p =\\)", answer: { type: "number", value: p } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for an equation from an entry with \\(p\\), e.g. \\(${a[0]} \\times ${B[0][0]} + ${a[1]}p = ${C[0][0]}\\)`, `A1 for \\(p = ${p}\\)`],
          explanation: `Top-left entry of \\(\\mathbf{AB}\\): \\(${a[0]} \\times ${B[0][0] < 0 ? `(${B[0][0]})` : B[0][0]} + ${a[1] < 0 ? `(${a[1]})` : a[1]}p = ${C[0][0]}\\)\n\\(${a[1]}p = ${C[0][0] - a[0] * B[0][0]}\\), so \\(p = ${p}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(\\mathbf{BA}\\)",
          boxes: [{ id: "ba", label: "", answer: matSpec(BA), commonErrors: C.flat().join() === BA.flat().join() ? [] : [{ match: matSpec(C), feedback: "\\(\\mathbf{BA}\\) is usually different from \\(\\mathbf{AB}\\): multiply rows of \\(\\mathbf{B}\\) by columns of \\(\\mathbf{A}\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for a correct row-by-column method for at least two entries", `A1 for \\(${matLatex(BA)}\\)`],
          explanation: `With \\(p = ${p}\\): \\(\\mathbf{BA} = ${matLatex(Bp)}${matLatex(A)} = ${matLatex(BA)}\\)`
        }
      );
    }
    return { stem, parts };
  }
});
