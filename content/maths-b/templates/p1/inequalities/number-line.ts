// I2: number lines and integer solutions (pattern catalogue: inequalities.md).
// Pearson asks students to draw an inequality on a number line; we can't mark a drawing, so we
// show the number line and ask for the inequality (B1 one-sided, B2 double), then the integers
// that satisfy an inequality (B1, all and no extras).
// Easy: a one-sided number line, then the integers in a given double inequality.
// Medium: a double inequality on the number line, then its integers.
// Hard: a double inequality on the number line, then solve a double linear inequality
// (M1 A1) and list its integers.
import { defineTemplate } from "@/features/content/template";
import { renderNumberLine } from "@/features/content/diagrams/graph";
import type { InequalitySpec } from "@/features/marking/types";
import { reduced, signed, solutionLatex } from "../../../lib/equations";
import { between, integersBetween, oneSided, oneSidedLatex, opLatex, ratText, type Op } from "../../../lib/inequalities";

type Params = { lo: number; hi: number; loIn: boolean; hiIn: boolean; up: boolean; b: number; c: number; L: number; U: number; lo2: number; hi2: number };

const num = (n: number) => ({ type: "number" as const, value: n });
const list = (ns: number[]) => ns.join(", ");

export default defineTemplate<Params>({
  id: "mb1-inequalities-number-line",
  subject: "maths-b",
  paper: 1,
  topic: "inequalities",
  specRefs: ["3J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "I2: read an inequality from a number line; list the integers that satisfy an inequality",
  pick: (rng) => ({
    lo: rng.int(-5, 2),
    hi: rng.int(-2, 5),
    loIn: rng.bool(),
    hiIn: rng.bool(),
    up: rng.bool(),
    b: rng.int(2, 5),
    c: rng.int(-7, 7),
    L: rng.int(-15, 5),
    U: rng.int(0, 20),
    lo2: rng.int(-6, 0),
    hi2: rng.int(1, 6)
  }),
  accept: ({ lo, hi, b, c, L, U, lo2, hi2, loIn, hiIn }, difficulty) => {
    if (hi - lo < 2) return false;
    if (difficulty === "easy") return integersBetween(lo2, loIn, hi2, hiIn).length >= 3 && hi2 - lo2 <= 8;
    if (difficulty === "medium") return true;
    if (c === 0 || U - L < 2 * b) return false;
    const [, d1] = reduced(L - c, b);
    const [, d2] = reduced(U - c, b);
    // at least one fractional end so the integer list needs thought
    if (d1 === 1 && d2 === 1) return false;
    const ints = integersBetween((L - c) / b, true, (U - c) / b, false);
    return ints.length >= 2 && ints.length <= 7;
  },
  build: (params, difficulty) => {
    const { lo, hi, loIn, hiIn, up, b, c, L, U, lo2, hi2 } = params;
    const parts = [];
    let diagram;
    if (difficulty === "easy") {
      const v = up ? lo : hi;
      const op: Op = up ? (loIn ? ">=" : ">") : hiIn ? "<=" : "<";
      const closed = op.includes("=");
      diagram = renderNumberLine({
        min: v - 5,
        max: v + 5,
        segments: [up ? { from: v, fromClosed: closed, to: Infinity } : { from: -Infinity, to: v, toClosed: closed }]
      });
      const answer = oneSided("x", op, v);
      const swapped = oneSided("x", (closed ? op[0] : `${op}=`) as Op, v);
      parts.push({
        id: "a",
        label: "(a)",
        stem: "Write down the inequality shown on the number line.",
        boxes: [{ id: "ans", label: "", answer, commonErrors: [{ match: swapped, feedback: `A ${closed ? "filled (closed)" : "hollow (open)"} circle means ${v} is ${closed ? "" : "not "}included, so use \\(${opLatex(op)}\\).` }] }],
        rule: { kind: "all" as const, marks: 1 },
        markScheme: [`B1 for \\(${oneSidedLatex("x", op, v)}\\) (oe)`],
        explanation: `The circle at ${v} is ${closed ? "filled, so " + v + " is included" : "hollow, so " + v + " is not included"}, and the arrow points ${up ? "right (bigger numbers)" : "left (smaller numbers)"}.\n\\(${oneSidedLatex("x", op, v)}\\)`
      });
      const ints = integersBetween(lo2, loIn, hi2, hiIn);
      const shown = between("n", lo2, loIn, hi2, hiIn).latex;
      const allEnds = integersBetween(lo2, true, hi2, true);
      parts.push({
        id: "b",
        label: "(b)",
        stem: `\\(n\\) is an integer such that \\(${shown}\\)\nWrite down all the possible values of \\(n\\).`,
        boxes: [
          {
            id: "ints",
            label: "",
            answer: { type: "set" as const, items: ints.map(num) },
            commonErrors: allEnds.length !== ints.length ? [{ match: { type: "set" as const, items: allEnds.map(num) }, feedback: "Check the ends: \\(<\\) means the end number is not included." }] : undefined
          }
        ],
        rule: { kind: "all" as const, marks: 1 },
        markScheme: [`B1 for ${list(ints)} (all, and no others)`],
        explanation: `\\(<\\) leaves out the end number; \\(\\leqslant\\) includes it.\n\\(n = ${list(ints)}\\)`
      });
    } else {
      diagram = renderNumberLine({ min: lo - 2, max: hi + 2, segments: [{ from: lo, fromClosed: loIn, to: hi, toClosed: hiIn }] });
      const shown = between("x", lo, loIn, hi, hiIn);
      const swapped = between("x", lo, !loIn, hi, !hiIn).spec;
      parts.push({
        id: "a",
        label: "(a)",
        stem: "Write down the inequality shown on the number line.",
        boxes: [{ id: "ans", label: "", answer: shown.spec, commonErrors: [{ match: swapped, feedback: "A filled circle means the number is included (\\(\\leqslant\\)); a hollow circle means it is not (\\(<\\))." }] }],
        rule: { kind: "all" as const, marks: 2 },
        markScheme: [`B2 for \\(${shown.latex}\\) (oe)`, "(B1 for one end correct, as Pearson; we give both marks or none: write both ends in one answer)"],
        explanation: `Left end ${lo}: ${loIn ? "filled, included" : "hollow, not included"}. Right end ${hi}: ${hiIn ? "filled, included" : "hollow, not included"}.\n\\(${shown.latex}\\)`
      });
      if (difficulty === "medium") {
        const ints = integersBetween(lo, loIn, hi, hiIn);
        parts.push({
          id: "b",
          label: "(b)",
          stem: "Write down all the integers that satisfy the inequality shown on the number line.",
          boxes: [{ id: "ints", label: "", answer: { type: "set" as const, items: ints.map(num) } }],
          rule: { kind: "all" as const, marks: 1 },
          markScheme: [`B1 for ${list(ints)} (all, and no others)`],
          explanation: `Include ${lo} only if its circle is filled, and the same for ${hi}.\n${list(ints)}`
        });
      } else {
        // L ≤ b x + c < U
        const [p1, q1] = reduced(L - c, b);
        const [p2, q2] = reduced(U - c, b);
        const value = `${ratText(p1, q1)} <= x < ${ratText(p2, q2)}`;
        const answer: InequalitySpec = { type: "inequality", variable: "x", value };
        const latex = `${solutionLatex(p1, q1)} ${opLatex("<=")} x < ${solutionLatex(p2, q2)}`;
        const ints = integersBetween((L - c) / b, true, (U - c) / b, false);
        const stemLatex = `${L} \\leqslant ${b}x${signed(c)} < ${U}`;
        const undo = c > 0 ? `Subtract ${c} from` : `Add ${-c} to`;
        parts.push({
          id: "b",
          label: "(b)",
          stem: `Solve \\(${stemLatex}\\)`,
          boxes: [
            {
              id: "solve",
              label: "",
              answer,
              commonErrors: [{ match: { type: "inequality" as const, variable: "x", value: `${ratText(L + c, b)} <= x < ${ratText(U + c, b)}` }, feedback: `${undo} all three parts: the middle has ${signed(c).trim()}, so do the opposite.` }].filter((e) => e.match.value !== value)
            }
          ],
          rule: { kind: "all" as const, marks: 2 },
          markScheme: [`M1 for ${c > 0 ? `subtracting ${c} from` : `adding ${-c} to`} all three parts: \\(${L - c} \\leqslant ${b}x < ${U - c}\\)`, `A1 for \\(${latex}\\) (oe)`],
          explanation: `${undo} all three parts: \\(${L - c} \\leqslant ${b}x < ${U - c}\\)\nDivide all three parts by ${b}: \\(${latex}\\)`
        });
        parts.push({
          id: "c",
          label: "(c)",
          stem: `Write down all the integers that satisfy \\(${stemLatex}\\)`,
          boxes: [{ id: "ints", label: "", answer: { type: "set" as const, items: ints.map(num) } }],
          rule: { kind: "all" as const, marks: 1 },
          markScheme: [`B1 for ${list(ints)} (all, and no others)`],
          explanation: `The integers from \\(${solutionLatex(p1, q1)}\\) up to but not including \\(${solutionLatex(p2, q2)}\\): ${list(ints)}`
        });
      }
    }
    void lo2;
    void hi2;
    return {
      stem: "Here is a number line.",
      diagram: { svg: diagram, alt: "A number line with an inequality shown on it using circles and a line." },
      parts
    };
  }
});
