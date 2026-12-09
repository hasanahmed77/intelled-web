// I5, I6: quadratic inequalities (pattern catalogue: inequalities.md).
// M1 rearranging/factorising, A1 both critical values (one working box worth 2), A1 the region;
// a correct final answer gets all 3. Outside regions must be two separate inequalities.
// Easy: x² + bx + c op 0 with whole-number critical values. Medium: needs rearranging first.
// Hard: a leading coefficient of 2 or 3 (a fractional critical value), then (b) the values that
// also satisfy a linear inequality (I6, B2).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { polyLatex } from "../../../lib/algebra";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";
import { OPS, opLatex, ratText, type Op } from "../../../lib/inequalities";

type Params = { a: number; u: number; r: number; op: number; k: number; lin: boolean };

/** The region for a x² + … op 0 (a > 0) with critical values lo < hi, as spec text and LaTeX. */
function region(op: Op, lo: [number, number], hi: [number, number]): { value: string; latex: string; inside: boolean } {
  const inside = op.startsWith("<");
  const eq = op.includes("=");
  const [L, H] = [ratText(...lo), ratText(...hi)];
  const [Ll, Hl] = [solutionLatex(...lo), solutionLatex(...hi)];
  if (inside) {
    const s: Op = eq ? "<=" : "<";
    return { value: `${L} ${s} x ${s} ${H}`, latex: `${Ll} ${opLatex(s)} x ${opLatex(s)} ${Hl}`, inside };
  }
  const [a, b]: Op[] = eq ? ["<=", ">="] : ["<", ">"];
  return { value: `x ${a} ${L} or x ${b} ${H}`, latex: `x ${opLatex(a)} ${Ll} \\text{ or } x ${opLatex(b)} ${Hl}`, inside };
}

const ineq = (value: string): InequalitySpec => ({ type: "inequality", variable: "x", value });

