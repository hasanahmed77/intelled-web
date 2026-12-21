// SC2: the sine rule, including the ambiguous case (pattern catalogue: sine-and-cosine-rules.md).
// Spec: 1J Sine and cosine rules.
import { defineTemplate } from "@/features/content/template";
import { dp, sf, type Pattern } from "../../../lib/common";

/**
 * easy: side from two angles and a side (degrees, 3 sf).
 * medium: an angle in radians from two sides and a non-included angle, with no second answer (3 sf).
 * hard: the ambiguous case: both possible angles (degrees, 1 dp).
 */
type Params = { A: number; B: number; a: number; b: number };

const RAD = Math.PI / 180;

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { A: rng.int(30, 100), B: rng.int(25, 70), a: rng.int(5, 20), b: 0 };
    if (difficulty === "medium") return { A: 0, B: Number((rng.int(5, 20) / 10).toFixed(1)), a: rng.int(4, 12), b: rng.int(6, 16) };
    return { A: 0, B: rng.int(25, 60), a: rng.int(8, 16), b: rng.int(5, 14) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.A + v.B < 160 && Math.abs(v.A - v.B) >= 8 && v.A + 2 * v.B !== 180 && Math.abs(v.A + v.B - 180 + v.A) > 0;
    // a opposite A (unknown), b opposite B (given). sin A = a sin B / b
    const Brad = difficulty === "medium" ? v.B : v.B * RAD;
    const s = (v.a * Math.sin(Brad)) / v.b;
    if (s >= 0.97 || s <= 0.1) return false;
    const A1 = Math.asin(s);
    if (difficulty === "medium") return v.a < v.b && Brad + A1 < Math.PI - 0.1; // a < b: A < B, one answer
    return v.a > v.b && Math.PI - A1 + Brad < Math.PI - 0.1 && Math.abs(A1 - Math.PI / 2) > 0.15;
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    if (difficulty === "easy") {
      const C = 180 - v.A - v.B;
      // BC = a opposite A; find AC = b opposite B
      const b = (v.a * Math.sin(v.B * RAD)) / Math.sin(v.A * RAD);
      const wrong = (v.a * Math.sin(v.A * RAD)) / Math.sin(v.B * RAD);
      return {
        stem: `In triangle \\(ABC\\), angle \\(BAC = ${v.A}${deg}\\), angle \\(ABC = ${v.B}${deg}\\) and \\(BC = ${v.a}\\) cm.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the length of \\(AC\\), giving your answer to 3 significant figures.",
            boxes: [{ id: "b", label: "\\(AC =\\)", answer: sf(b, 3), commonErrors: [{ match: sf(wrong, 3), feedback: "Each side goes with the sine of the angle opposite it: \\(AC\\) is opposite angle \\(B\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(\\frac{AC}{\\sin ${v.B}${deg}} = \\frac{${v.a}}{\\sin ${v.A}${deg}}\\)`, `A1 (2 marks) for \\(AC = ${sf(b, 3).value}\\) cm`],
            explanation: `\\(AC\\) is opposite angle \\(B\\) and \\(BC\\) is opposite angle \\(A\\). Sine rule: \\(AC = \\frac{${v.a} \\sin ${v.B}${deg}}{\\sin ${v.A}${deg}} = ${b.toFixed(4)}\\ldots = ${sf(b, 3).value}\\) cm. (Angle \\(C = ${C}${deg}\\) isn't needed.)`
          }
        ]
      };
    }
    const medium = difficulty === "medium";
    const Brad = medium ? v.B : v.B * RAD;
    const s = (v.a * Math.sin(Brad)) / v.b;
    const A1 = Math.asin(s);
    const BL = medium ? `${v.B}` : `${v.B}${deg}`;
    if (medium) {
      const ans = sf(A1, 3);
      return {
        stem: `In triangle \\(ABC\\), \\(BC = ${v.a}\\) cm, \\(AC = ${v.b}\\) cm and angle \\(ABC = ${v.B}\\) radians.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the size of angle \\(BAC\\), in radians to 3 significant figures.",
            boxes: [
              { id: "s", label: "\\(\\sin BAC =\\) (3 s.f.)", answer: sf(s, 3) },
              { id: "angle", label: "Angle \\(BAC\\) (radians):", answer: ans, commonErrors: [{ match: sf(A1 / RAD, 3), feedback: "Give the angle in radians, as the question asks." }] }
            ],
            rule: { kind: "final", final: "angle", marks: 3, method: [{ box: "s", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(\\sin BAC = \\frac{${v.a} \\sin ${v.B}}{${v.b}} = ${sf(s, 3).value}\\)`, `M1 A1 (3 in all) for \\(${ans.value}\\) radians`],
            explanation: `Sine rule: \\(\\frac{\\sin BAC}{${v.a}} = \\frac{\\sin ${v.B}}{${v.b}}\\), so \\(\\sin BAC = ${s.toFixed(4)}\\ldots\\) (calculator in radians). \\(BC < AC\\), so angle \\(BAC\\) is smaller than angle \\(ABC\\) and must be acute: angle \\(BAC = ${ans.value}\\) radians.`
          }
        ]
      };
    }
    const acute = dp(A1 / RAD, 1);
    const obtuse = dp(180 - A1 / RAD, 1);
    return {
      stem: `In triangle \\(ABC\\), \\(BC = ${v.a}\\) cm, \\(AC = ${v.b}\\) cm and angle \\(ABC = ${BL}\\). There are two possible triangles.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the two possible sizes of angle \\(BAC\\), in degrees to 1 decimal place.",
          boxes: [
            { id: "acute", label: "Acute angle \\(BAC\\):", answer: acute },
            { id: "obtuse", label: "Obtuse angle \\(BAC\\):", answer: obtuse }
          ],
          rule: { kind: "each", marks: { acute: 2, obtuse: 1 } },
          markScheme: [`M1 A1 (2 marks) for \\(\\sin BAC = \\frac{${v.a} \\sin ${BL}}{${v.b}}\\), angle \\(BAC = ${acute.value}${deg}\\)`, `B1 (1 mark) for \\(180${deg} - ${acute.value}${deg} = ${obtuse.value}${deg}\\)`],
          explanation: `Sine rule: \\(\\sin BAC = \\frac{${v.a} \\sin ${BL}}{${v.b}} = ${s.toFixed(4)}\\ldots\\), so angle \\(BAC = ${acute.value}${deg}\\). Sine is positive in the second quadrant too, so angle \\(BAC\\) could also be \\(180${deg} - ${(A1 / RAD).toFixed(2)}${deg} = ${obtuse.value}${deg}\\); both fit in a triangle with angle \\(B = ${BL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-sine-cosine-sine-rule",
  subject: "ial-maths",
  paper: 1,
  topic: "sine-and-cosine-rules",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC2: the sine rule, including the ambiguous case",
  ...pattern
});
