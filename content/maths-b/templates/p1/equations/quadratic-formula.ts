// EQ5: quadratics that don't factorise: by the formula (3 s.f.) or by completing the square (exact)
// (pattern catalogue: equations.md; from the specification and the "solve their 3-term quadratic"
// marking in Nov 2024 P2 Q8 and May 2026 P2 Q6).
// Easy: x² + bx + c = 0; Medium: ax² + bx + c = 0 with a > 1. M1 b² − 4ac (working box), M1 A1 both
// solutions to 3 s.f. (a correct pair gets all 3).
// Hard: (a) x² + bx + c in the form (x + p)² + q: B1 p, B1 q. (b) hence solve exactly: M1 (x + p)² = −q,
// A1 −p ± √(−q).
import { defineTemplate } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";

type Params = { a: number; b: number; c: number };

const squareFree = (n: number) => {
  for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false;
  return true;
};
const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
const sf3 = (v: number) => Number(v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb1-equations-quadratic-formula",
  subject: "maths-b",
  paper: 1,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ5: solve a quadratic by the formula or by completing the square",
  pick: (rng, difficulty) => ({
    a: difficulty === "medium" ? rng.int(2, 5) : 1,
    b: difficulty === "hard" ? 2 * rng.int(-6, 6) : rng.int(-9, 9),
    c: rng.int(-12, 12)
  }),
  accept: ({ a, b, c }, difficulty) => {
    if (b === 0 || c === 0) return false;
    const disc = b * b - 4 * a * c;
    if (disc <= 0 || isSquare(disc)) return false;
    if (difficulty === "hard") {
      const n = disc / 4; // = p² − c
      return squareFree(n) && n > 1;
    }
    // both solutions non-zero to 3 s.f.
    const r = Math.sqrt(disc);
    return [(-b - r) / (2 * a), (-b + r) / (2 * a)].every((x) => Math.abs(x) >= 0.1);
  },
  build: ({ a, b, c }, difficulty) => {
    const q = polyLatex([a, b, c]);
    const disc = b * b - 4 * a * c;
    if (difficulty !== "hard") {
      const r = Math.sqrt(disc);
      const xs = [(-b - r) / (2 * a), (-b + r) / (2 * a)];
      const shown = xs.map(sf3);
      const wrongDisc = -b * b - 4 * a * c; // −b² instead of (−b)²
      return {
        stem: `Solve \\(${q} = 0\\)\nGive your solutions correct to 3 significant figures.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              {
                id: "disc",
                label: "Working: the value of \\(b^{2} - 4ac\\)",
                answer: { type: "number", value: disc },
                commonErrors: wrongDisc !== disc ? [{ match: { type: "number", value: wrongDisc }, feedback: `\\(b^{2} = (${b})^{2} = ${b * b}\\): always positive.` }] : undefined
              },
              { id: "ans", label: "\\(x =\\)", answer: { type: "set", items: xs.map((x) => ({ type: "number" as const, value: x, accuracy: { kind: "sf" as const, sf: 3 } })) } }
            ],
            rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "disc", marks: 1 }] },
            markScheme: [
              `M1 for \\(b^{2} - 4ac = ${disc}\\) (a correct substitution into the formula)`,
              `M1 A1 for \\(x = ${shown[0]}, \\ ${shown[1]}\\) (both marks for both solutions)`
            ],
            explanation:
              `Use the formula with \\(a = ${a}\\), \\(b = ${b}\\), \\(c = ${c}\\):\n` +
              `\\(x = \\frac{${-b} \\pm \\sqrt{(${b})^{2} - 4 \\times ${a} \\times (${c})}}{2 \\times ${a}} = \\frac{${-b} \\pm \\sqrt{${disc}}}{${2 * a}}\\)\n` +
              `\\(x = ${shown[0]}\\) or \\(x = ${shown[1]}\\) (3 s.f.)`
          }
        ]
      };
    }
    const p = b / 2;
    const qq = c - p * p;
    const sq = `(x${p < 0 ? ` - ${-p}` : ` + ${p}`})^{2}`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Write \\(${q}\\) in the form \\((x + p)^{2} + q\\), where \\(p\\) and \\(q\\) are integers.`,
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: { type: "number", value: p } },
            { id: "q", label: "\\(q =\\)", answer: { type: "number", value: qq }, commonErrors: c + p * p !== qq ? [{ match: { type: "number", value: c + p * p }, feedback: `\\(${sq}\\) expands to \\(x^{2}${b < 0 ? ` - ${-b}` : ` + ${b}`}x + ${p * p}\\), so subtract ${p * p}: \\(q = ${c} - ${p * p} = ${qq}\\).` }] : undefined }
          ],
          rule: { kind: "each", marks: { p: 1, q: 1 } },
          markScheme: [`B1 for \\(p = ${p}\\)`, `B1 for \\(q = ${qq}\\)`],
          explanation: `Half of \\(${b}\\) is \\(${p}\\):\n\\(${q} = ${sq} - ${p * p}${c < 0 ? ` - ${-c}` : ` + ${c}`} = ${sq} ${qq < 0 ? `- ${-qq}` : `+ ${qq}`}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Hence solve \\(${q} = 0\\)\nGive your solutions in the form \\(a \\pm \\sqrt{b}\\).`,
          boxes: [
            { id: "sq", label: `Working: \\(${sq} =\\)`, answer: { type: "number", value: -qq } },
            {
              id: "ans",
              label: "\\(x =\\)",
              answer: {
                type: "set",
                items: [
                  { type: "exact", value: `${-p} - sqrt(${-qq})`, simplestSurd: true },
                  { type: "exact", value: `${-p} + sqrt(${-qq})`, simplestSurd: true }
                ]
              }
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "sq", marks: 1 }] },
          markScheme: [`M1 for \\(${sq} = ${-qq}\\)`, `A1 for \\(x = ${-p} \\pm \\sqrt{${-qq}}\\)`],
          explanation: `\\(${sq} ${qq < 0 ? `- ${-qq}` : `+ ${qq}`} = 0\\), so \\(${sq} = ${-qq}\\)\n\\(x${p < 0 ? ` - ${-p}` : ` + ${p}`} = \\pm\\sqrt{${-qq}}\\)\n\\(x = ${-p} + \\sqrt{${-qq}}\\) or \\(x = ${-p} - \\sqrt{${-qq}}\\)`
        }
      ]
    };
  }
});
