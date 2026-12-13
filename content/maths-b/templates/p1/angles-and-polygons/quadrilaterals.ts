// AP6: properties of quadrilaterals (pattern catalogue: angles-and-polygons.md, spec 6D).
// Easy: name the quadrilateral from its properties (B1), and the size of an angle using a property (B1).
// Medium: a parallelogram, kite or isosceles trapezium with two angles in terms of x: x (M1 the
// property as an equation, A1) and another angle (B1).
// Hard: as Medium with three angles in terms of x (M1 angle sum, M1 equation, A1) and the angle
// asked (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { shape: number; x: number; c: number[]; ang: number };

const SHAPES = [
  { name: "parallelogram", facts: "Both pairs of opposite sides are parallel and equal in length, but its angles are not right angles and its sides are not all equal.", accept: ["parallelogram"] },
  { name: "rhombus", facts: "All four sides are equal in length, and its diagonals cross at right angles, but its angles are not right angles.", accept: ["rhombus"] },
  { name: "kite", facts: "It has two pairs of equal adjacent sides, and exactly one line of symmetry, which is a diagonal.", accept: ["kite"] },
  { name: "trapezium", facts: "It has exactly one pair of parallel sides, and the other two sides are equal in length.", accept: ["trapezium", "isosceles trapezium"] },
  { name: "rectangle", facts: "All its angles are right angles, and its diagonals are equal in length, but its sides are not all equal.", accept: ["rectangle", "oblong"] }
];

