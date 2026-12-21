// DI2 + DI3: areas between a curve and the x-axis, and between a curve and a line (pattern catalogue: definite-integration.md).
// Spec: 2K Areas using definite integrals.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, polyLatex, sub, type Pattern } from "../../../lib/common";
import { evalAt, integrate, ratL, termsL, type Term } from "../../../lib/calculus";

/**
 * easy: y = a(x − p)(q − x): the area of the region above the x-axis.
 * medium: y = a(x − r)(x − s), 0 < r < s: the total area between the curve, the x-axis, x = 0 and x = s (one part below).
 * hard: the curve y = line − (x − u)(x − w) and the line: their meeting points and the area between them.
 */
type Params = { a: number; p: number; q: number; m: number; d: number };

const absQ = (r: [number, number]): [number, number] => [Math.abs(r[0]), Math.abs(r[1])];

const pattern: Pattern<Params> = {
  pick(rng) {
    return { a: rng.int(1, 3), p: rng.int(-3, 4), q: rng.int(-2, 7), m: rng.int(-3, 3), d: rng.int(-5, 8) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.p > 0 && v.q > v.p;
    return v.q > v.p;
  },
  build(v, difficulty) {
    const quad = (A: number, B: number, C: number): Term[] => [[Q(A), Q(2)], [Q(B), Q(1)], [Q(C), Q(0)]];
    if (difficulty === "easy") {
      // y = a(x − p)(q − x) = −a x² + a(p + q)x − a p q
      const f = quad(-v.a, v.a * (v.p + v.q), -v.a * v.p * v.q);
      const F = integrate(f);
      const area = sub(evalAt(F, Q(v.q))!, evalAt(F, Q(v.p))!);
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${termsL(f)}\\). The region \\(R\\) is bounded by \\(C\\) and the \\(x\\)-axis.`,
        parts: [{
          id: "a", label: "", stem: "Find the exact area of \\(R\\).",
          boxes: [
            { id: "x", label: "Where \\(C\\) meets the \\(x\\)-axis, \\(x =\\)", answer: { type: "set", items: [exactQ(Q(v.p)), exactQ(Q(v.q))] } },
            { id: "r", label: "Area of \\(R\\):", answer: exactQ(area) }
          ],
          rule: { kind: "final", final: "r", marks: 5, method: [{ box: "x", marks: 1 }] },
          markScheme: [`B1 (1 mark) for the limits \\(x = ${v.p}\\) and \\(x = ${v.q}\\)`, `M1 A1 (on the paper) for integrating: \\(${termsL(F)}\\)`, `M1 A1 (5 in all) for \\(${ratL(area)}\\)`],
          explanation: `\\(y = ${v.a === 1 ? "" : v.a}(${polyLatex([1, -v.p])})(${v.q === 0 ? "-x" : `${v.q} - x`})\\) is 0 at \\(x = ${v.p}\\) and \\(x = ${v.q}\\), and positive between. Area \\(= \\left[${termsL(F)}\\right]_{${v.p}}^{${v.q}} = ${ratL(area)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const r = v.p, s = v.q;
      const f = quad(v.a, -v.a * (r + s), v.a * r * s);
      const F = integrate(f);
      const i1 = sub(evalAt(F, Q(r))!, evalAt(F, Q(0))!);
      const i2 = sub(evalAt(F, Q(s))!, evalAt(F, Q(r))!);
      const total = sub(i1, i2); // i2 < 0: the part below the axis
      const net = sub(evalAt(F, Q(s))!, evalAt(F, Q(0))!);
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${termsL(f)}\\). The region \\(R\\) is bounded by \\(C\\), the \\(x\\)-axis, the \\(y\\)-axis and the line \\(x = ${s}\\). Part of \\(R\\) is above the \\(x\\)-axis and part is below.`,
        parts: [{
          id: "a", label: "", stem: "Find the exact total area of \\(R\\).",
          boxes: [
            { id: "i1", label: `\\(\\int_{0}^{${r}} y\\,dx =\\)`, answer: exactQ(i1) },
            { id: "i2", label: `\\(\\int_{${r}}^{${s}} y\\,dx =\\)`, answer: exactQ(i2) },
            { id: "t", label: "Total area of \\(R\\):", answer: exactQ(total), commonErrors: [{ match: exactQ(absQ(net)), feedback: "Integrating straight from 0 to the end lets the part below the axis cancel some of the part above. Find each part separately and add their sizes." }] }
          ],
          rule: { kind: "final", final: "t", marks: 6, method: [{ box: "i1", marks: 2 }, { box: "i2", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(\\int_{0}^{${r}} y\\,dx = ${ratL(i1)}\\)`, `M1 A1 (2 marks) for \\(\\int_{${r}}^{${s}} y\\,dx = ${ratL(i2)}\\)`, `M1 A1 (6 in all) for \\(${ratL(i1)} + ${ratL(absQ(i2))} = ${ratL(total)}\\)`],
          explanation: `\\(C\\) crosses the \\(x\\)-axis at \\(x = ${r}\\), so split the integral there, using \\(\\int y\\,dx = ${termsL(F)}\\). From 0 to \\(${r}\\): \\(${ratL(i1)}\\) (above). From \\(${r}\\) to \\(${s}\\): \\(${ratL(i2)}\\) (below, so its area is \\(${ratL(absQ(i2))}\\)). Total \\(= ${ratL(total)}\\).`
        }]
      };
    }
    // line y = m x + d; curve = line − (x − u)(x − w) = −x² + (m + u + w)x + d − u w
    const u = v.p, w = v.q;
    const f = quad(-1, v.m + u + w, v.d - u * w);
    const area: [number, number] = Q((w - u) ** 3, 6);
    const lineL = polyLatex([v.m, v.d]);
    const at = (x: number) => v.m * x + v.d;
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${termsL(f)}\\) and the line \\(l\\) has equation \\(y = ${lineL}\\). The region \\(R\\) is bounded by \\(C\\) and \\(l\\).`,
      parts: [{
        id: "a", label: "", stem: "Find the \\(x\\)-coordinates of the points where \\(C\\) meets \\(l\\), and the exact area of \\(R\\).",
        boxes: [
          { id: "x", label: "\\(x =\\)", answer: { type: "set", items: [exactQ(Q(u)), exactQ(Q(w))] } },
          { id: "r", label: "Area of \\(R\\):", answer: exactQ(area) }
        ],
        rule: { kind: "each", marks: { x: 2, r: 4 } },
        markScheme: [`M1 A1 (2 marks) for \\(${polyLatex([-1, u + w, -u * w])} = 0\\), \\(x = ${u}, ${w}\\)`, `M1 (on the paper) for \\(\\int_{${u}}^{${w}}\\) (curve − line) \\(dx\\)`, `M1 A1 A1 (4 marks) for \\(${ratL(area)}\\)`],
        explanation: `Curve − line \\(= ${polyLatex([-1, u + w, -u * w])}\\), which is 0 at \\(x = ${u}\\) and \\(x = ${w}\\) (the points \\((${u}, ${at(u)})\\) and \\((${w}, ${at(w)})\\)) and positive between them. Area \\(= \\int_{${u}}^{${w}} (${polyLatex([-1, u + w, -u * w])})\\,dx = \\left[${termsL(integrate(quad(-1, u + w, -u * w)))}\\right]_{${u}}^{${w}} = ${ratL(area)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-definite-integration-areas",
  subject: "ial-maths",
  paper: 2,
  topic: "definite-integration",
  specRefs: ["2K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI2 + DI3: areas with the axis and with a line",
  ...pattern
});
