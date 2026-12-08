// IS8: exact lengths from Pythagoras, as simplified surds (pattern catalogue:
// indices-and-surds.md; written from spec 1D for Paper 2, where the calculator can't
// give an exact answer). M1 for the length squared (working box), A1 for the simplified
// surd; perimeters in the form a + b√c are B1; hard ends with a ratio to rationalise (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { gcd } from "../../../lib/number";
import { simplifyRoot, surdLatex, surdSpec } from "../../../lib/surds";

/** easy: legs p, q. medium: hypotenuse h = p, leg q. hard: AB = p, BC = q, CD = r. */
type Params = { p: number; q: number; r: number; rectangle: boolean };

const exactRoot = (n: number): ExactSpec => {
  const { k, m } = simplifyRoot(n);
  return surdSpec(0, k, m);
};
const rootLatex = (n: number) => {
  const { k, m } = simplifyRoot(n);
  return m === 1 ? `${k}` : surdLatex(0, k, m);
};
/** A surd that needs simplifying: a square factor, not a square. */
const simplifiable = (n: number) => {
  const { k, m } = simplifyRoot(n);
  return k > 1 && m > 1;
};

/** A part asking for a length by Pythagoras: M1 for its square, A1 for the simplified surd. */
function lengthPart(id: string, label: string, stem: string, side: string, squared: number, sum: string, errors: Array<{ match: ExactSpec; feedback: string }>): QuestionPart {
  const { k, m } = simplifyRoot(squared);
  const answer = exactRoot(squared);
  return {
    id,
    label,
    stem,
    boxes: [
      { id: "squared", label: `Working: \\(${side}^{2} =\\)`, answer: { type: "number", value: squared } },
      { id: "length", label: `\\(${side} =\\)`, answer, commonErrors: errors.filter((e) => e.match.value !== answer.value) }
    ],
    rule: { kind: "final", final: "length", marks: 2, method: [{ box: "squared", marks: 1 }] },
    markScheme: [`M1 for \\(${side}^{2} = ${sum} = ${squared}\\)`, `A1 for \\(${surdLatex(0, k, m)}\\) cao (simplified surd)`],
    explanation: `By Pythagoras, \\(${side}^{2} = ${sum} = ${squared}\\). So \\(${side} = \\sqrt{${squared}} = \\sqrt{${k * k} \\times ${m}} = ${surdLatex(0, k, m)}\\) cm.`
  };
}

/** CD ÷ AD = r / (k√m) = r√m / (km), reduced: rationalising the denominator (spec 1E). */
function ratioPart(r: number, k: number, m: number): QuestionPart {
  const g = gcd(r, k * m);
  const [top, bottom] = [r / g, (k * m) / g];
  const latex = bottom === 1 ? surdLatex(0, top, m) : `\\frac{${surdLatex(0, top, m)}}{${bottom}}`;
  const surd = top === 1 ? `√${m}` : `${top}√${m}`;
  const value = bottom === 1 ? surd : `${surd}/${bottom}`;
  return {
    id: "d",
    label: "(d)",
    stem: "Find the exact value of \\(\\frac{CD}{AD}\\). Give your answer with a rational denominator.",
    boxes: [
      { id: "fraction", label: "Working: \\(\\frac{CD}{AD}\\) as a fraction", answer: { type: "exact", value: `${r}/(${k}√${m})` } },
      {
        id: "ratio",
        answer: { type: "exact", value, rationalised: true, simplestSurd: true },
        commonErrors: [{ match: { type: "exact", value: `${r}/(${k}√${m})` }, feedback: `There's still a surd in the denominator: multiply the top and the bottom by \\(\\sqrt{${m}}\\).` }]
      }
    ],
    rule: { kind: "final", final: "ratio", marks: 2, method: [{ box: "fraction", marks: 1 }] },
    markScheme: [`M1 for \\(\\frac{CD}{AD} = \\frac{${r}}{${surdLatex(0, k, m)}}\\) (any correct form)`, `A1 for \\(${latex}\\) oe with a rational denominator, e.g. \\(\\frac{${r}\\sqrt{${m}}}{${k * m}}\\)`],
    explanation: `\\(\\frac{CD}{AD} = \\frac{${r}}{${surdLatex(0, k, m)}}\\). Multiply the top and the bottom by \\(\\sqrt{${m}}\\): \\(\\frac{${r}\\sqrt{${m}}}{${k * m}}${g > 1 ? ` = ${latex}` : ""}\\).`
  };
}

