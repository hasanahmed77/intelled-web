// SC1: the cosine rule for a side or an angle (pattern catalogue: sine-and-cosine-rules.md).
// Spec: 1J Sine and cosine rules.
import { defineTemplate } from "@/features/content/template";
import { Q, dp, exactQ, fracLatex, sf, type Pattern } from "../../../lib/common";

/** easy: side BC from AB, AC and angle A (degrees). medium: angle A from three sides (degrees, 1 dp). hard: largest angle from sides in a ratio (radians, 3 sf). */
type Params = { b: number; c: number; a: number; A: number };

const RAD = Math.PI / 180;
const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { b: rng.int(4, 15), c: rng.int(4, 15), a: 0, A: rng.int(25, 140) };
    if (difficulty === "medium") return { b: rng.int(4, 15), c: rng.int(4, 15), a: rng.int(4, 18), A: 0 };
    return { b: rng.int(2, 9), c: rng.int(2, 9), a: rng.int(3, 12), A: 0 };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.b !== v.c;
    const { a, b, c } = v;
    if (a >= b + c || b >= a + c || c >= a + b) return false;
    if (a === b || a === c || b === c) return false;
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    if (Math.abs(cosA) < 0.05) return false; // keep away from right angles
    if (difficulty === "hard") return a > b && a > c && gcd(gcd(a, b), c) === 1 && cosA < 0;
    return true;
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    if (difficulty === "easy") {
      const a2 = v.b * v.b + v.c * v.c - 2 * v.b * v.c * Math.cos(v.A * RAD);
      const a = Math.sqrt(a2);
      return {
        stem: `In triangle \\(ABC\\), \\(AB = ${v.c}\\) cm, \\(AC = ${v.b}\\) cm and angle \\(BAC = ${v.A}${deg}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the length of \\(BC\\), giving your answer to 3 significant figures.",
            boxes: [
              { id: "a2", label: "\\(BC^{2} =\\)", answer: sf(a2, 3) },
              { id: "a", label: "\\(BC =\\)", answer: sf(a, 3), commonErrors: a2 > 10 ? [{ match: sf(a2, 3), feedback: "That is \\(BC^{2}\\): take the square root." }] : [] }
            ],
            rule: { kind: "final", final: "a", marks: 2, method: [{ box: "a2", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(BC^{2} = ${v.c}^{2} + ${v.b}^{2} - 2 \\times ${v.c} \\times ${v.b} \\cos ${v.A}${deg}\\) (\\(= ${sf(a2, 3).value}\\))`, `A1 (2 in all) for \\(BC = ${sf(a, 3).value}\\) cm`],
            explanation: `Cosine rule: \\(BC^{2} = ${v.c}^{2} + ${v.b}^{2} - 2 \\times ${v.c} \\times ${v.b} \\cos ${v.A}${deg} = ${a2.toFixed(3)}\\), so \\(BC = ${a.toFixed(4)}\\ldots = ${sf(a, 3).value}\\) cm.`
          }
        ]
      };
    }
    const { a, b, c } = v;
    const num = b * b + c * c - a * a, den = 2 * b * c;
    const cosA: [number, number] = [num, den];
    const A = Math.acos(num / den);
    const hard = difficulty === "hard";
    const ans = hard ? sf(A, 3) : dp(A / RAD, 1);
    const wrong = hard ? sf(A / RAD, 3) : dp(Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - c * c) / (2 * a * b)))) / RAD, 1);
    return {
      stem: hard
        ? `The sides of triangle \\(ABC\\) are in the ratio \\(BC : CA : AB = ${a} : ${b} : ${c}\\).`
        : `In triangle \\(ABC\\), \\(BC = ${a}\\) cm, \\(CA = ${b}\\) cm and \\(AB = ${c}\\) cm.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: hard ? "Work out the triangle's largest angle in radians, correct to 3 significant figures." : "Find the size of angle \\(BAC\\), in degrees to 1 decimal place.",
          boxes: [
            { id: "cos", label: "\\(\\cos BAC =\\) (exact)", answer: exactQ(Q(cosA[0], cosA[1])) },
            { id: "angle", label: hard ? "Largest angle (radians):" : "Angle \\(BAC\\) (degrees):", answer: ans, commonErrors: wrong.value !== ans.value ? [{ match: wrong, feedback: hard ? "The question asks for radians." : "That is a different angle: angle \\(BAC\\) is opposite \\(BC\\)." }] : [] }
          ],
          rule: { kind: "final", final: "angle", marks: 3, method: [{ box: "cos", marks: 2 }] },
          markScheme: [
            ...(hard ? ["B1 (on the paper) for using \\(k\\) times each number, or the numbers themselves: the angles don't depend on \\(k\\); the largest angle is opposite the longest side, \\(BC\\)"] : []),
            `M1 A1 (2 marks) for \\(\\cos BAC = \\frac{${b}^{2} + ${c}^{2} - ${a}^{2}}{2 \\times ${b} \\times ${c}} = ${fracLatex(cosA[0], cosA[1])}\\)`,
            `A1 (3 in all) for ${hard ? `\\(${ans.value}\\) radians` : `\\(${ans.value}${deg}\\)`}`
          ],
          explanation: `${hard ? "The largest angle is opposite the longest side, so it is angle \\(BAC\\). Scaling the sides doesn't change the angles, so use the numbers themselves. " : ""}Cosine rule: \\(\\cos BAC = \\frac{${b}^{2} + ${c}^{2} - ${a}^{2}}{2 \\times ${b} \\times ${c}} = ${fracLatex(cosA[0], cosA[1])}\\), so angle \\(BAC = ${hard ? `${A.toFixed(5)}\\ldots = ${ans.value}` : `${(A / RAD).toFixed(3)}\\ldots = ${ans.value}${deg}`}\\)${hard ? " radians" : ""}.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-sine-cosine-cosine-rule",
  subject: "ial-maths",
  paper: 1,
  topic: "sine-and-cosine-rules",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC1: the cosine rule for a side or an angle",
  ...pattern
});
