// AP1, AP2, AP6: angles of regular polygons; symmetry (pattern catalogue: angles-and-polygons.md).
// Easy: a regular n-gon: the exterior angle (B1), the interior angle (B1), the order of rotational
// symmetry (B1).
// Medium: the interior angle of a regular polygon is given: the number of sides (M1 exterior
// angle, A1), the sum of its interior angles (B1).
// Hard: regular polygons with x + d and x sides; the exterior angle of the second is g° more than
// the first's: the exterior angle of the first in terms of x (B1), a quadratic in x (M1 A1), the
// number of sides of the first (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";

type Params = { n: number; d: number; m: number; v: number; a: number; b: number };

/** Numbers of sides with a whole-number exterior angle (and not too many). */
const NICE = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90];
/** Polygons that can sit side by side at a vertex. */
const SMALL = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
const interior = (n: number) => 180 - 360 / n;

export default defineTemplate<Params>({
  id: "mb1-angles-and-polygons-regular",
  subject: "maths-b",
  paper: 1,
  topic: "angles-and-polygons",
  specRefs: ["6C", "6D", "6E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP1, AP2: exterior and interior angles of regular polygons; the number of sides; an algebraic pair of polygons",
  pick: (rng, difficulty) => {
    const v = rng.int(0, 1);
    return { n: v === 1 && difficulty !== "hard" ? rng.pick(SMALL) : rng.pick(NICE), d: rng.int(1, 6), m: rng.pick(SMALL), v, a: rng.int(1, 17), b: rng.pick([1, 2]) };
  },
  accept: ({ n, d, m, v, a, b }, difficulty) => {
    if (v === 1 && difficulty !== "hard") return n !== m && (difficulty === "medium" || n < m) && 360 - interior(n) - interior(m) < 180;
    if (v === 1) return b === 1 || a % 2 === 1;
    if (difficulty !== "hard") return true;
    // polygons with x + d and x sides, x = n: g = 360/x − 360/(x + d) must be whole
    const g = 360 / n - 360 / (n + d);
    return n >= 6 && n <= 40 && Number.isInteger(g) && g > 0;
  },
  build: ({ n, d, m, v, a, b }, difficulty) => {
    const ext = 360 / n;
    const int = 180 - ext;
    const parts: QuestionPart[] = [];
    let stem: string;
    if (v === 1 && difficulty !== "hard") {
      // regular n- and m-gons share the side AB without overlapping; the angle left at A
      const gap = 360 - interior(n) - interior(m);
      const sides = (k: number) => (k === 3 ? "an equilateral triangle" : k === 4 ? "a square" : `a regular ${k}-sided polygon`);
      if (difficulty === "easy") {
        stem = `${sides(n)[0].toUpperCase()}${sides(n).slice(1)} and ${sides(m)} are joined along a common side \\(AB\\). They do not overlap.`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the size of the angle at \\(A\\) that is outside both shapes.",
          boxes: [
            { id: "i", label: `Working: the interior angle of the ${m}-sided shape`, answer: { type: "number", value: interior(m) } },
            { id: "x", label: "Angle:", answer: { type: "number", value: gap } }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "i", marks: 1 }] },
          markScheme: [`M1 for an interior angle, ${interior(n)} or ${interior(m)}`, `M1 for \\(360 - ${interior(n)} - ${interior(m)}\\)`, `A1 for ${gap}`],
          explanation: `Interior angles: \\(180 - \\frac{360}{${n}} = ${interior(n)}^{\\circ}\\) and \\(180 - \\frac{360}{${m}} = ${interior(m)}^{\\circ}\\)\nAngles around \\(A\\) add up to \\(360^{\\circ}\\): \\(360 - ${interior(n)} - ${interior(m)} = ${gap}^{\\circ}\\)`
        });
      } else {
        stem = `${sides(n)[0].toUpperCase()}${sides(n).slice(1)} and a regular polygon \\(R\\) are joined along a common side \\(AB\\). They do not overlap.\nThe angle at \\(A\\) outside both shapes is \\(${gap}^{\\circ}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the number of sides of \\(R\\)",
          boxes: [
            { id: "i", label: "Working: the interior angle of \\(R\\)", answer: { type: "number", value: interior(m) } },
            { id: "n", label: "Number of sides:", answer: { type: "number", value: m } }
          ],
          rule: { kind: "final", final: "n", marks: 3, method: [{ box: "i", marks: 2 }] },
          markScheme: [`M1 for the interior angle ${interior(n)}`, `M1 for \\(360 - ${interior(n)} - ${gap} = ${interior(m)}\\)`, `A1 for ${m}`],
          explanation: `The first shape's interior angle is \\(${interior(n)}^{\\circ}\\)\nSo the interior angle of \\(R\\) is \\(360 - ${interior(n)} - ${gap} = ${interior(m)}^{\\circ}\\)\nIts exterior angle is \\(${180 - interior(m)}^{\\circ}\\), so \\(R\\) has \\(360 \\div ${180 - interior(m)} = ${m}\\) sides.`
        });
      }
      return { stem, parts };
    }
    if (v === 1) {
      // interior : exterior = a : b → n = 2(a + b)/b
      const k = (2 * (a + b)) / b;
      const e = 360 / k;
      stem = `For a regular polygon, the ratio interior angle : exterior angle is \\(${a} : ${b}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the size of each exterior angle.",
          boxes: [{ id: "ext", label: "", answer: { type: "number", value: e } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(180 \\div (${a} + ${b}) \\times ${b}\\) (interior + exterior = 180)`, `A1 for ${e}`],
          explanation: `Interior + exterior \\(= 180^{\\circ}\\), shared in the ratio \\(${a} : ${b}\\)\nExterior \\(= \\frac{${b}}{${a + b}} \\times 180 = ${e}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the number of sides of the polygon.",
          boxes: [{ id: "n", label: "", answer: { type: "number", value: k } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${k} (ft their exterior angle)`],
          explanation: `\\(360 \\div ${e} = ${k}\\) sides`
        }
      );
      return { stem, parts };
    }
    if (difficulty === "easy") {
      stem = `A regular polygon has ${n} sides.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the size of each exterior angle.",
          boxes: [{ id: "ext", label: "", answer: { type: "number", value: ext } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${ext}`],
          explanation: `The exterior angles add up to \\(360^{\\circ}\\): \\(360 \\div ${n} = ${ext}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the size of each interior angle.",
          boxes: [{ id: "int", label: "", answer: { type: "number", value: int }, commonErrors: [{ match: { type: "number", value: ext }, feedback: "That is the exterior angle; the interior angle is 180° minus it." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${int}`],
          explanation: `Interior + exterior = \\(180^{\\circ}\\): \\(180 - ${ext} = ${int}^{\\circ}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Write down the order of rotational symmetry of the polygon.",
          boxes: [{ id: "sym", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${n}`],
          explanation: `A regular polygon with ${n} sides looks the same in ${n} positions as it turns: order ${n}.`
        }
      );
    } else if (difficulty === "medium") {
      const sum = (n - 2) * 180;
      stem = `Each interior angle of a regular polygon is \\(${int}^{\\circ}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the number of sides of the polygon.",
          boxes: [{ id: "n", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the exterior angle \\(180 - ${int} = ${ext}\\)`, `A1 for ${n}`],
          explanation: `Each exterior angle is \\(180 - ${int} = ${ext}^{\\circ}\\)\nNumber of sides \\(= 360 \\div ${ext} = ${n}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the sum of the interior angles of the polygon.",
          boxes: [{ id: "sum", label: "", answer: { type: "number", value: sum } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${sum}`],
          explanation: `\\((${n} - 2) \\times 180 = ${sum}^{\\circ}\\) (or \\(${n} \\times ${int}\\))`
        }
      );
    } else {
      // P has x + d sides, Q has x sides; ext(Q) − ext(P) = g → 360/x − 360/(x + d) = g → g x² + g d x − 360 d = 0
      const g = 360 / n - 360 / (n + d);
      // divide the quadratic by the common factor of its coefficients
      const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
      const f = gcd(gcd(g, g * d), 360 * d);
      const quad = [g / f, (g * d) / f, (-360 * d) / f];
      stem = `A regular polygon \\(P\\) has \\((x + ${d})\\) sides.\nA regular polygon \\(Q\\) has \\(x\\) sides.\nEach exterior angle of \\(Q\\) is \\(${g}^{\\circ}\\) more than each exterior angle of \\(P\\).`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down an expression, in terms of \\(x\\), for the size in degrees of each exterior angle of \\(P\\)",
          boxes: [{ id: "ext", label: "", answer: { type: "expression", value: `360/(x + ${d})`, variables: ["x"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(\\frac{360}{x + ${d}}\\)`],
          explanation: `The exterior angles of \\(P\\) add up to \\(360^{\\circ}\\) and there are \\(x + ${d}\\) of them: \\(\\frac{360}{x + ${d}}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find a quadratic equation in \\(x\\), with whole-number coefficients, and solve it to find the number of sides of \\(Q\\)",
          boxes: [
            { id: "q", label: "Working: the quadratic equation", answer: { type: "equation", value: `${quad[0]}*x^2 + ${quad[1]}*x + ${quad[2]} = 0`, variables: ["x"] } },
            { id: "n", label: "Number of sides of \\(Q\\):", answer: { type: "number", value: n } }
          ],
          rule: { kind: "final", final: "n", marks: 3, method: [{ box: "q", marks: 2 }] },
          markScheme: [`M1 for \\(\\frac{360}{x} - \\frac{360}{x + ${d}} = ${g}\\)`, `M1 for \\(${polyLatex(quad)} = 0\\) (oe)`, `A1 for ${n}`],
          explanation: `\\(\\frac{360}{x} - \\frac{360}{x + ${d}} = ${g}\\)\nMultiply by \\(x(x + ${d})\\): \\(360(x + ${d}) - 360x = ${g}x(x + ${d})\\), so \\(${360 * d} = ${g}x^{2} + ${g * d}x\\)\n\\(${polyLatex(quad)} = 0\\)\nThe positive solution is \\(x = ${n}\\), so \\(Q\\) has ${n} sides.`
        }
      );
    }
    return { stem, parts };
  }
});
