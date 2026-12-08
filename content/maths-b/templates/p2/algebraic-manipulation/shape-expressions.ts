// AM5: expressions from a shape (pattern catalogue: algebraic-manipulation.md; written for Paper 2
// from spec 3A and 3C). Each expand-and-simplify part is M1 (a working box) and A1, as in Pearson's
// perimeter and area questions. Easy: a rectangle's perimeter and area. Medium: a frame round a
// picture (difference of areas), then factorise it. Hard: a cuboid's volume and surface area.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { add, bracket, gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";

type Params = { a: number; b: number; c: number; d: number; w: number; p: number };

const ex = (value: string, form: ExpressionSpec["form"] = "any"): ExpressionSpec => ({ type: "expression", value, variables: ["x"], form });
const pv = (p: Poly) => polyValue(p, "x");
const pl = (p: Poly) => polyLatex(p, "x");
/** LaTeX to plain text for the marking engine. */
const plain = (latex: string) => latex.replace(/\{(-?\d+)\}/g, "$1");

export default defineTemplate<Params>({
  id: "mb2-algebraic-manipulation-shape-expressions",
  subject: "maths-b",
  paper: 2,
  topic: "algebraic-manipulation",
  specRefs: ["3A", "3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AM5: expressions for perimeter, area and volume of a shape with sides in x",
  pick: (rng) => ({
    a: rng.int(2, 6),
    b: rng.int(1, 9),
    c: rng.int(1, 4),
    d: rng.int(1, 9),
    w: rng.int(1, 4),
    p: rng.int(2, 9)
  }),
  accept: ({ a, b, c, d, p }, difficulty) => {
    if (difficulty === "easy") return a !== c && b !== d;
    if (difficulty === "medium") return true;
    return b !== d && b <= 6 && d <= 6;
  },
  build: ({ a, b, c, d, w, p }, difficulty) => {
    if (difficulty === "easy") {
      const perimeter: Poly = [2 * (a + c), 2 * (b + d)];
      const area = mul([a, b], [c, d]);
      const L = bracket(a, b);
      const W = bracket(c, d);
      return {
        stem: `The sides of a rectangle are \\(${pl([a, b])}\\) cm and \\(${pl([c, d])}\\) cm.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Write the perimeter as an expression in \\(x\\), as simply as you can.",
            boxes: [
              { id: "work", label: "Working: the four sides added", answer: ex(pv(perimeter)) },
              {
                id: "ans",
                label: "Perimeter (cm)",
                answer: ex(pv(perimeter), "expanded"),
                commonErrors: [{ match: ex(pv([a + c, b + d])), feedback: "That is only two of the sides: a rectangle has two lengths and two widths." }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for \\(2${L} + 2${W}\\) oe`, `A1 for \\(${pl(perimeter)}\\)`],
            explanation: `Perimeter \\(= 2${L} + 2${W} = ${pl([2 * a, 2 * b])} + ${pl([2 * c, 2 * d])} = ${pl(perimeter)}\\) cm.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Write the area, in cm², as an expression in \\(x\\) with no brackets, as simply as you can.",
            boxes: [
              { id: "work", label: "Working: your four terms, before collecting like terms", answer: ex(pv(area)) },
              {
                id: "ans",
                label: "Area (cm²)",
                answer: ex(pv(area), "expanded"),
                commonErrors: [{ match: ex(pv([a * c, 0, b * d])), feedback: "Multiply every term in one bracket by every term in the other: there are two \\(x\\) terms as well." }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for four correct terms of \\(${L}${W}\\)`, `A1 for \\(${pl(area)}\\)`],
            explanation: `Area \\(= ${L}${W} = ${pl([a * c, 0, 0])} + ${a * d}x + ${b * c}x + ${b * d} = ${pl(area)}\\).`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      // a picture x by (x + p), a frame of width w all round
      const cw = (c % 2) + 1; // the picture is x or 2x wide
      const wide = pl([cw, 0]);
      const outer = mul([cw, 2 * w], [1, p + 2 * w]);
      const inner: Poly = [cw, cw * p, 0];
      const frame = add(outer, inner, -1).slice(1); // the x² terms cancel
      const h = gcd(frame[0], frame[1]);
      const factorised = `${h}(${pl(frame.map((k) => k / h))})`;
      const narrow = add(mul([cw, w], [1, p + w]), inner, -1).slice(1); // the frame added on one side only
      const outerLatex = `${bracket(cw, 2 * w)}${bracket(1, p + 2 * w)}`;
      return {
        stem:
          `A rectangular photo is \\(${wide}\\) cm wide and \\(${pl([1, p])}\\) cm high.\n` +
          `A border ${w} cm wide goes all the way round the photo. The photo and its border make a larger rectangle.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find an expression for the area of the border, in cm². Simplify it.",
            boxes: [
              { id: "outer", label: "Working: the area of the larger rectangle", answer: ex(pv(outer)) },
              {
                id: "ans",
                label: "Area of the border (cm²)",
                answer: ex(pv(frame), "expanded"),
                commonErrors: [
                  { match: ex(pv(narrow)), feedback: `The border is on both sides, so the larger rectangle is ${2 * w} cm longer each way, not ${w} cm.` },
                  { match: ex(pv(outer)), feedback: "That is the area of the photo and border together: take away the area of the photo." }
                ]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "outer", marks: 1 }] },
            markScheme: [`M1 for the larger rectangle \\(${outerLatex}\\) or \\(${pl(outer)}\\)`, `A1 for \\(${pl(frame)}\\)`],
            explanation:
              `The larger rectangle is \\(${pl([cw, 2 * w])}\\) by \\(${pl([1, p + 2 * w])}\\): \\(${outerLatex} = ${pl(outer)}\\).\n` +
              `Take away the photo, \\(${wide}(x + ${p}) = ${pl(inner)}\\): the border is \\(${pl(outer)} - (${pl(inner)}) = ${pl(frame)}\\) cm².`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Factorise fully \\(${pl(frame)}\\)`,
            boxes: [
              {
                id: "ans",
                answer: ex(plain(factorised), "factorised"),
                commonErrors: [{ match: ex(h > 2 ? `2(${pv(frame.map((k) => k / 2))})` : pv(frame)), feedback: `Take out the highest common factor of ${frame[0]} and ${frame[1]}, which is ${h}.` }]
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(${factorised}\\)`],
            explanation: `The highest common factor of ${frame[0]} and ${frame[1]} is ${h}: \\(${pl(frame)} = ${factorised}\\).`
          }
        ]
      };
    }

    // a cuboid x by (x + b) by (x + d)
    const two = mul([1, b], [1, d]);
    const volume = mul([1, 0], two);
    const faces = add(add([1, b, 0], [1, d, 0]), two);
    const surface = mul([2], faces);
    return {
      stem: `A cuboid is \\(x\\) cm by \\(${pl([1, b])}\\) cm by \\(${pl([1, d])}\\) cm.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find an expression, in terms of \\(x\\), for the volume of the cuboid in cm³. Expand and simplify your answer.",
          boxes: [
            { id: "two", label: `Working: \\((x + ${b})(x + ${d})\\) multiplied out`, answer: ex(pv(two)) },
            {
              id: "ans",
              label: "Volume (cm³)",
              answer: ex(pv(volume), "expanded"),
              commonErrors: [{ match: ex(pv([3, b + d])), feedback: "Volume means multiply the three lengths, not add them." }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "two", marks: 1 }] },
          markScheme: [`M1 for two of the brackets multiplied out, e.g. \\(${pl(two)}\\)`, `A1 for \\(${pl(volume)}\\)`],
          explanation: `\\((x + ${b})(x + ${d}) = ${pl(two)}\\). Multiply by \\(x\\): the volume is \\(${pl(volume)}\\) cm³.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find an expression, in terms of \\(x\\), for the total surface area of the cuboid in cm². Expand and simplify your answer.",
          boxes: [
            { id: "work", label: "Working: the areas of three different faces added", answer: ex(pv(faces)) },
            {
              id: "ans",
              label: "Surface area (cm²)",
              answer: ex(pv(surface), "expanded"),
              commonErrors: [{ match: ex(pv(faces)), feedback: "A cuboid has six faces: two of each. Double the sum of the three different faces." }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
          markScheme: [`M1 for \\(x(x + ${b}) + x(x + ${d}) + (x + ${b})(x + ${d})\\) oe`, `A1 for \\(${pl(surface)}\\)`],
          explanation:
            `The three different faces are \\(x(x + ${b}) = ${pl([1, b, 0])}\\), \\(x(x + ${d}) = ${pl([1, d, 0])}\\) and \\((x + ${b})(x + ${d}) = ${pl(two)}\\); together \\(${pl(faces)}\\).\n` +
            `There are two of each face: \\(2(${pl(faces)}) = ${pl(surface)}\\) cm².`
        }
      ]
    };
  }
});
