// AP1 on Paper 2: angles and symmetry of regular polygons (pattern catalogue: angles-and-polygons.md;
// spec 6C, 6E).
// Easy: a regular n-sided polygon: the exterior angle (B1), the interior angle (B1), the order of
// rotational symmetry (B1) and the number of lines of symmetry (B1).
// Medium: the interior angle is given: n (M1 180 − interior or the sum, A1), then the order of
// rotational symmetry (B1 ft).
// Hard: each interior angle is k times each exterior angle: n (M1 equation, A1), the sum of the
// interior angles (B1 ft) and the number of lines of symmetry (B1 ft).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { n: number; k: number; form: number };

const SIDES = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
const fmt = (v: number) => String(Number(v.toPrecision(10)));

export default defineTemplate<Params>({
  id: "mb2-angles-and-polygons-symmetry",
  subject: "maths-b",
  paper: 2,
  topic: "angles-and-polygons",
  specRefs: ["6C", "6E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP1: exterior and interior angles of regular polygons, the number of sides, and their rotational and line symmetry",
  pick: (rng, difficulty) => {
    const form = rng.int(0, 1);
    return { n: difficulty === "easy" && form === 0 ? rng.int(5, 20) : rng.pick(SIDES), k: rng.pick([2, 3, 4, 5, 7, 8, 9, 11, 14, 17]), form };
  },
  accept: ({ n, form }, difficulty) => difficulty !== "easy" || form === 1 || n !== 7,
  build: ({ n, k, form }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const ext = 360 / n;
      const accuracy = Number.isInteger(ext) ? {} : { accuracy: { kind: "sf" as const, sf: 3 } };
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the size of each exterior angle.${Number.isInteger(ext) ? "" : " Give your answer correct to 3 significant figures."}`,
          boxes: [{ id: "ext", label: "", answer: { type: "number", value: ext, ...accuracy } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt(Number(ext.toPrecision(3)))}°`],
          explanation: `The exterior angles add up to 360°: \\(360 \\div ${n} = ${Number.isInteger(ext) ? ext : `${ext.toFixed(4)}\\ldots`}\\)°`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the size of each interior angle.${Number.isInteger(ext) ? "" : " Give your answer correct to 3 significant figures."}`,
          boxes: [{ id: "int", label: "", answer: { type: "number", value: 180 - ext, ...accuracy }, commonErrors: [{ match: { type: "number", value: ext, ...accuracy }, feedback: "That is the exterior angle. The interior angle is 180° minus it." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt(Number((180 - ext).toPrecision(3)))}°`],
          explanation: `Interior and exterior angles make a straight line: \\(180 - ${Number.isInteger(ext) ? ext : ext.toFixed(4) + "\\ldots"} = ${Number.isInteger(ext) ? 180 - ext : (180 - ext).toFixed(4) + "\\ldots"}\\)°`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Write down the order of rotational symmetry of the polygon.",
          boxes: [{ id: "rot", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${n}`],
          explanation: `A regular polygon looks the same after each turn of \\(360 \\div ${n}\\)°, so it has rotational symmetry of order ${n}.`
        },
        {
          id: "d",
          label: "(d)",
          stem: "Write down the number of lines of symmetry of the polygon.",
          boxes: [{ id: "lines", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${n}`],
          explanation: `A regular polygon with ${n} sides has ${n} lines of symmetry${n % 2 ? ": each goes through a vertex and the midpoint of the opposite side" : ": through opposite vertices and through the midpoints of opposite sides"}.`
        }
      );
      if (form === 1) {
        const e = 360 / n;
        const given: QuestionPart[] = [
          {
            id: "a",
            label: "(a)",
            stem: "Work out the number of sides of the polygon.",
            boxes: [{ id: "n", label: "", answer: { type: "number", value: n } }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${n}`],
            explanation: `The exterior angles add up to 360°: \\(360 \\div ${e} = ${n}\\)`
          },
          { ...parts[1], id: "b", label: "(b)", stem: "Work out the size of each interior angle." },
          { ...parts[2], id: "c", label: "(c)" },
          { ...parts[3], id: "d", label: "(d)" }
        ];
        return { stem: `Each exterior angle of a regular polygon is ${e}°`, parts: given };
      }
      return { stem: `A regular polygon has ${n} sides.`, parts };
    }
    if (difficulty === "medium") {
      const interior = 180 - 360 / n;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the number of sides of the polygon.",
          boxes: [{ id: "n", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(180 - ${fmt(interior)}\\) \\((= ${fmt(360 / n)})\\) or \\(180(n - 2) = ${fmt(interior)}n\\)`, `A1 for ${n}`],
          explanation: `Each exterior angle is \\(180 - ${fmt(interior)} = ${fmt(360 / n)}\\)°\nNumber of sides \\(= 360 \\div ${fmt(360 / n)} = ${n}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Write down the order of rotational symmetry of the polygon.",
          boxes: [{ id: "rot", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${n} (ft their (a))`],
          explanation: `A regular polygon with ${n} sides has rotational symmetry of order ${n}.`
        }
      );
      if (form === 1) {
        const total = 180 * (n - 2);
        parts[0] = {
          ...parts[0],
          markScheme: [`M1 for \\(180(n - 2) = ${total}\\)`, `A1 for ${n}`],
          explanation: `The interior angles of an \\(n\\)-sided polygon add up to \\(180(n - 2)\\)°\n\\(180(n - 2) = ${total}\\), so \\(n - 2 = ${n - 2}\\) and \\(n = ${n}\\)`
        };
        parts.push({
          id: "c",
          label: "(c)",
          stem: "Work out the size of each exterior angle.",
          boxes: [{ id: "ext", label: "", answer: { type: "number", value: 360 / n } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt(360 / n)}° (ft their (a))`],
          explanation: `\\(360 \\div ${n} = ${fmt(360 / n)}\\)°`
        });
        return { stem: `The interior angles of a regular polygon add up to ${total}°`, parts };
      }
      return { stem: `Each interior angle of a regular polygon is ${fmt(interior)}°`, parts };
    }
    const sides = form === 1 ? n : 2 * (k + 1);
    const diff = 180 - 720 / n;
    const sum = 180 * (sides - 2);
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Work out the number of sides of the polygon.",
        boxes: [
          { id: "ext", label: "Working: each exterior angle (degrees)", answer: { type: "number", value: 360 / sides } },
          { id: "n", label: "Number of sides:", answer: { type: "number", value: sides } }
        ],
        rule: { kind: "final", final: "n", marks: 2, method: [{ box: "ext", marks: 1 }] },
        markScheme:
          form === 1
            ? [`M1 for \\(x + ${fmt(diff)} + x = 180\\) \\((x = ${fmt(360 / sides)})\\)`, `A1 for ${sides}`]
            : [`M1 for \\(${k}x + x = 180\\) \\((x = ${fmt(360 / sides)})\\)`, `A1 for ${sides}`],
        explanation:
          form === 1
            ? `Call each exterior angle \\(x\\); each interior angle is \\(x + ${fmt(diff)}\\). They make 180°: \\(2x + ${fmt(diff)} = 180\\), so \\(x = ${fmt(360 / sides)}\\)°\nNumber of sides \\(= 360 \\div ${fmt(360 / sides)} = ${sides}\\)`
            : `Call each exterior angle \\(x\\). Interior + exterior = 180°: \\(${k}x + x = 180\\), so \\(x = ${fmt(180 / (k + 1))}\\)°\nNumber of sides \\(= 360 \\div ${fmt(180 / (k + 1))} = ${sides}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Work out the sum of the interior angles of the polygon.",
        boxes: [{ id: "sum", label: "", answer: { type: "number", value: sum } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${sum}° (ft their (a))`],
        explanation: `\\(180 \\times (${sides} - 2) = ${sum}\\)°`
      },
      {
        id: "c",
        label: "(c)",
        stem: "Write down the number of lines of symmetry of the polygon.",
        boxes: [{ id: "lines", label: "", answer: { type: "number", value: sides } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${sides} (ft their (a))`],
        explanation: `A regular polygon has as many lines of symmetry as sides: ${sides}.`
      }
    );
    return { stem: form === 1 ? `Each interior angle of a regular polygon is ${fmt(diff)}° more than each exterior angle.` : `Each interior angle of a regular polygon is ${k} times the size of each exterior angle.`, parts };
  }
});
