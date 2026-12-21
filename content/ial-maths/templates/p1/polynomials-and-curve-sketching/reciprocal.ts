// PC2 + PC4: asymptotes and axis intercepts of y = k/(x − a) + b (pattern catalogue: polynomials-and-curve-sketching.md).
// The sketch itself needs drawing input (M-9); its features are asked as values meanwhile.
// Spec: 1G Graphs of y = k/x and translations.
import { defineTemplate } from "@/features/content/template";
import type { AnswerSpec } from "@/features/marking/types";
import { Q, add, div, exactQ, expr, fracLatex, neg, type Pattern } from "../../../lib/common";

/** easy: numeric k, b = 0; medium: k a positive constant (symbol), a = 0, b ≠ 0; hard: numeric k < 0, a, b ≠ 0. */
type Params = { k: number; a: number; b: number; symbolic: boolean };

const rl = (r: [number, number]) => fracLatex(r[0], r[1]);
const shift = (a: number) => (a === 0 ? "x" : `x ${a < 0 ? "+" : "-"} ${Math.abs(a)}`);

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { k: rng.pick([-1, 1]) * rng.int(1, 12), a: rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), b: 0, symbolic: false };
    if (difficulty === "medium") return { k: 1, a: rng.int(-4, 4), b: rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), symbolic: true };
    return { k: -rng.int(1, 12), a: rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]), b: rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), symbolic: false };
  },
  accept(v) {
    if (v.symbolic) return true;
    // hard: the y intercept is a fraction
    return v.b === 0 || v.k % v.a !== 0;
  },
  build(v) {
    const eqL = `y = ${!v.symbolic && v.k < 0 ? "-" : ""}\\frac{${v.symbolic ? "k" : Math.abs(v.k)}}{${shift(v.a)}}${v.b === 0 ? "" : ` ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}`}`;
    type Box = { id: string; label: string; answer: AnswerSpec };
    const boxes: Box[] = [
      { id: "vert", label: "Vertical asymptote:", answer: { type: "equation", value: `x = ${v.a}`, variables: ["x", "y"] } },
      { id: "horiz", label: "Horizontal asymptote:", answer: { type: "equation", value: `y = ${v.b}`, variables: ["x", "y"] } }
    ];
    const marks: Record<string, number> = { vert: 1, horiz: 1 };
    const scheme = [`B1 for \\(x = ${v.a}\\)`, `B1 for \\(y = ${v.b}\\)`];
    const why: string[] = [`The curve is not defined at \\(x = ${v.a}\\), so \\(x = ${v.a}\\) is a vertical asymptote. As \\(x \\to \\pm\\infty\\) the fraction tends to 0, so \\(y = ${v.b}\\) is the horizontal asymptote.`];
    if (v.b !== 0) {
      // x-intercept: k/(x − a) = −b ⇒ x = a − k/b
      if (v.symbolic) {
        const kb = v.b < 0 ? `\\frac{k}{${-v.b}}` : `-\\frac{k}{${v.b}}`;
        const xL = v.a === 0 ? kb : `${v.a} ${kb.startsWith("-") ? kb.replace("-", "- ") : `+ ${kb}`}`;
        const solved = v.a === 0 ? `\\(x = ${kb}\\)` : `\\(${shift(v.a)} = ${kb}\\) and \\(x = ${xL}\\)`;
        boxes.push({ id: "xint", label: "Point where the curve crosses the \\(x\\)-axis \\((x, y) =\\)", answer: { type: "tuple", items: [expr(`(${v.a}) - k/(${v.b})`, ["k"]), exactQ(Q(0))] } });
        scheme.push(`B1 for \\(\\left(${xL}, 0\\right)\\)`);
        why.push(`It crosses the \\(x\\)-axis where \\(\\frac{k}{${shift(v.a)}} = ${-v.b}\\), so ${solved}.`);
      } else {
        const x0 = add(Q(v.a), neg(div(Q(v.k), Q(v.b))));
        boxes.push({ id: "xint", label: "Point where the curve crosses the \\(x\\)-axis \\((x, y) =\\)", answer: { type: "tuple", items: [exactQ(x0), exactQ(Q(0))] } });
        scheme.push(`B1 for \\(\\left(${rl(x0)}, 0\\right)\\)`);
        why.push(`It crosses the \\(x\\)-axis where \\(\\frac{${v.k}}{${shift(v.a)}} = ${-v.b}\\), so \\(${shift(v.a)} = ${rl(div(Q(v.k), Q(-v.b)))}\\) and \\(x = ${rl(x0)}\\).`);
      }
      marks.xint = 1;
    }
    if (v.a !== 0 && v.symbolic) {
      const kOverA = v.a > 0 ? `-\\frac{k}{${v.a}}` : `\\frac{k}{${-v.a}}`;
      const yL = `${kOverA} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}`;
      boxes.push({ id: "yint", label: "Point where the curve crosses the \\(y\\)-axis \\((x, y) =\\)", answer: { type: "tuple", items: [exactQ(Q(0)), expr(`-k/(${v.a}) + (${v.b})`, ["k"])] } });
      marks.yint = 1;
      scheme.push(`B1 for \\(\\left(0, ${yL}\\right)\\)`);
      why.push(`At \\(x = 0\\): \\(y = \\frac{k}{${-v.a}} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)} = ${yL}\\).`);
    } else if (v.a !== 0) {
      const y0 = add(div(Q(v.k), Q(-v.a)), Q(v.b));
      boxes.push({ id: "yint", label: "Point where the curve crosses the \\(y\\)-axis \\((x, y) =\\)", answer: { type: "tuple", items: [exactQ(Q(0)), exactQ(y0)] } });
      marks.yint = 1;
      scheme.push(`B1 for \\(\\left(0, ${rl(y0)}\\right)\\)`);
      why.push(`At \\(x = 0\\): \\(y = \\frac{${v.k}}{${-v.a}}${v.b === 0 ? "" : ` ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}`} = ${rl(y0)}\\).`);
    }
    return {
      stem: `The curve \\(C\\) has equation \\(${eqL}\\)${v.symbolic ? ", where \\(k\\) is a positive constant" : ""}, \\(x \\ne ${v.a}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `When \\(C\\) is sketched, the sketch must show its asymptotes and where it meets the coordinate axes.\nGive the equations of the asymptotes and the coordinates of ${boxes.length > 3 ? "the points" : "the point"} where \\(C\\) meets the axes${v.symbolic ? " (in terms of \\(k\\) where needed)" : ""}.`,
          boxes,
          rule: { kind: "each", marks },
          markScheme: scheme,
          explanation: why.join(" ")
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-polynomials-and-curve-sketching-reciprocal",
  subject: "ial-maths",
  paper: 1,
  topic: "polynomials-and-curve-sketching",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PC2 and PC4: asymptotes and intercepts of a reciprocal graph",
  ...pattern
});
