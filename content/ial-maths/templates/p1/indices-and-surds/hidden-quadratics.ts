// IS4: equations that are quadratics in √x or a power of x (pattern catalogue: indices-and-surds.md).
// Spec: 1A Laws of indices for rational exponents (1.1).
import { defineTemplate } from "@/features/content/template";
import type { SetSpec } from "@/features/marking/types";
import { Q, fracLatex, mul, valueQ, exactQ, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/**
 * u = √x (easy, hard) or u = x³ / x^{2/3} (medium). The quadratic in u has roots u1, u2.
 * easy: a x − b√x + c = 0; medium: in x³ or x^{2/3}; hard: q√x + c/√x = b, one root may be negative.
 */
type Params = { kind: "sqrt" | "cube" | "twothirds" | "recip"; u1: Rat; u2: Rat };

const isPos = (r: Rat) => r[0] > 0;
const setOf = (rs: Rat[]): SetSpec => ({ type: "set", items: rs.map(exactQ) });
const termL = (c: number, body: string, first = false) => {
  if (c === 0) return "";
  const mag = Math.abs(c) === 1 && body ? "" : `${Math.abs(c)}`;
  if (first) return `${c < 0 ? "-" : ""}${mag}${body}`;
  return ` ${c < 0 ? "-" : "+"} ${mag}${body}`;
};

/** Integer quadratic A u² + B u + C with roots u1, u2 (A = product of denominators). */
function quad(v: Params) {
  const [p1, q1] = v.u1;
  const [p2, q2] = v.u2;
  return { A: q1 * q2, B: -(p1 * q2 + p2 * q1), C: p1 * p2 };
}

/** The x values from each root, and which roots give none. */
function solutions(v: Params): Rat[] {
  const out: Rat[] = [];
  for (const u of [v.u1, v.u2]) {
    if (v.kind === "cube") out.push(Q(Math.round(Math.cbrt(u[0])), Math.round(Math.cbrt(u[1]))));
    else if (v.kind === "twothirds") {
      if (isPos(u)) out.push(Q(Math.round(Math.sqrt(u[0])) ** 3, Math.round(Math.sqrt(u[1])) ** 3));
    } else if (isPos(u)) out.push(mul(u, u));
  }
  return out.sort((a, b) => a[0] / a[1] - b[0] / b[1]);
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      const [a, b] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      return { kind: "sqrt", u1: Q(a), u2: Q(b) };
    }
    if (difficulty === "medium") {
      if (rng.bool()) {
        const [a, b] = rng.shuffle([-3, -2, -1, 1, 2, 3]).slice(0, 2);
        return { kind: "cube", u1: Q(a ** 3), u2: Q(b ** 3) };
      }
      const [a, b] = rng.shuffle([1, 2, 3, 4]).slice(0, 2);
      return { kind: "twothirds", u1: Q(a * a), u2: Q(b * b) };
    }
    const q = rng.int(2, 5);
    const p = rng.int(1, 9);
    return { kind: "recip", u1: Q(p, q), u2: Q(rng.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6])) };
  },
  accept(v) {
    if (v.u1[0] * v.u2[1] === v.u2[0] * v.u1[1]) return false;
    if (v.kind === "recip") return v.u1[1] !== 1 && v.u1[0] % v.u1[1] !== 0 && Math.abs(quad(v).B) <= 40;
    return true;
  },
  build(v) {
    const { A, B, C } = quad(v);
    const xs = solutions(v);
    const ux = { sqrt: "\\sqrt{x}", recip: "\\sqrt{x}", cube: "x^{3}", twothirds: "x^{\\frac{2}{3}}" }[v.kind];
    const lhs = {
      sqrt: `${termL(A, "x", true)}${termL(B, "\\sqrt{x}")}${termL(C, "")} = 0`,
      cube: `${termL(A, "x^{6}", true)}${termL(B, "x^{3}")}${termL(C, "")} = 0`,
      twothirds: `${termL(A, "x^{\\frac{4}{3}}", true)}${termL(B, "x^{\\frac{2}{3}}")}${termL(C, "")} = 0`,
      recip: `${termL(A, "\\sqrt{x}", true)}${C < 0 ? " - " : " + "}\\frac{${Math.abs(C)}}{\\sqrt{x}} = ${-B}`
    }[v.kind];
    const condition = v.kind === "twothirds" ? ", \\(x > 0\\)" : "";
    const uL = (u: Rat) => fracLatex(u[0], u[1]);
    const rejected = [v.u1, v.u2].filter((u) => (v.kind === "sqrt" || v.kind === "recip" ? !isPos(u) : v.kind === "twothirds" ? !isPos(u) : false));
    const commonErrors = [
      ...(rejected.length
        ? [{ match: setOf([...xs, mul(rejected[0], rejected[0])]), feedback: `\\(\\sqrt{x}\\) cannot be negative, so \\(\\sqrt{x} = ${uL(rejected[0])}\\) gives no solution.` }]
        : []),
      ...(v.kind !== "cube" ? [{ match: setOf([v.u1, v.u2]), feedback: `These are the values of \\(${ux}\\), not of \\(x\\).` }] : [])
    ];
    const quadL = `${termL(A, "u^{2}", true)}${termL(B, "u")}${termL(C, "")} = 0`;
    const undo = (u: Rat) => {
      if (v.kind === "cube") return `\\(x^{3} = ${uL(u)}\\) gives \\(x = ${uL(Q(Math.round(Math.cbrt(u[0])), Math.round(Math.cbrt(u[1]))))}\\)`;
      if (!isPos(u)) return `\\(${ux} = ${uL(u)}\\) is impossible (\\(${ux}\\) is never negative)`;
      if (v.kind === "twothirds") return `\\(x^{\\frac{2}{3}} = ${uL(u)}\\) gives \\(x = ${uL(u)}^{\\frac{3}{2}} = ${uL(Q(Math.round(Math.sqrt(u[0])) ** 3, Math.round(Math.sqrt(u[1])) ** 3))}\\)`;
      return `\\(\\sqrt{x} = ${uL(u)}\\) gives \\(x = ${uL(mul(u, u))}\\)`;
    };
    return {
      stem: "Show each step of your working: an answer from a calculator alone earns no marks.",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find all the solutions of\n\\(${lhs}\\)${condition}`,
          boxes: [
            { id: "u", label: `Values of \\(${ux}\\):`, answer: { type: "set", items: [valueQ(v.u1), valueQ(v.u2)] } },
            { id: "x", label: "\\(x =\\)", answer: setOf(xs), commonErrors }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "u", marks: 2 }] },
          markScheme: [
            `M1 A1 (2 marks) for the values of \\(${ux}\\): \\(${uL(v.u1)}\\) and \\(${uL(v.u2)}\\), from \\(${quadL}\\) with \\(u = ${ux}\\)`,
            `M1 A1 (4 marks in all) for \\(x = ${xs.map(uL).join(",\\ ")}\\) only${rejected.length ? ` (the negative value of \\(\\sqrt{x}\\) rejected)` : ""}`
          ],
          explanation: `${v.kind === "recip" ? "Multiply every term by \\(\\sqrt{x}\\) and collect on one side. " : ""}Let \\(u = ${ux}\\)${v.kind === "sqrt" || v.kind === "recip" ? ", so \\(x = u^{2}\\)" : v.kind === "cube" ? ", so \\(x^{6} = u^{2}\\)" : ", so \\(x^{\\frac{4}{3}} = u^{2}\\)"}: the equation becomes \\(${quadL}\\), which factorises with roots \\(u = ${uL(v.u1)}\\) and \\(u = ${uL(v.u2)}\\). Then ${undo(v.u1)}, and ${undo(v.u2)}. So \\(x = ${xs.map(uL).join(",\\ ")}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-indices-and-surds-hidden-quadratics",
  subject: "ial-maths",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS4: equations that are quadratics in √x or a power of x",
  ...pattern
});
