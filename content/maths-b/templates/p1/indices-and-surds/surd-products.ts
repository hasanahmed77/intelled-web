// IS4: multiply surds and expand brackets with surds (pattern catalogue:
// indices-and-surds.md). Written from spec 1D. Easy: two B1 products. Medium and hard:
// expand brackets to a + b√c, M1 for the surd-times-surd term (working box), A1.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { simplifyRoot, surdLatex, surdSpec } from "../../../lib/surds";

/** (u√c + v)(w√c + z), with u, w ≥ 1 and v, z whole (signs allowed). */
type Bracket = { u: number; v: number };

type Params = {
  c: number;
  /** easy: √x × √y and k√c × m√c */
  x: number;
  y: number;
  k: number;
  m: number;
  /** medium and hard: brackets */
  first: Bracket;
  second: Bracket;
  square: boolean;
};

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11];

/** v + u√c written with the whole number first: "3 - \sqrt{5}", "2\sqrt{3} + 1" when the surd leads. */
function bracketLatex({ u, v }: Bracket, c: number, surdFirst: boolean): string {
  if (!surdFirst) return surdLatex(v, u, c);
  const lead = surdLatex(0, u, c);
  return v === 0 ? lead : `${lead} ${v < 0 ? "-" : "+"} ${Math.abs(v)}`;
}

/** (v1 + u1√c)(v2 + u2√c) = (v1v2 + u1u2c) + (v1u2 + v2u1)√c */
function expand(c: number, f: Bracket, s: Bracket) {
  return { a: f.v * s.v + f.u * s.u * c, b: f.v * s.u + s.v * f.u, surdTerm: f.u * s.u * c };
}

