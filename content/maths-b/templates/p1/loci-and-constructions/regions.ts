// LC1, LC2, LC3: loci as regions of a grid (pattern catalogue: loci-and-constructions.md).
// Pearson asks for constructions drawn with ruler and compasses, which we can't mark yet (backlog
// M-9). These questions test the same loci with labelled points on a centimetre grid: the student
// decides which points satisfy the conditions (distances by counting squares and Pythagoras).
// Easy: points exactly r cm from A; points less than r cm from A.
// Medium: points nearer to A than to B and less than r cm from C; points the same distance from A and B.
// Hard: points nearer to A than to B, more than r cm from C, and nearer to the x-axis than the y-axis.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";

type Params = { pts: number[]; r: number };

const NAMES = ["P", "Q", "R", "S", "T", "U", "V"];
type Pt = [number, number];
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const setOf = (names: string[]) => ({ type: "set" as const, items: names.map((n) => ({ type: "text" as const, accept: [n] })) });

/** A, B, C and the candidate points, from the picked coordinates. */
function layout(pts: number[]) {
  const at = (i: number): Pt => [pts[2 * i], pts[2 * i + 1]];
  return { A: at(0), B: at(1), C: at(2), cands: NAMES.map((_, i) => at(3 + i)) };
}

/** Which candidates pass, for each difficulty; null when a point is too close to a boundary to call. */
function answer(pts: number[], r: number, difficulty: string) {
  const { A, B, C, cands } = layout(pts);
  const near = (x: number) => Math.abs(x) < 0.15;
  const res: { on: string[]; inside: string[]; equal: string[] } = { on: [], inside: [], equal: [] };
  for (const [i, p] of cands.entries()) {
    const dA = dist(p, A);
    const dB = dist(p, B);
    const dC = dist(p, C);
    if (difficulty === "easy") {
      if (Math.abs(dA - r) < 1e-9) res.on.push(NAMES[i]);
      else if (near(dA - r)) return null;
      else if (dA < r) res.inside.push(NAMES[i]);
    } else if (difficulty === "medium") {
      if (Math.abs(dA - dB) < 1e-9) res.equal.push(NAMES[i]);
      else if (near(dA - dB) || near(dC - r)) return null;
      else if (dA < dB && dC < r) res.inside.push(NAMES[i]);
    } else {
      if (near(dA - dB) || near(dC - r) || p[0] === p[1]) return null;
      if (dA < dB && dC > r && p[1] < p[0]) res.inside.push(NAMES[i]);
    }
  }
  return res;
}

