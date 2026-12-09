// I4: the inequalities that define a shaded region, and integer points in it (pattern catalogue:
// inequalities.md). Pearson: B3 all three inequalities (B2 two, B1 one), equivalents accepted,
// strict inequalities condoned; we mark one per box. Then the integer y values on a vertical line
// through the region (B1).
// Easy: x = a, y = b and one sloping line, lines labelled with their equations.
// Medium: one horizontal or vertical line and two sloping lines, labelled L1–L3.
// Hard: three sloping lines, labelled L1–L3.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import { REGION_GRID, acceptTriangle, lineInequality, mirrorIn, pickTriangle, regionColumns, triangleRegion, type Triangle } from "../../../lib/inequalities";
import { lineLatex } from "../../../lib/simultaneous";

type Params = Triangle & { col: number };

export default defineTemplate<Params>({
  id: "mb1-inequalities-region",
  subject: "maths-b",
  paper: 1,
  topic: "inequalities",
  specRefs: ["3J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "I4: write the three inequalities that define a shaded region; integer points in it",
  pick: (rng, difficulty) => ({ ...pickTriangle(rng, difficulty), col: rng.int(0, 5) }),
  accept: (params, difficulty) => acceptTriangle(params, difficulty),
  build: (params, difficulty) => {
    const { A, B, C, col } = params;
    const { lines, centre } = triangleRegion(params);
    const named = difficulty !== "easy";
    const names = ["L_1", "L_2", "L_3"];
    const ineqs = lines.map((l) => lineInequality(l, centre));
    const choices = regionColumns(lines, centre);
    const { x: k, ys } = choices[col % choices.length];
    const graph = renderGraph({
      ...REGION_GRID,
      lines: lines.map((l, i) => ({ a: l[0], b: l[1], c: l[2], label: named ? `L${i + 1}` : lineLatex(l) })),
      region: { polygon: [A, B, C], label: "R" }
    });
    const lineName = (i: number) => (named ? `\\(${names[i]}\\)` : `\\(${lineLatex(lines[i])}\\)`);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Write down the three inequalities that define the region \\(R\\).${named ? "" : " The equations of the lines are shown on the diagram."}`,
        boxes: ineqs.map((q, i) => ({
          id: `l${i + 1}`,
          label: `Inequality from the line ${lineName(i)}:`,
          answer: q.spec,
          commonErrors: [{ match: lineInequality(lines[i], mirrorIn(lines[i], centre)).spec, feedback: "Wrong way round: test a point inside R (not on a line) in your inequality." }]
        })),
        rule: { kind: "each", marks: { l1: 1, l2: 1, l3: 1 } },
        markScheme: [
          ...ineqs.map((q, i) => `B1 for \\(${q.latex}\\) (line ${lineName(i)}; oe, strict inequalities condoned)`),
          "(Pearson: B3 all three, B2 two, B1 one)"
        ],
        explanation: [
          ...(named ? lines.map((l, i) => `${lineName(i)} has equation \\(${lineLatex(l)}\\) (read two points on it).`) : []),
          "For each line, test a point inside \\(R\\) to see which side of the line \\(R\\) is on.",
          ...ineqs.map((q) => `\\(${q.latex}\\)`)
        ].join("\n")
      },
      {
        id: "b",
        label: "(b)",
        stem: `The point \\((${k}, y)\\) lies in \\(R\\), where \\(y\\) is an integer. Points on the boundary lines count as being in \\(R\\).\nWrite down all the possible values of \\(y\\).`,
        boxes: [{ id: "ys", label: "", answer: { type: "set", items: ys.map((y) => ({ type: "number" as const, value: y })) } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${ys.join(", ")} (all, and no others)`],
        explanation: `Go up the line \\(x = ${k}\\) and list the grid points inside or on the edge of \\(R\\): \\(y = ${ys.join(", ")}\\)`
      }
    ];
    return {
      stem: `The region \\(R\\) is shaded on the grid below. It is bounded by three straight lines${named ? ", labelled \\(L_1\\), \\(L_2\\) and \\(L_3\\)" : ""}.`,
      diagram: { svg: graph, alt: "A coordinate grid with three straight lines; the triangular region R between them is shaded." },
      parts
    };
  }
});