const signed = (n: number) => (n < 0 ? `(${n})` : `${n}`);

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-surd-products",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS4: multiply surds; expand brackets with surds into a + b√c",
  pick: (rng, difficulty) => {
    const c = rng.pick(SQUARE_FREE);
    const sign = () => (rng.bool() ? 1 : -1);
    const square = difficulty === "hard" && rng.bool();
    const first: Bracket =
      difficulty === "medium" ? { u: sign(), v: rng.int(1, 9) } : { u: rng.int(1, 4) * (square ? sign() : 1), v: rng.int(1, 7) * (square ? 1 : sign()) };
    const second: Bracket = square ? { ...first } : difficulty === "medium" ? { u: sign(), v: rng.int(1, 9) } : { u: rng.int(2, 4), v: rng.int(1, 7) * sign() };
    return { c, x: rng.int(2, 15), y: rng.int(2, 15), k: rng.int(2, 6), m: rng.int(2, 6), first, second, square };
  },
  accept: ({ c, x, y, first, second, square }, difficulty) => {
    if (difficulty === "easy") {
      // √x × √y simplifies to k√m (a square factor, not a whole number), from two non-squares
      const { k, m } = simplifyRoot(x * y);
      return x !== y && simplifyRoot(x).k === 1 && simplifyRoot(y).k === 1 && k > 1 && m > 1;
    }
    const { a, b } = expand(c, first, second);
    const differs = square || first.v !== second.v || first.u !== second.u;
    // both parts survive; not the difference of two squares (that's IS6's denominator)
    return a !== 0 && b !== 0 && differs && Math.abs(a) <= 120 && Math.abs(b) <= 60 && (difficulty !== "medium" || first.u !== second.u || first.v !== second.v);
  },
  build: ({ c, x, y, k, m, first, second, square }, difficulty) => {
    if (difficulty === "easy") {
      const s = simplifyRoot(x * y);
      const parts: QuestionPart[] = [
        {
          id: "a",
          label: "(a)",
          stem: `Simplify \\(\\sqrt{${x}} \\times \\sqrt{${y}}\\), giving your answer in the form \\(k\\sqrt{m}\\).`,
          boxes: [
            {
              id: "answer",
              answer: surdSpec(0, s.k, s.m),
              commonErrors: [{ match: surdSpec(0, 1, x + y), feedback: "Multiply the numbers under the roots: \\(\\sqrt{x} \\times \\sqrt{y} = \\sqrt{xy}\\), not \\(\\sqrt{x + y}\\)." }].filter(
                (e) => simplifyRoot(x + y).k === 1 && x + y !== x * y
              )
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${surdLatex(0, s.k, s.m)}\\) (simplified)`],
          explanation: `\\(\\sqrt{${x}} \\times \\sqrt{${y}} = \\sqrt{${x * y}} = \\sqrt{${s.k * s.k} \\times ${s.m}} = ${surdLatex(0, s.k, s.m)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out \\(${surdLatex(0, k, c)} \\times ${surdLatex(0, m, c)}\\).`,
          boxes: [
            {
              id: "answer",
              answer: surdSpec(k * m * c, 0, c),
              commonErrors: [
                { match: surdSpec(0, k * m, c), feedback: `\\(\\sqrt{${c}} \\times \\sqrt{${c}} = ${c}\\): the roots multiply to a whole number.` },
                { match: surdSpec(k * m * c * c, 0, c), feedback: `\\(\\sqrt{${c}} \\times \\sqrt{${c}} = ${c}\\), not \\(${c}^{2}\\).` }
              ]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${k * m * c} cao`],
          explanation: `Multiply the whole numbers and the roots separately: \\(${k} \\times ${m} = ${k * m}\\) and \\(\\sqrt{${c}} \\times \\sqrt{${c}} = ${c}\\), so the answer is \\(${k * m} \\times ${c} = ${k * m * c}\\).`
        }
      ];
      return { stem: "Do not use a calculator.", parts };
    }

    const { a, b, surdTerm } = expand(c, first, second);
    const surdFirst = difficulty === "hard" && !square;
    const left = bracketLatex(first, c, surdFirst);
    const right = bracketLatex(second, c, surdFirst);
    const expression = square ? `\\left(${left}\\right)^{2}` : `\\left(${left}\\right)\\left(${right}\\right)`;
    const termLatex = (u: number) => (u < 0 ? `\\left(${surdLatex(0, u, c)}\\right)` : surdLatex(0, u, c));
    const product = square
      ? `\\(\\left(${surdLatex(0, first.u, c)}\\right)^{2} = ${surdTerm}\\)`
      : `\\(${termLatex(first.u)} \\times ${termLatex(second.u)} = ${surdTerm}\\)`;
    const fourTerms = [
      `${signed(first.v)} \\times ${signed(second.v)} = ${first.v * second.v}`,
      `${signed(first.v)} \\times ${termLatex(second.u)} = ${surdLatex(0, first.v * second.u, c)}`,
      `${termLatex(first.u)} \\times ${signed(second.v)} = ${surdLatex(0, first.u * second.v, c)}`,
      `${termLatex(first.u)} \\times ${termLatex(second.u)} = ${surdTerm}`
    ];
    const errors = [
      { a: first.v * second.v + first.u * second.u * c * c, b, feedback: `\\(\\sqrt{${c}} \\times \\sqrt{${c}} = ${c}\\), not \\(${c}^{2}\\).` },
      { a: first.v * second.v - surdTerm, b, feedback: "Check the sign of the surd-times-surd term." },
      ...(square ? [{ a, b: 0, feedback: "Squaring a bracket gives four terms (or use \\((p + q)^{2} = p^{2} + 2pq + q^{2}\\)): the middle terms are missing." }] : [])
    ].filter((e, i, all) => (e.a !== a || e.b !== b) && all.findIndex((o) => o.a === e.a && o.b === e.b) === i);

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Expand and simplify \\(${expression}\\).\nGive your answer in the form \\(a + b\\sqrt{${c}}\\), where \\(a\\) and \\(b\\) are integers. Do not use a calculator.`,
          boxes: [
            {
              id: "working",
              label: square ? `Working: \\(\\left(${surdLatex(0, first.u, c)}\\right)^{2} =\\)` : `Working: \\(${termLatex(first.u)} \\times ${termLatex(second.u)} =\\)`,
              answer: { type: "number", value: surdTerm }
            },
            {
              id: "answer",
              answer: surdSpec(a, b, c),
              commonErrors: errors.map((e) => ({ match: surdSpec(e.a, e.b, c), feedback: e.feedback }))
            }
          ],
          rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "working", marks: 1 }] },
          markScheme: [`M1 for expanding with the surd term worked out: ${product}`, `A1 for \\(${surdLatex(a, b, c)}\\) cao`],
          explanation: `Multiply every term in the first bracket by every term in the second: \\(${fourTerms.join("\\), \\(")}\\). Collect the whole numbers and the surds: \\(${surdLatex(a, b, c)}\\).`
        }
      ]
    };
  }
});
