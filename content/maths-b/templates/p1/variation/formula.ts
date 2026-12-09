// V1, V3: a formula from one proportion, then values (pattern catalogue: variation.md).
// (a) M1 y = kxⁿ with a constant, M1 substituting, A1 the formula: a working box for k (2) and the
// formula (all 3 when right). Easy: y ∝ x or x², then y for a given x (B1).
// Medium: y ∝ 1/x, 1/x² or x³, then y for a given x (B1) and x for a given y (M1 A1; positive).
// Hard: y ∝ √x, 1/√x or 1/x³, then the value of x for which y = x (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Kind = { power: number; inverse: boolean; root?: boolean };
type Params = { kind: number; x0: number; k: number; x1: number; letters: number };

const KINDS: Record<string, Kind[]> = {
  easy: [{ power: 1, inverse: false }, { power: 2, inverse: false }],
  medium: [{ power: 1, inverse: true }, { power: 2, inverse: true }, { power: 3, inverse: false }],
  hard: [{ power: 1, inverse: false, root: true }, { power: 1, inverse: true, root: true }, { power: 3, inverse: true }]
};
const LETTERS: Array<[string, string]> = [["y", "x"], ["p", "q"], ["a", "b"], ["v", "r"], ["m", "t"]];

/** "x²", "√x" etc. in words and LaTeX. */
function describe({ power, inverse, root }: Kind, x: string) {
  const base = root ? `\\sqrt{${x}}` : power === 1 ? x : `${x}^{${power}}`;
  const words = root ? `the square root of \\(${x}\\)` : power === 1 ? `\\(${x}\\)` : power === 2 ? `the square of \\(${x}\\)` : `the cube of \\(${x}\\)`;
  return { base, words: `${inverse ? "inversely" : "directly"} proportional to ${words}`, math: root ? `sqrt(${x})` : `${x}^${power}` };
}