export default defineTemplate<Params>({
  id: "mb1-loci-and-constructions-regions",
  subject: "maths-b",
  paper: 1,
  topic: "loci-and-constructions",
  specRefs: ["6M", "6N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LC1, LC2, LC3: the loci Pearson asks students to construct, tested by deciding which grid points lie in the region",
  pick: (rng, difficulty) => {
    const pts = Array.from({ length: 20 }, () => rng.int(0, 10));
    if (difficulty === "medium") {
      // B = A + (2u, 2v), so the perpendicular bisector of AB passes through grid points M + t(−v, u)
      const [u, v] = [rng.int(-3, 3), rng.int(-3, 3)];
      const t = rng.pick([-2, -1, 1, 2]);
      pts[2] = pts[0] + 2 * u;
      pts[3] = pts[1] + 2 * v;
      pts[6] = pts[0] + u - t * v;
      pts[7] = pts[1] + v + t * u;
      // move it to a random candidate's place, so it isn't always P
      const k = 3 + rng.int(0, NAMES.length - 1);
      [pts[6], pts[7], pts[2 * k], pts[2 * k + 1]] = [pts[2 * k], pts[2 * k + 1], pts[6], pts[7]];
    }
    return { pts, r: rng.int(3, 6) };
  },
  accept: ({ pts, r }, difficulty) => {
    if (pts.some((c) => c < 0 || c > 10)) return false;
    const all: string[] = [];
    for (let i = 0; i < 10; i++) all.push(`${pts[2 * i]},${pts[2 * i + 1]}`);
    if (new Set(all).size !== 10) return false;
    const { A, B } = layout(pts);
    if (dist(A, B) < 4) return false;
    const res = answer(pts, r, difficulty);
    if (!res) return false;
    if (difficulty === "easy") return res.on.length >= 1 && res.on.length <= 3 && res.inside.length >= 1 && res.inside.length <= 4;
    if (difficulty === "medium") return res.equal.length >= 1 && res.equal.length <= 3 && res.inside.length >= 1 && res.inside.length <= 4;
    return res.inside.length >= 1 && res.inside.length <= 4;
  },
  build: ({ pts, r }, difficulty) => {
    const { A, B, C, cands } = layout(pts);
    const res = answer(pts, r, difficulty)!;
    const parts: QuestionPart[] = [];
    const showB = difficulty !== "easy";
    const showC = difficulty !== "easy";
    const points = [
      { at: A, label: "A" },
      ...(showB ? [{ at: B, label: "B" }] : []),
      ...(showC ? [{ at: C, label: "C" }] : []),
      ...cands.map((p, i) => ({ at: p, label: NAMES[i] }))
    ];
    const svg = renderGraph({ x: [0, 10], y: [0, 10], points });
    const list = `${NAMES.slice(0, -1).join(", ")} and ${NAMES[NAMES.length - 1]}`;
    const coords = (name: string, p: Pt) => `\\(${name}(${p[0]}, ${p[1]})\\)`;
    const where = cands.map((p, i) => coords(NAMES[i], p)).join(", ");
    let stem: string;
    if (difficulty === "easy") {
      stem = `The grid shows the point ${coords("A", A)} and the points ${where}\nThe grid is drawn in centimetres.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `The locus of points exactly ${r} cm from \\(A\\) is a circle. Which of the points ${list} lie on this locus?`,
          boxes: [{ id: "on", label: "", answer: setOf(res.on) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${res.on.join(", ")} only`],
          explanation: `Work out each distance from \\(A\\) with Pythagoras: ${cands.map((p, i) => `\\(${NAMES[i]}\\): \\(${+dist(p, A).toFixed(2)}\\)`).join(", ")}\nExactly ${r} cm: ${res.on.join(", ")}`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Which of the points are less than ${r} cm from \\(A\\)?`,
          boxes: [{ id: "in", label: "", answer: setOf(res.inside) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for ${res.inside.join(", ")} only`],
          explanation: `Less than ${r} cm (inside the circle): ${res.inside.join(", ")}`
        }
      );
    } else if (difficulty === "medium") {
      stem = `The grid shows the points ${coords("A", A)}, ${coords("B", B)}, ${coords("C", C)} and ${where}\nThe grid is drawn in centimetres.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Which of the points ${list} are the same distance from \\(A\\) as from \\(B\\)?`,
          boxes: [{ id: "eq", label: "", answer: setOf(res.equal) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${res.equal.join(", ")} only (they lie on the perpendicular bisector of \\(AB\\))`],
          explanation: `Points the same distance from \\(A\\) and \\(B\\) lie on the perpendicular bisector of \\(AB\\): ${res.equal.join(", ")}`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Which of the points are nearer to \\(A\\) than to \\(B\\) and also less than ${r} cm from \\(C\\)?`,
          boxes: [{ id: "in", label: "", answer: setOf(res.inside) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for ${res.inside.join(", ")} only`],
          explanation: `Nearer to \\(A\\): on \\(A\\)'s side of the perpendicular bisector of \\(AB\\). Less than ${r} cm from \\(C\\): inside the circle, centre \\(C\\), radius ${r} cm.\n${cands.map((p, i) => `\\(${NAMES[i]}\\): \\(${+dist(p, A).toFixed(2)}\\) from \\(A\\), \\(${+dist(p, B).toFixed(2)}\\) from \\(B\\), \\(${+dist(p, C).toFixed(2)}\\) from \\(C\\)`).join("\n")}\nBoth conditions: ${res.inside.join(", ")}`
        }
      );
    } else {
      stem = `The grid shows the points ${coords("A", A)}, ${coords("B", B)}, ${coords("C", C)} and ${where}\nThe grid is drawn in centimetres.`;
      parts.push({
        id: "a",
        label: "",
        stem: `Which of the points ${list} are nearer to \\(A\\) than to \\(B\\), more than ${r} cm from \\(C\\), and nearer to the \\(x\\)-axis than to the \\(y\\)-axis?`,
        boxes: [{ id: "in", label: "", answer: setOf(res.inside) }],
        rule: { kind: "all", marks: 3 },
        markScheme: [`B3 for ${res.inside.join(", ")} only`],
        explanation: `Nearer to \\(A\\) than \\(B\\): \\(A\\)'s side of the perpendicular bisector of \\(AB\\).\nMore than ${r} cm from \\(C\\): outside the circle, centre \\(C\\), radius ${r} cm.\nNearer to the \\(x\\)-axis than the \\(y\\)-axis: below the line \\(y = x\\) (the bisector of the angle between the axes).\n${cands.map((p, i) => `\\(${NAMES[i]}\\): \\(${+dist(p, A).toFixed(2)}\\) from \\(A\\), \\(${+dist(p, B).toFixed(2)}\\) from \\(B\\), \\(${+dist(p, C).toFixed(2)}\\) from \\(C\\)`).join("\n")}\nAll three conditions: ${res.inside.join(", ")}`
      });
    }
    return { stem, diagram: { svg, alt: `A centimetre grid from 0 to 10 on both axes showing the labelled points given in the question.` }, parts };
  }
});
