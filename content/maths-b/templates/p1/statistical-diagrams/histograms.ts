// SD1, SD2: histograms with unequal class widths (pattern catalogue: statistical-diagrams.md).
// Easy: the histogram is complete and one frequency is missing from the table: that frequency
// (M1 frequency density × width, A1), then the total (B1 ft).
// Medium: one frequency is missing from the table and one bar from the histogram: the frequency
// (B1), the height of the missing bar (B1), and the probability that one chosen at random is above a
// class boundary (M1 A1).
// Hard: no scale on the frequency density axis; one class's frequency is given: another class's
// frequency (M1 A1), then an estimate of how many are above a value inside a class (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph, type Pt } from "@/features/content/diagrams/graph";
import { renderValueTable, stackDiagrams } from "@/features/content/diagrams/table";

type Params = { b: number; m: number; k: number[]; d: number[]; j: number; i: number; c: number; r: number };

const CONTEXTS = [
  { what: "the times, \\(t\\) minutes, that some students took to finish a puzzle", items: "students", v: "t", unit: "minutes", above: "took more than" },
  { what: "the lengths, \\(l\\) cm, of some leaves", items: "leaves", v: "l", unit: "cm", above: "are longer than" },
  { what: "the masses, \\(m\\) grams, of some apples", items: "apples", v: "m", unit: "grams", above: "weigh more than" },
  { what: "the distances, \\(d\\) km, that some cyclists rode", items: "cyclists", v: "d", unit: "km", above: "rode further than" }
];

const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const fmt = (n: number) => String(Math.round(n * 1000) / 1000);