export default defineTemplate<Params>({
  id: "mb1-inequalities-quadratic",
  subject: "maths-b",
  paper: 1,
  topic: "inequalities",
  specRefs: ["3K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "I5: solve a quadratic inequality; I6: values satisfying a quadratic and a linear inequality",
  pick: (rng, difficulty) => ({
    a: difficulty === "hard" ? rng.pick([2, 3]) : 1,
    u: rng.int(-9, 9),
    r: rng.int(-7, 7),
    op: rng.int(0, 3),
    k: rng.int(1, 3),
    lin: rng.bool()
  }),
  accept: ({ a, u, r }, difficulty) => {
    // factors (a x − u)(x − r): critical values u/a and r
    if (u === 0 && r === 0) return false;
    if (u === a * r) return false;
    if (difficulty === "hard") return reduced(u, a)[1] === a && Math.abs(u / a - r) > 2;
    return u !== -r && Math.abs(u - r) >= 2;
  },
  build: ({ a, u, r, op: opIndex, k, lin }, difficulty) => {
    const op: Op = OPS[opIndex];
    // a x² + B x + C = (a x − u)(x − r)
    const B = -(a * r + u);
    const C = u * r;
    const cvs: Array<[number, number]> = [reduced(u, a), [r, 1]];
    cvs.sort((p, q) => p[0] / p[1] - q[0] / q[1]);
    const [lo, hi] = cvs;
    let shown: string;
    let rearranged = "";
    if (difficulty === "medium") {
      // x² op −B x − C, or x(x + B) op −C
      shown = C !== 0 && B !== 0 && (u + r) % 2 === 0 ? `x(${polyLatex([1, B])}) ${opLatex(op)} ${-C}` : `x^{2} ${opLatex(op)} ${polyLatex([-B, -C]) || "0"}`;
      rearranged = `Rearrange so one side is 0: \\(${polyLatex([1, B, C])} ${opLatex(op)} 0\\)\n`;
    } else {
      shown = `${polyLatex([a, B, C])} ${opLatex(op)} 0`;
    }
    const factorised = a === 1 ? `(x${r === 0 ? "" : r > 0 ? ` - ${r}` : ` + ${-r}`})(x${u === 0 ? "" : u > 0 ? ` - ${u}` : ` + ${-u}`})` : `(${a}x${u > 0 ? ` - ${u}` : ` + ${-u}`})(x${r === 0 ? "" : r > 0 ? ` - ${r}` : ` + ${-r}`})`;
    const ans = region(op, lo, hi);
    const flipped = region(({ "<": ">", "<=": ">=", ">": "<", ">=": "<=" } as const)[op], lo, hi);
    const cvText = `\\(x = ${solutionLatex(...lo)}\\) and \\(x = ${solutionLatex(...hi)}\\)`;
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: difficulty === "hard" ? "(a)" : "",
        stem: difficulty === "hard" ? `Solve \\(${shown}\\)` : "",
        boxes: [
          { id: "cv", label: "Working: the critical values", answer: { type: "set" as const, items: cvs.map(([p, q]) => solutionSpec(p, q)) } },
          {
            id: "ans",
            label: "",
            answer: ineq(ans.value),
            commonErrors: [
              {
                match: ineq(flipped.value),
                feedback: ans.inside
                  ? "The graph of a positive quadratic is below the x-axis between the critical values, so the answer is between them."
                  : "The graph of a positive quadratic is above the x-axis outside the critical values, so the answer is two separate inequalities."
              }
            ]
          }
        ],
        rule: { kind: "final" as const, final: "ans", marks: 3, method: [{ box: "cv", marks: 2 }] },
        markScheme: [
          `M1 for ${difficulty === "medium" ? `rearranging to \\(${polyLatex([1, B, C])} ${opLatex(op)} 0\\) and ` : ""}factorising: \\(${factorised}\\) (oe)`,
          `A1 for the critical values ${cvText}`,
          `A1 for \\(${ans.latex}\\)${ans.inside ? "" : " (two separate inequalities, not one chain)"}`,
          "(all 3 marks for the correct final answer)"
        ],
        explanation: `${rearranged}Factorise: \\(${factorised} ${opLatex(op)} 0\\)\nCritical values: ${cvText}\nThe graph of \\(y = ${polyLatex([a, B, C])}\\) is a U shape crossing the x-axis at these values; it is ${op.startsWith("<") ? "below" : "above"} the axis ${ans.inside ? "between them" : "outside them"}.\n\\(${ans.latex}\\)`
      }
    ];
    if (difficulty === "hard") {
      // (b) with a linear inequality: inside → x > k-ish inside the interval; outside → x < k beyond hi
      const loV = lo[0] / lo[1];
      const hiV = hi[0] / hi[1];
      let linOp: Op;
      let K: number;
      let both: { value: string; latex: string };
      const qEq = op.includes("=");
      const qs: Op = qEq ? "<=" : "<";
      if (ans.inside) {
        // an integer strictly between the critical values
        const ints: number[] = [];
        for (let n = Math.ceil(loV); n <= Math.floor(hiV); n++) if (n > loV && n < hiV) ints.push(n);
        K = ints[Math.min(ints.length - 1, k % ints.length)];
        linOp = lin ? ">" : ">=";
        both = {
          value: `${K} ${linOp === ">" ? "<" : "<="} x ${qs} ${ratText(...hi)}`,
          latex: `${K} ${opLatex(linOp === ">" ? "<" : "<=")} x ${opLatex(qs)} ${solutionLatex(...hi)}`
        };
      } else {
        K = Math.floor(hiV) + k + 1;
        linOp = lin ? "<" : "<=";
        const [o1, o2]: Op[] = qEq ? ["<=", "<="] : ["<", "<"];
        both = {
          value: `x ${o1} ${ratText(...lo)} or ${ratText(...hi)} ${o2} x ${linOp} ${K}`,
          latex: `x ${opLatex(o1)} ${solutionLatex(...lo)} \\text{ or } ${solutionLatex(...hi)} ${opLatex(o2)} x ${opLatex(linOp)} ${K}`
        };
      }
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find the set of values of \\(x\\) that satisfy both \\(${shown}\\) and \\(x ${opLatex(linOp)} ${K}\\)`,
        boxes: [{ id: "both", label: "", answer: ineq(both.value) }],
        // B2 on the paper (B1 for one part); one answer box here, so both marks or none
        rule: { kind: "all" as const, marks: 2 },
        markScheme: [`B2 for \\(${both.latex}\\)`],
        explanation: `Keep the values from (a) that also satisfy \\(x ${opLatex(linOp)} ${K}\\) (a number line helps).\n\\(${both.latex}\\)`
      });
    }
    return {
      stem: difficulty === "hard" ? "" : `Solve \\(${shown}\\)`,
      parts
    };
  }
});
