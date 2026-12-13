// AP2 on Paper 2: the sum of the interior angles of a polygon (pattern catalogue: angles-and-polygons.md).
// Easy: an n-sided polygon with every angle but one given: the missing angle (M1 sum, A1).
// Medium: a pentagon or hexagon with angles as expressions in x: x (M1 sum, M1 equation, A1) and
// the largest angle (B1 ft).
// Hard: as Medium with six to eight sides, then the smallest exterior angle (B1 ft).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = {
  n: number;
  x: number;
  cs: number[];
  bs: number[];
  seed: number;
};

const NAMES = [
  "triangle",
  "quadrilateral",
  "pentagon",
  "hexagon",
  "heptagon",
  "octagon",
];
const term = (c: number, b: number) =>
  `${c === 1 ? "" : c}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;

/** The angles: c·x + b for each, the last constant chosen so the angles add up to (n − 2) × 180. */
function angles({ n, x, cs, bs }: Params) {
  const total = (n - 2) * 180;
  const cc = cs.slice(0, n);
  const bb = bs.slice(0, n - 1);
  const rest =
    total - cc.reduce((s, c) => s + c * x, 0) - bb.reduce((s, b) => s + b, 0);
  bb.push(rest);
  return { total, cc, bb, values: cc.map((c, i) => c * x + bb[i]) };
}

/** Easy: every angle but the last, from the seed; the last makes the total. */
function easyAngles({ n, cs, seed }: Params) {
  const given = cs
    .slice(0, n - 1)
    .map((c, i) => 95 + ((seed + i * 37 + c * 11) % 80));
  return { given, m: (n - 2) * 180 - given.reduce((s, v) => s + v, 0) };
}

export default defineTemplate<Params>({
  id: "mb2-angles-and-polygons-sum",
  subject: "maths-b",
  paper: 2,
  topic: "angles-and-polygons",
  specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn:
    "AP2: the angle sum of a polygon, with numbers or with angles written in terms of x",
  pick: (rng, difficulty) => {
    const n =
      difficulty === "easy"
        ? rng.int(5, 8)
        : difficulty === "medium"
          ? rng.int(5, 6)
          : rng.int(6, 8);
    // x a multiple of 5, each constant chosen so its angle lands between 60° and 170°; the last
    // constant is whatever makes the total, and accept checks it
    const x = rng.int(4, 14) * 5;
    const cs = Array.from({ length: 8 }, () => rng.int(1, 3));
    const bs = cs.map((c) => {
      const lo = Math.max(-40, Math.ceil((60 - c * x) / 5) * 5);
      const hi = Math.min(40, Math.floor((170 - c * x) / 5) * 5);
      return lo <= hi ? rng.int(lo / 5, hi / 5) * 5 : 0;
    });
    return { n, x, cs, bs, seed: rng.int(60, 175) };
  },
  accept: (p, difficulty) => {
    if (difficulty === "easy") {
      const { given, m } = easyAngles(p);
      return m >= 40 && m <= 175 && given.every((v) => v < 180);
    }
    const { bb, values } = angles(p);
    const last = bb[bb.length - 1];
    return (
      values.every((v) => v >= 50 && v <= 175) &&
      last % 5 === 0 &&
      Math.abs(last) <= 90 &&
      new Set(values).size >= 3
    );
  },
  build: (p, difficulty) => {
    const { n } = p;
    const total = (n - 2) * 180;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const { given, m } = easyAngles(p);
      const stem = `${n === 8 ? "An" : "A"} ${NAMES[n - 3]} has ${n} interior angles.\n${n - 1} of them are ${given
        .slice(0, -1)
        .map((v) => `\\(${v}^{\\circ}\\)`)
        .join(", ")} and \\(${given[given.length - 1]}^{\\circ}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Work out the size of the other interior angle.",
        boxes: [{ id: "m", label: "", answer: { type: "number", value: m } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [
          `M1 for the angle sum \\((${n} - 2) \\times 180 = ${total}\\)`,
          `A1 for ${m}`,
        ],
        explanation: `The interior angles of a ${n}-sided polygon add up to \\((${n} - 2) \\times 180 = ${total}^{\\circ}\\)\n\\(${total} - ${given.reduce((s, v) => s + v, 0)} = ${m}^{\\circ}\\)`,
      });
      return { stem, parts };
    }
    const { cc, bb, values } = angles(p);
    const exprs = cc.map((c, i) => term(c, bb[i]));
    const sumC = cc.reduce((s, c) => s + c, 0);
    const sumB = bb.reduce((s, b) => s + b, 0);
    const largest = Math.max(...values);
    const stem = `The interior angles of ${n === 8 ? "an" : "a"} ${NAMES[n - 3]}, in degrees, are\n${exprs
      .slice(0, -1)
      .map((e) => `\\(${e}\\)`)
      .join(", ")} and \\(${exprs[exprs.length - 1]}\\)`;
    const sumLine = `\\(${sumC}x ${sumB >= 0 ? "+" : "-"} ${Math.abs(sumB)} = ${total}\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [
          {
            id: "eq",
            label: "Working: an equation in \\(x\\)",
            answer: {
              type: "equation",
              value: `${sumC}*x + ${sumB} = ${total}`,
              variables: ["x"],
            },
          },
          {
            id: "x",
            label: "\\(x =\\)",
            answer: { type: "number", value: p.x },
          },
        ],
        rule: {
          kind: "final",
          final: "x",
          marks: 3,
          method: [{ box: "eq", marks: 2 }],
        },
        markScheme: [
          `M1 for the angle sum ${total}`,
          `M1 for ${sumLine.replace(/\\\(|\\\)/g, "")}`,
          `A1 for ${p.x}`,
        ],
        explanation: `Angle sum \\(= (${n} - 2) \\times 180 = ${total}^{\\circ}\\)\nAdding the expressions: ${sumLine}\n\\(${sumC}x = ${total - sumB}\\), so \\(x = ${p.x}\\)`,
      },
      {
        id: "b",
        label: "(b)",
        stem: "Work out the size of the largest interior angle.",
        boxes: [
          { id: "big", label: "", answer: { type: "number", value: largest } },
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${largest} (ft their \\(x\\))`],
        explanation: `The angles are ${values.map((v) => `\\(${v}^{\\circ}\\)`).join(", ")}; the largest is \\(${largest}^{\\circ}\\)`,
      },
    );
    if (difficulty === "hard") {
      const smallestExt = 180 - largest;
      parts.push({
        id: "c",
        label: "(c)",
        stem: "Work out the size of the smallest exterior angle of the polygon.",
        boxes: [
          {
            id: "ext",
            label: "",
            answer: { type: "number", value: smallestExt },
          },
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${smallestExt} (ft their largest angle)`],
        explanation: `The smallest exterior angle is next to the largest interior angle: \\(180 - ${largest} = ${smallestExt}^{\\circ}\\)`,
      });
    }
    return { stem, parts };
  },
});