const term = (k: number, b: number) => `${k === 1 ? "" : k}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;

export default defineTemplate<Params>({
  id: "mb1-angles-and-polygons-quadrilaterals",
  subject: "maths-b",
  paper: 1,
  topic: "angles-and-polygons",
  specRefs: ["6C", "6D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP6: recognising quadrilaterals from their properties and using those properties to find angles",
  pick: (rng) => ({ shape: rng.int(0, 4), x: rng.int(6, 30) * 2, c: [rng.int(1, 4), rng.int(1, 4), rng.int(-8, 8) * 5, rng.int(-8, 8) * 5], ang: rng.int(50, 130) }),
  accept: ({ shape, x, c, ang }, difficulty) => {
    if (difficulty === "easy") return true;
    if (difficulty === "medium" && shape > 2) return false;
    // medium/hard: angle P = c0·x + c2 (an acute or obtuse angle), with c0 ≠ c1
    const p = c[0] * x + c[2];
    const q = c[1] * x + c[3];
    if (c[0] === c[1] || p < 40 || p > 140 || p === 90) return false;
    if (difficulty === "medium") {
      const target = shape === 1 ? 180 - p : p;
      return Math.abs(target - c[1] * x) <= 80;
    }
    const r = 360 - 2 * p - q;
    const d3 = r - Math.max(1, 5 - c[0]) * x;
    return q > 20 && q < 160 && Math.abs(q - p) >= 10 && r > 20 && r < 170 && Math.abs(d3) <= 80;
  },
  build: ({ shape, x, c, ang }, difficulty) => {
    const parts: QuestionPart[] = [];
    const sh = SHAPES[shape];
    let stem: string;
    if (difficulty === "easy") {
      // (b): one angle given, another asked; the property depends on the shape
      const facts: Record<string, { q: string; v: number; why: string }> = {
        parallelogram: { q: `Angle \\(A = ${ang}^{\\circ}\\). Find angle \\(B\\), where \\(AB\\) is a side.`, v: 180 - ang, why: "Neighbouring angles of a parallelogram add up to \\(180^{\\circ}\\) (co-interior angles)." },
        rhombus: { q: `Angle \\(A = ${ang}^{\\circ}\\). Find angle \\(C\\), the angle opposite \\(A\\).`, v: ang, why: "Opposite angles of a rhombus are equal." },
        kite: { q: `The two angles between unequal sides are each \\(${ang}^{\\circ}\\) and one other angle is \\(${Math.min(ang, 70)}^{\\circ}\\). Find the fourth angle.`, v: 360 - 2 * ang - Math.min(ang, 70), why: "The angles of a quadrilateral add up to \\(360^{\\circ}\\)." },
        trapezium: { q: `One of the angles at the longer parallel side is \\(${Math.min(ang, 85)}^{\\circ}\\). Find the other angle at that side.`, v: Math.min(ang, 85), why: "The trapezium is symmetrical, so the two angles at the same parallel side are equal." },
        rectangle: { q: "Find the size of each of its angles.", v: 90, why: "Every angle of a rectangle is a right angle." }
      };
      const f = facts[sh.name];
      stem = `A quadrilateral has these properties.\n${sh.facts}`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the special name of this quadrilateral.",
          boxes: [{ id: "name", label: "", answer: { type: "text", accept: sh.accept } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${sh.name}`],
          explanation: `These are the properties of a ${sh.name}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: f.q,
          boxes: [{ id: "ang", label: "", answer: { type: "number", value: f.v } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${f.v}`],
          explanation: `${f.why}\nThe angle is \\(${f.v}^{\\circ}\\)`
        }
      );
      return { stem, parts };
    }
    const p = c[0] * x + c[2];
    const P = term(c[0], c[2]);
    const parts2: QuestionPart[] = [];
    if (difficulty === "medium") {
      // parallelogram: A and C opposite (equal); kite: B = D (equal); rhombus: A and B neighbours (sum 180)
      const neighbours = sh.name === "rhombus";
      const q = neighbours ? 180 - p : p;
      // write q as c1·x + d so the equation gives x
      const d = q - c[1] * x;
      const Q = term(c[1], d);
      const [n1, n2, rel] = sh.name === "parallelogram" ? ["A", "C", "opposite angles of a parallelogram are equal"] : sh.name === "kite" ? ["B", "D", "the angles between the unequal sides of a kite are equal"] : ["A", "B", "neighbouring angles of a rhombus add up to 180°"];
      stem = `\\(ABCD\\) is a ${sh.name}${sh.name === "kite" ? " with \\(AB = AD\\) and \\(CB = CD\\)" : ""}.\nAngle \\(${n1} = (${P})^{\\circ}\\) and angle \\(${n2} = (${Q})^{\\circ}\\)`;
      const eq = neighbours ? `${P} + ${Q} = 180` : `${P} = ${Q}`;
      const other = sh.name === "kite" ? { name: "A + C", v: 360 - 2 * p } : { name: "B", v: 180 - p };
      parts2.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(x\\)",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: neighbours ? `(${c[0]}*x + ${c[2]}) + (${c[1]}*x + ${d}) = 180` : `${c[0]}*x + ${c[2]} = ${c[1]}*x + ${d}`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x } }
          ],
          rule: { kind: "final", final: "x", marks: 2, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for \\(${eq}\\) (${rel})`, `A1 for ${x}`],
          explanation: `${rel[0].toUpperCase()}${rel.slice(1)}: \\(${eq}\\)\nCollect the \\(x\\) terms and solve: \\(x = ${x}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: sh.name === "kite" ? "Work out the sum of angles \\(A\\) and \\(C\\)" : "Work out the size of angle \\(B\\)",
          boxes: [{ id: "o", label: "", answer: { type: "number", value: other.v } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${other.v} (ft their \\(x\\))`],
          explanation: sh.name === "kite" ? `Angles \\(B\\) and \\(D\\) are each \\(${p}^{\\circ}\\), so \\(A + C = 360 - 2 \\times ${p} = ${other.v}^{\\circ}\\)` : `Angle \\(A\\) or \\(C\\) is \\(${p}^{\\circ}\\); \\(B = 180 - ${p} = ${other.v}^{\\circ}\\)`
        }
      );
      return { stem, parts: parts2 };
    }
    // hard: a kite ABCD (AB = AD, CB = CD): B = D = P, A = Q, C in terms of x too; angle sum gives x
    const q = c[1] * x + c[3];
    const r = 360 - 2 * p - q;
    const k3 = Math.max(1, 5 - c[0]);
    const d3 = r - k3 * x;
    const R = term(k3, d3);
    const Q = term(c[1], c[3]);
    const sumK = 2 * c[0] + c[1] + k3;
    const sumD = 2 * c[2] + c[3] + d3;
    stem = `\\(ABCD\\) is a kite with \\(AB = AD\\) and \\(CB = CD\\).\nAngle \\(B = (${P})^{\\circ}\\), angle \\(A = (${Q})^{\\circ}\\) and angle \\(C = (${R})^{\\circ}\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [
          { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: `${sumK}*x + ${sumD} = 360`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x } }
        ],
        rule: { kind: "final", final: "x", marks: 3, method: [{ box: "eq", marks: 2 }] },
        markScheme: ["M1 for angle \\(D\\) = angle \\(B\\) (kite)", `M1 for \\(2(${P}) + (${Q}) + (${R}) = 360\\)`, `A1 for ${x}`],
        explanation: `Angle \\(D\\) = angle \\(B\\) (the kite is symmetrical about \\(AC\\)).\nAngles of a quadrilateral: \\(2(${P}) + (${Q}) + (${R}) = 360\\)\n\\(${sumK}x${sumD === 0 ? "" : ` ${sumD > 0 ? "+" : "-"} ${Math.abs(sumD)}`} = 360\\), so \\(x = ${x}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Work out the size of angle \\(D\\)",
        boxes: [{ id: "d", label: "", answer: { type: "number", value: p } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${p} (ft their \\(x\\))`],
        explanation: `Angle \\(D\\) = angle \\(B = ${P.replace("x", `(${x})`).replace(/^\((\d+)\)/, "$1")} = ${p}^{\\circ}\\)`
      }
    );
    return { stem, parts };
  }
});