export default defineTemplate<Params>({
  id: "mb1-variation-formula",
  subject: "maths-b",
  paper: 1,
  topic: "variation",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "V1, V3: formula from direct or inverse proportion; values; where the variables are equal",
  pick: (rng, difficulty) => ({ kind: rng.int(0, KINDS[difficulty].length - 1), x0: rng.int(2, 6), k: rng.int(2, 12), x1: rng.int(2, 10), letters: rng.int(0, LETTERS.length - 1) }),
  accept: ({ x0, x1 }) => x1 !== x0,
  build: ({ kind, x0: x0raw, k: kraw, x1, letters }, difficulty) => {
    const K = KINDS[difficulty][kind];
    const [y, x] = LETTERS[letters];
    const d = describe(K, x);
    // √ forms use a perfect square for x0
    const x0 = K.root ? x0raw * x0raw : x0raw;
    // hard: k chosen so that y = x has a whole-number answer s: k/√x = x → k = s³ (x = s²); k/x³ = x → k = s⁴
    const s = 2 + (kraw % 3);
    const k = difficulty !== "hard" || !K.inverse ? kraw : K.root ? s ** 3 : (2 + (kraw % 2)) ** 4;
    const val = (xv: number) => (K.root ? (K.inverse ? k / Math.sqrt(xv) : k * Math.sqrt(xv)) : K.inverse ? k / xv ** K.power : k * xv ** K.power);
    const y0 = val(x0);
    const y0Latex = Number.isInteger(y0) ? `${y0}` : solutionLatex(...reduced(k, K.root ? Math.sqrt(x0) : x0 ** K.power));
    const formula = K.inverse ? `${k}/${d.math}` : `${k}*${d.math}`;
    const formulaLatex = K.inverse ? `\\frac{${k}}{${d.base}}` : `${k}${d.base}`;
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Find a formula for \\(${y}\\) in terms of \\(${x}\\).`,
        boxes: [
          { id: "k", label: "Working: the constant of proportionality", answer: { type: "number", value: k } },
          {
            id: "formula",
            label: `\\(${y} =\\)`,
            answer: { type: "expression", value: formula, variables: [x] },
            commonErrors: [{ match: { type: "expression", value: K.inverse ? `${k}*${d.math}` : `${k}/${d.math}`, variables: [x] }, feedback: `${K.inverse ? "Inversely" : "Directly"} proportional means \\(${y} = ${K.inverse ? `\\frac{k}{${d.base}}` : `k${d.base}`}\\).` }]
          }
        ],
        rule: { kind: "final", final: "formula", marks: 3, method: [{ box: "k", marks: 2 }] },
        markScheme: [`M1 for \\(${y} = ${K.inverse ? `\\frac{k}{${d.base}}` : `k${d.base}`}\\) (with a constant; \\(${y} \\propto\\) alone is M0)`, `M1 for substituting: \\(${y0Latex} = ${K.inverse ? `\\frac{k}{${K.root ? `\\sqrt{${x0}}` : K.power === 1 ? x0 : `${x0}^{${K.power}}`}}` : `k \\times ${K.root ? `\\sqrt{${x0}}` : K.power === 1 ? x0 : `${x0}^{${K.power}}`}`}\\)`, `A1 for \\(${y} = ${formulaLatex}\\)`],
        explanation: `\\(${y} = ${K.inverse ? `\\frac{k}{${d.base}}` : `k${d.base}`}\\)\nWhen \\(${x} = ${x0}\\), \\(${y} = ${y0Latex}\\), so \\(k = ${k}\\)\n\\(${y} = ${formulaLatex}\\)`
      }
    ];
    if (difficulty !== "hard") {
      const v = reduced(K.inverse ? k : k * x1 ** K.power, K.inverse ? x1 ** K.power : 1);
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find the value of \\(${y}\\) when \\(${x} = ${x1}\\)`,
        boxes: [{ id: "y1", label: `\\(${y} =\\)`, answer: solutionSpec(...v) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${solutionLatex(...v)}\\)`],
        explanation: `\\(${y} = ${K.inverse ? `\\frac{${k}}{${K.power === 1 ? x1 : `${x1}^{${K.power}}`}}` : `${k} \\times ${K.power === 1 ? x1 : `${x1}^{${K.power}}`}`} = ${solutionLatex(...v)}\\)`
      });
      if (difficulty === "medium") {
        // x for a given y: choose x2 = x1 + 1 so y2 = val(x2); answer positive
        const x2 = x1 + 1;
        const y2 = reduced(K.inverse ? k : k * x2 ** K.power, K.inverse ? x2 ** K.power : 1);
        parts.push({
          id: "c",
          label: "(c)",
          stem: `Find the ${K.power === 2 ? "positive " : ""}value of \\(${x}\\) when \\(${y} = ${solutionLatex(...y2)}\\)`,
          boxes: [{ id: "x2", label: `\\(${x} =\\)`, answer: { type: "number", value: x2 } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${solutionLatex(...y2)} = ${K.inverse ? `\\frac{${k}}{${d.base}}` : `${k}${d.base}`}\\)`, `A1 for \\(${x2}\\)`],
          explanation: `\\(${solutionLatex(...y2)} = ${formulaLatex}\\)\n\\(${d.base} = ${K.inverse ? `${k} \\div ${solutionLatex(...y2)}` : `${solutionLatex(...y2)} \\div ${k}`} = ${x2 ** K.power}\\), so \\(${x} = ${x2}\\)`
        });
      }
    } else {
      // y = x
      let xv: number;
      if (K.root && !K.inverse) xv = k * k; // k√x = x → √x = k
      else if (K.root) xv = s * s; // k/√x = x → x^{3/2} = k = s³
      else xv = Math.round(k ** 0.25); // k/x³ = x → x⁴ = k
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find the value of \\(${x}\\) for which \\(${y} = ${x}\\)`,
        boxes: [{ id: "eq", label: `\\(${x} =\\)`, answer: { type: "number", value: xv } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${x} = ${formulaLatex}\\)`, `A1 for \\(${xv}\\)`],
        explanation: `\\(${x} = ${formulaLatex}\\)\n${K.root && !K.inverse ? `\\(\\sqrt{${x}} = ${k}\\)` : K.root ? `\\(${x}\\sqrt{${x}} = ${k}\\), so \\(${x}^{3} = ${k * k}\\)` : `\\(${x}^{4} = ${k}\\)`}, so \\(${x} = ${xv}\\)`
      });
    }
    return {
      stem: `\\(${y}\\) is ${d.words}.\n\\(${y} = ${y0Latex}\\) when \\(${x} = ${x0}\\)`,
      parts
    };
  }
});