export default defineTemplate<Params>({
  id: "mb2-indices-and-surds-exact-lengths",
  subject: "maths-b",
  paper: 2,
  topic: "indices-and-surds",
  specRefs: ["1D", "1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS8: exact lengths from Pythagoras as simplified surds; perimeter as a + b√c",
  pick: (rng, difficulty) => ({
    p: rng.int(difficulty === "medium" ? 5 : 2, difficulty === "medium" ? 20 : 15),
    q: rng.int(2, 15),
    r: rng.int(2, 12),
    rectangle: rng.bool()
  }),
  accept: ({ p, q, r }, difficulty) => {
    if (difficulty === "easy") return p < q && simplifiable(p * p + q * q);
    if (difficulty === "medium") return q < p && simplifiable(p * p - q * q);
    // hard: AC a surd that simplifies or not, AD one that simplifies
    return p !== q && !Number.isInteger(Math.sqrt(p * p + q * q)) && simplifiable(p * p + q * q + r * r);
  },
  build: ({ p, q, r, rectangle }, difficulty) => {
    if (difficulty === "easy") {
      const squared = p * p + q * q;
      return {
        stem: rectangle
          ? `\\(ABCD\\) is a rectangle.\n\\(AB = ${p}\\) cm and \\(BC = ${q}\\) cm.\n\\(AC\\) is a diagonal of the rectangle.`
          : `Triangle \\(ABC\\) has a right angle at \\(B\\).\n\\(AB = ${p}\\) cm and \\(BC = ${q}\\) cm.`,
        parts: [
          lengthPart(
            "a",
            "",
            "Find the exact length of \\(AC\\). Give your answer as a surd in its simplest form.",
            "AC",
            squared,
            `${p}^{2} + ${q}^{2}`,
            [{ match: { type: "exact", value: `${p + q}` }, feedback: `\\(AC\\) isn't \\(AB + BC\\): use Pythagoras, \\(AC^{2} = AB^{2} + BC^{2}\\).` }]
          )
        ]
      };
    }

    if (difficulty === "medium") {
      const squared = p * p - q * q;
      const { k, m } = simplifyRoot(squared);
      const perimeter = surdSpec(p + q, k, m);
      return {
        stem: `Triangle \\(PQR\\) has a right angle at \\(Q\\).\n\\(PR = ${p}\\) cm and \\(PQ = ${q}\\) cm.`,
        parts: [
          lengthPart(
            "a",
            "(a)",
            "Find the exact length of \\(QR\\). Give your answer as a surd in its simplest form.",
            "QR",
            squared,
            `${p}^{2} - ${q}^{2}`,
            [{ match: exactRoot(p * p + q * q), feedback: `\\(PR\\) is the hypotenuse, so subtract: \\(QR^{2} = PR^{2} - PQ^{2}\\).` }]
          ),
          {
            id: "b",
            label: "(b)",
            stem: `Find the exact perimeter of the triangle. Give your answer in the form \\(a + b\\sqrt{${m}}\\), where \\(a\\) and \\(b\\) are integers.`,
            boxes: [{ id: "perimeter", label: "Perimeter =", answer: perimeter }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(${surdLatex(p + q, k, m)}\\) cao`],
            explanation: `Add the three sides: \\(${p} + ${q} + ${surdLatex(0, k, m)} = ${surdLatex(p + q, k, m)}\\) cm. The surd can't be added to the whole numbers.`
          }
        ]
      };
    }

    // hard: quadrilateral ABCD with right angles at B (triangle ABC) and C (triangle ACD)
    const ac2 = p * p + q * q;
    const ad2 = ac2 + r * r;
    const { k, m } = simplifyRoot(ad2);
    return {
      stem: `\\(ABCD\\) is a quadrilateral.\nAngle \\(ABC = 90^{\\circ}\\) and angle \\(ACD = 90^{\\circ}\\).\n\\(AB = ${p}\\) cm, \\(BC = ${q}\\) cm and \\(CD = ${r}\\) cm.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the exact length of \\(AC\\).",
          boxes: [{ id: "ac", label: "\\(AC\\) =", answer: { type: "exact", value: `√${ac2}` } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(\\sqrt{${ac2}}\\)${simplifyRoot(ac2).k > 1 ? ` or \\(${rootLatex(ac2)}\\)` : ""} (any exact form)`],
          explanation: `In triangle \\(ABC\\): \\(AC^{2} = ${p}^{2} + ${q}^{2} = ${ac2}\\), so \\(AC = ${rootLatex(ac2)}\\) cm.`
        },
        lengthPart(
          "b",
          "(b)",
          "Find the exact length of \\(AD\\). Give your answer as a surd in its simplest form.",
          "AD",
          ad2,
          `${ac2} + ${r}^{2}`,
          ac2 > r * r ? [{ match: { type: "exact", value: `√${ac2 - r * r}` }, feedback: "\\(AD\\) is the hypotenuse of triangle \\(ACD\\): add the squares of \\(AC\\) and \\(CD\\)." }] : []
        ),
        {
          id: "c",
          label: "(c)",
          stem: `Find the exact perimeter of \\(ABCD\\). Give your answer in the form \\(a + b\\sqrt{${m}}\\), where \\(a\\) and \\(b\\) are integers.`,
          boxes: [{ id: "perimeter", label: "Perimeter =", answer: surdSpec(p + q + r, k, m) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${surdLatex(p + q + r, k, m)}\\) cao`],
          explanation: `The perimeter is \\(AB + BC + CD + DA\\) (not \\(AC\\), which is inside): \\(${p} + ${q} + ${r} + ${surdLatex(0, k, m)} = ${surdLatex(p + q + r, k, m)}\\) cm.`
        },
        ratioPart(r, k, m)
      ]
    };
  }
});
