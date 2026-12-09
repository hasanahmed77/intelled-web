// I4 on Paper 2 (pattern catalogue: inequalities.md): three inequalities define a region R; the
// lines are drawn (Pearson asks students to draw them and shade R). We can't mark shading, so we
// mark points on the grid and ask which lie in R (B2), then the integer y values on a vertical
// line through R (B1); Hard adds how many points with integer coordinates are in R (B2).
// Easy: x = a, y = b and a line with a whole-number gradient. Medium: one horizontal or vertical
// line. Hard: three sloping lines.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import {
  REGION_GRID,
  acceptTriangle,
  inRegion,
  lineInequality,
  onALine,
  pickTriangle,
  regionColumns,
  triangleRegion,
  type Pt,
  type Triangle
} from "../../../lib/inequalities";
import { gcd } from "../../../lib/algebra";
import { lineLatex } from "../../../lib/simultaneous";

type Params = Triangle & { col: number; seed: number };

const LETTERS = ["P", "Q", "S", "T"];

/** Four marked points: one or two inside R (not on a line), the rest outside but near it. */
function markedPoints(params: Params): Array<{ at: Pt; in: boolean }> | null {
  const { lines, centre } = triangleRegion(params);
  const inside: Pt[] = [];
  const near: Pt[] = [];
  for (let x = 0; x <= 7; x++) {
    for (let y = 0; y <= 7; y++) {
      const p: Pt = [x, y];
      if (onALine(lines, p)) continue;
      if (inRegion(lines, centre, p)) inside.push(p);
      else if (Math.hypot(x - centre[0], y - centre[1]) < 4) near.push(p);
    }
  }
  if (inside.length < 2 || near.length < 3) return null;
  const nIn = 1 + (params.seed % 2);
  const pick = (from: Pt[], n: number, s: number) => {
    // a stride coprime to the length spreads the points out and never repeats one (n <= length)
    let stride = 3;
    while (gcd(stride, from.length) !== 1) stride += 1;
    return Array.from({ length: n }, (_, i) => from[(s * 7 + i * stride) % from.length]);
  };
  const chosen = [...pick(inside, nIn, params.seed).map((at) => ({ at, in: true })), ...pick(near, 4 - nIn, params.seed + 3).map((at) => ({ at, in: false }))];
  // a fixed shuffle from the seed so the inside points aren't always P (and Q)
  const order = [[0, 1, 2, 3], [2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0]][params.seed % 4];
  return order.map((i) => chosen[i]);
}

export default defineTemplate<Params>({
  id: "mb2-inequalities-region",
  subject: "maths-b",
  paper: 2,
  topic: "inequalities",
  specRefs: ["3J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "I4: the region defined by three inequalities, with lines drawn; which points are in it, integer points",
  pick: (rng, difficulty) => ({ ...pickTriangle(rng, difficulty), col: rng.int(0, 5), seed: rng.int(0, 99) }),
  accept: (params, difficulty) => acceptTriangle(params, difficulty) && markedPoints(params) !== null,
  build: (params, difficulty) => {
    const { lines, centre } = triangleRegion(params);
    const ineqs = lines.map((l) => lineInequality(l, centre));
    const marked = markedPoints(params)!;
    const choices = regionColumns(lines, centre);
    const { x: k, ys } = choices[params.col % choices.length];
    const graph = renderGraph({
      ...REGION_GRID,
      lines: lines.map((l) => ({ a: l[0], b: l[1], c: l[2], label: lineLatex(l) })),
      points: marked.map((m, i) => ({ at: m.at, label: LETTERS[i] }))
    });
    const inLetters = LETTERS.filter((_, i) => marked[i].in);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Which of the points \\(P\\), \\(Q\\), \\(S\\) and \\(T\\) lie in \\(R\\)?",
        boxes: [{ id: "pts", label: "", answer: { type: "set", items: inLetters.map((l) => ({ type: "text" as const, accept: [l] })) } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`B2 for ${inLetters.join(" and ")} (and no others)`, "(on the paper: B1 for the region shaded, after drawing the lines)"],
        explanation: [
          "Test each point in all three inequalities; it is in R only if all three are true.",
          ...marked.map((m, i) => `\\(${LETTERS[i]}(${m.at[0]}, ${m.at[1]})\\): ${m.in ? "all three true, in R" : `\\(${ineqs.find((q, j) => !inRegion([lines[j]], centre, m.at))!.latex}\\) is false, not in R`}`)
        ].join("\n")
      },
      {
        id: "b",
        label: "(b)",
        stem: `The point \\((${k}, y)\\) lies in \\(R\\), where \\(y\\) is an integer.\nWrite down all the possible values of \\(y\\).`,
        boxes: [{ id: "ys", label: "", answer: { type: "set", items: ys.map((y) => ({ type: "number" as const, value: y })) } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${ys.join(", ")} (all, and no others)`],
        explanation: `Go up the line \\(x = ${k}\\): the grid points inside or on the edge of \\(R\\) have \\(y = ${ys.join(", ")}\\)`
      }
    ];
    if (difficulty === "hard") {
      let count = 0;
      for (let x = REGION_GRID.x[0]; x <= REGION_GRID.x[1]; x++) for (let y = REGION_GRID.y[0]; y <= REGION_GRID.y[1]; y++) if (inRegion(lines, centre, [x, y])) count++;
      parts.push({
        id: "c",
        label: "(c)",
        stem: "How many points with integer coordinates lie in \\(R\\)?",
        boxes: [{ id: "count", label: "", answer: { type: "number", value: count } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`B2 for ${count}`],
        explanation: "Count the grid points column by column, including those on the edges of R.\n" + `${count}`
      });
    }
    return {
      stem: `The region \\(R\\) is the set of points \\((x, y)\\) that satisfy all three inequalities\n\\(${ineqs.map((q) => q.latex).join("\\), \\(")}\\)\nThe lines that bound \\(R\\) are drawn on the grid. Points on these lines count as being in \\(R\\).`,
      diagram: { svg: graph, alt: "A coordinate grid with three straight lines drawn and four labelled points P, Q, S and T." },
      parts
    };
  }
});
