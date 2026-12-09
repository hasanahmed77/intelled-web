// V2: two linked proportions (pattern catalogue: variation.md).
// M1 either equation with a constant, M1 substituting (a working box per constant, 1 each),
// M1 combining, A1 the formula (all 4 for the correct formula).
// Easy: p ∝ w and q ∝ 1/w; q in terms of p. Medium: a ∝ b² and b ∝ 1/c; a in terms of c.
// Hard: a ∝ 1/b and b ∝ c³ (a fractional constant), or a ∝ b² and b ∝ 1/c² (a fourth power).
import { defineTemplate } from "@/features/content/template";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { k1: number; k2: number; v1: number; v2: number; kind: number; letters: number };

const LETTERS: Array<[string, string, string]> = [["p", "q", "w"], ["a", "b", "c"], ["f", "g", "h"], ["m", "n", "t"]];

/** A positive constant p/q as LaTeX and as mathjs text. */
const kText = ([p, q]: [number, number]) => (q === 1 ? `${p}` : `(${p}/${q})`);

export default defineTemplate<Params>({
  id: "mb1-variation-linked",
  subject: "maths-b",
  paper: 1,
  topic: "variation",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "V2: two linked proportions; a formula linking the first and last variables",
  pick: (rng) => ({ k1: rng.int(2, 6), k2: rng.int(2, 12), v1: rng.int(2, 5), v2: rng.int(2, 5), kind: rng.int(0, 1), letters: rng.int(0, LETTERS.length - 1) }),
  accept: ({ v1, v2 }) => v1 !== v2,
  build: ({ k1, k2, v1, v2, kind, letters }, difficulty) => {
    const [A, B, C] = LETTERS[letters];
    let facts: string[];
    let given: string[];
    let k1Spec: ReturnType<typeof solutionSpec>;
    let k2Spec: ReturnType<typeof solutionSpec>;
    let formula: string;
    let formulaLatex: string;
    let steps: string[];
    let wrongCommon: string | null = null;
    if (difficulty === "easy") {
      // A = k1 C, B = k2 / C  →  B = k1 k2 / A
      const a0 = k1 * v1;
      facts = [`\\(${A}\\) is directly proportional to \\(${C}\\)`, `\\(${B}\\) is inversely proportional to \\(${C}\\)`];
      given = [`\\(${A} = ${a0}\\) when \\(${C} = ${v1}\\)`, `\\(${B} = ${solutionLatex(...reduced(k2, v2))}\\) when \\(${C} = ${v2}\\)`];
      k1Spec = { type: "number", value: k1 };
      k2Spec = { type: "number", value: k2 };
      formula = `${k1 * k2}/${A}`;
      formulaLatex = `\\frac{${k1 * k2}}{${A}}`;
      steps = [`\\(${A} = k${C}\\): \\(${a0} = ${v1}k\\), so \\(${A} = ${k1}${C}\\)`, `\\(${B} = \\frac{m}{${C}}\\): \\(m = ${k2}\\), so \\(${B} = \\frac{${k2}}{${C}}\\)`, `\\(${C} = \\frac{${A}}{${k1}}\\), so \\(${B} = \\frac{${k2}}{${A} \\div ${k1}} = ${formulaLatex}\\)`];
      wrongCommon = `${k2}/(${k1}*${A})`;
    } else if (difficulty === "medium") {
      // A = k1 B², B = k2 / C  →  A = k1 k2² / C²
      facts = [`\\(${A}\\) is directly proportional to the square of \\(${B}\\)`, `\\(${B}\\) is inversely proportional to \\(${C}\\)`];
      given = [`\\(${A} = ${k1 * v1 * v1}\\) when \\(${B} = ${v1}\\)`, `\\(${B} = ${solutionLatex(...reduced(k2, v2))}\\) when \\(${C} = ${v2}\\)`];
      k1Spec = { type: "number", value: k1 };
      k2Spec = { type: "number", value: k2 };
      formula = `${k1 * k2 * k2}/${C}^2`;
      formulaLatex = `\\frac{${k1 * k2 * k2}}{${C}^{2}}`;
      steps = [`\\(${A} = k${B}^{2}\\): \\(${k1 * v1 * v1} = ${v1 * v1}k\\), so \\(k = ${k1}\\)`, `\\(${B} = \\frac{m}{${C}}\\): \\(m = ${k2}\\)`, `\\(${A} = ${k1}\\left(\\frac{${k2}}{${C}}\\right)^{2} = ${formulaLatex}\\)`];
      wrongCommon = `${k1 * k2}/${C}^2`;
    } else if (kind === 0) {
      // A = k1 / B, B = k2 C³ → A = k1 / (k2 C³)
      const [n, d] = reduced(k1, k2);
      facts = [`\\(${A}\\) is inversely proportional to \\(${B}\\)`, `\\(${B}\\) is directly proportional to the cube of \\(${C}\\)`];
      given = [`\\(${A} = ${solutionLatex(...reduced(k1, v1))}\\) when \\(${B} = ${v1}\\)`, `\\(${B} = ${k2 * v2 ** 3}\\) when \\(${C} = ${v2}\\)`];
      k1Spec = { type: "number", value: k1 };
      k2Spec = { type: "number", value: k2 };
      formula = `${kText([n, d])}/${C}^3`;
      formulaLatex = d === 1 ? `\\frac{${n}}{${C}^{3}}` : `\\frac{${n}}{${d}${C}^{3}}`;
      steps = [`\\(${A} = \\frac{k}{${B}}\\): \\(k = ${k1}\\)`, `\\(${B} = m${C}^{3}\\): \\(${k2 * v2 ** 3} = ${v2 ** 3}m\\), so \\(m = ${k2}\\)`, `\\(${A} = \\frac{${k1}}{${k2}${C}^{3}} = ${formulaLatex}\\)`];
    } else {
      // A = k1 B², B = k2 / C²  →  A = k1 k2² / C⁴
      facts = [`\\(${A}\\) is directly proportional to the square of \\(${B}\\)`, `\\(${B}\\) is inversely proportional to the square of \\(${C}\\)`];
      given = [`\\(${A} = ${k1 * v1 * v1}\\) when \\(${B} = ${v1}\\)`, `\\(${B} = ${solutionLatex(...reduced(k2, v2 * v2))}\\) when \\(${C} = ${v2}\\)`];
      k1Spec = { type: "number", value: k1 };
      k2Spec = { type: "number", value: k2 };
      formula = `${k1 * k2 * k2}/${C}^4`;
      formulaLatex = `\\frac{${k1 * k2 * k2}}{${C}^{4}}`;
      steps = [`\\(${A} = k${B}^{2}\\): \\(k = ${k1}\\)`, `\\(${B} = \\frac{m}{${C}^{2}}\\): \\(m = ${k2}\\)`, `\\(${A} = ${k1}\\left(\\frac{${k2}}{${C}^{2}}\\right)^{2} = ${formulaLatex}\\)`];
      wrongCommon = `${k1 * k2}/${C}^4`;
    }
    const target = difficulty === "easy" ? `\\(${B}\\) in terms of \\(${A}\\)` : `\\(${A}\\) in terms of \\(${C}\\)`;
    const vars = [difficulty === "easy" ? A : C];
    return {
      stem: `${facts.join("\n")}\n${given.join("\n")}\nExpress ${target}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "k1", label: "Working: the first constant of proportionality", answer: k1Spec },
            { id: "k2", label: "Working: the second constant of proportionality", answer: k2Spec },
            {
              id: "formula",
              label: `\\(${difficulty === "easy" ? B : A} =\\)`,
              answer: { type: "expression", value: formula, variables: vars },
              commonErrors: wrongCommon ? [{ match: { type: "expression", value: wrongCommon, variables: vars }, feedback: "Substitute the whole of one formula into the other (square every factor when you square)." }] : undefined
            }
          ],
          rule: { kind: "final", final: "formula", marks: 4, method: [{ box: "k1", marks: 1 }, { box: "k2", marks: 1 }] },
          markScheme: ["M1 for either equation with a constant of proportionality (\\(\\propto\\) alone is M0)", "M1 for substituting values to find either constant", "M1 for combining the two equations", `A1 for \\(${difficulty === "easy" ? B : A} = ${formulaLatex}\\) (oe)`],
          explanation: steps.join("\n")
        }
      ]
    };
  }
});