export default defineTemplate<Params>({
  id: "mb1-statistical-diagrams-histograms",
  subject: "maths-b",
  paper: 1,
  topic: "statistical-diagrams",
  specRefs: ["10A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SD1, SD2: reading and completing histograms with unequal class widths",
  pick: (rng) => ({
    b: rng.pick([5, 10, 20]),
    m: rng.int(1, 2),
    k: [rng.pick([1, 2]), rng.pick([1, 2, 3]), rng.pick([1, 2, 4]), rng.pick([1, 2, 3, 4]), rng.pick([2, 4])],
    d: [rng.int(1, 9), rng.int(2, 9), rng.int(2, 9), rng.int(1, 9), rng.int(1, 6)],
    j: rng.int(0, 4),
    i: rng.int(0, 4),
    c: rng.int(0, CONTEXTS.length - 1),
    r: rng.int(1, 3)
  }),
  accept: ({ k, d, j, i, r }, difficulty) => {
    if (new Set(k).size < 2) return false; // unequal widths
    if (difficulty === "easy") return true;
    if (i === j) return false;
    // Hard: cut inside a class of width at least 2 steps (class i), not the first
    if (difficulty === "hard") return k[i] >= 2 && r < k[i] && d[i] !== d[j];
    return d[i] !== d[j];
  },
  build: ({ b, m, k, d, j, i, c, r }, difficulty) => {
    const ctx = CONTEXTS[c];
    const edges = [0];
    k.forEach((w) => edges.push(edges[edges.length - 1] + w * b));
    const f = k.map((w, n) => d[n] * w * m);
    const fd = d.map((x) => (x * m) / b);
    const total = f.reduce((s, x) => s + x, 0);
    const cls = (n: number) => `${edges[n]} < ${ctx.v} ≤ ${edges[n + 1]}`;
    const clsTex = (n: number) => `\\(${edges[n]} < ${ctx.v} \\le ${edges[n + 1]}\\)`;
    const maxD = Math.max(...d);
    const hideBar = difficulty === "medium" ? i : -1;
    const bars = k
      .map((_, n) => n)
      .filter((n) => n !== hideBar)
      .map((n): { polygon: Pt[] } => ({ polygon: [[edges[n], 0], [edges[n + 1], 0], [edges[n + 1], fd[n]], [edges[n], fd[n]]] }));
    const yTop = ((maxD + 1) * m) / b;
    const graph = renderGraph({
      x: [0, edges[5]],
      y: [0, yTop],
      step: { x: b, y: m / b },
      labelEvery: { x: edges[5] / b > 14 ? 2 * b : b, y: difficulty === "hard" ? yTop * 7 : m / b },
      cells: "fill",
      axisNames: { x: ctx.v, y: difficulty === "hard" ? "" : "fd" },
      shapes: bars
    });
    const tableCells = f.map((x, n) => (difficulty === "easy" && n === j ? null : difficulty === "medium" && n === j ? null : difficulty === "hard" ? (n === j ? x : null) : x));
    const table = renderValueTable({ rows: [{ label: ctx.v, values: k.map((_, n) => cls(n)) }, { label: "Frequency", values: tableCells }] });
    const svg = stackDiagrams([table, graph]);
    const alt = `A table of the classes ${k.map((_, n) => cls(n)).join(", ")} with frequencies ${tableCells.map((x) => (x === null ? "blank" : x)).join(", ")}, and a histogram of the data${hideBar >= 0 ? ` with the bar for ${cls(hideBar)} missing` : ""}${difficulty === "hard" ? " with no numbers on the vertical axis" : ", bar heights " + fd.filter((_, n) => n !== hideBar).map(fmt).join(", ")}.`;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the frequency for the class ${clsTex(j)}`,
          boxes: [{ id: "f", label: "", answer: { type: "number", value: f[j] }, commonErrors: fd[j] !== f[j] ? [{ match: { type: "number", value: fd[j] }, feedback: "That's the height of the bar (frequency density). Multiply it by the class width." }] : [] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${fmt(fd[j])} \\times ${k[j] * b}\\)`, `A1 for ${f[j]}`],
          explanation: `Frequency = frequency density × class width = \\(${fmt(fd[j])} \\times ${k[j] * b} = ${f[j]}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the total number of ${ctx.items}.`,
          boxes: [{ id: "t", label: "", answer: { type: "number", value: total } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${total} (ft their (a))`],
          explanation: `\\(${f.join(" + ")} = ${total}\\)`
        }
      );
      return { stem: `The table and the histogram give information about ${ctx.what}.\nThe vertical axis of the histogram shows frequency density (fd).`, diagram: { svg, alt }, parts };
    }
    if (difficulty === "medium") {
      // probability of being above the boundary at the start of a class s (the second boundary onwards)
      const s = Math.max(1, Math.min(4, (j + i) % 4 + 1));
      const above = f.slice(s).reduce((t, x) => t + x, 0);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Use the histogram to find the frequency for the class ${clsTex(j)}`,
          boxes: [{ id: "f", label: "", answer: { type: "number", value: f[j] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${f[j]}`],
          explanation: `\\(${fmt(fd[j])} \\times ${k[j] * b} = ${f[j]}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The bar for the class ${clsTex(i)} is missing. Work out the frequency density for this class (the height of its bar).`,
          boxes: [{ id: "h", label: "", answer: { type: "number", value: fd[i] }, commonErrors: [{ match: { type: "number", value: f[i] }, feedback: "That's the frequency. The height of the bar is the frequency divided by the class width." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt(fd[i])}`],
          explanation: `Frequency density = frequency ÷ class width = \\(${f[i]} \\div ${k[i] * b} = ${fmt(fd[i])}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `One of the ${ctx.items} is chosen at random. Find the probability that its value of \\(${ctx.v}\\) is more than ${edges[s]}`,
          boxes: [{ id: "p", label: "", answer: three(above / total) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${above}}{\\ldots}\\) or \\(\\frac{\\ldots}{${total}}\\)`, `A1 for \\(\\frac{${above}}{${total}}\\) oe`],
          explanation: `More than ${edges[s]}: \\(${f.slice(s).join(" + ")} = ${above}\\) of the ${total} ${ctx.items}.\nProbability \\(= \\frac{${above}}{${total}}\\)`
        }
      );
      return { stem: `The table and the histogram give information about ${ctx.what}.\nThe vertical axis of the histogram shows frequency density (fd).`, diagram: { svg, alt }, parts };
    }
    // hard: no scale; f[j] given
    const cut = edges[i] + r * b;
    const est = d[i] * m * (k[i] - r) + f.slice(i + 1).reduce((t, x) => t + x, 0);
    const other = (j + 1 + (i % 3)) % 5 === j ? (j + 1) % 5 : (j + 1 + (i % 3)) % 5;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Work out the frequency for the class ${clsTex(other)}`,
        boxes: [{ id: "f", label: "", answer: { type: "number", value: f[other] } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for a frequency density scale from ${f[j]} ÷ ${k[j] * b} (or the area of one grid square)`, `A1 for ${f[other]}`],
        explanation: `The bar for ${clsTex(j)} has area ${f[j]}: it is ${k[j] * b} wide and ${d[j]} squares tall, so each square of height means \\(${f[j]} \\div ${k[j] * b} \\div ${d[j]} = ${fmt(m / b)}\\)\nThe bar for ${clsTex(other)} is ${d[other]} squares tall: frequency \\(= ${d[other]} \\times ${fmt(m / b)} \\times ${k[other] * b} = ${f[other]}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Work out an estimate for the number of ${ctx.items} with \\(${ctx.v} > ${cut}\\)`,
        boxes: [{ id: "n", label: "", answer: { type: "number", value: est } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{${edges[i + 1] - cut}}{${k[i] * b}} \\times ${f[i]}\\) or a frequency density method for part of the class`, `A1 for ${est}`],
        explanation: `${clsTex(i)} has frequency ${f[i]}; the part above ${cut} is \\(\\frac{${edges[i + 1] - cut}}{${k[i] * b}}\\) of it: \\(${d[i] * m * (k[i] - r)}\\)${i < 4 ? `\nAdd the classes above: \\(${d[i] * m * (k[i] - r)} + ${f.slice(i + 1).join(" + ")} = ${est}\\)` : ""}`
      }
    );
    return {
      stem: `The table and the histogram give information about ${ctx.what}.\nThe frequency density axis has no numbers on it. The frequency for the class ${clsTex(j)} is ${f[j]}`,
      diagram: { svg, alt },
      parts
    };
  }
});
