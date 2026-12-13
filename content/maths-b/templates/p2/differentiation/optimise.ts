// D5 on Paper 2: optimisation (pattern catalogue: differentiation.md).
// A box or can with a fixed volume V; S is its surface area. (a) the height in terms of x (B1),
// (b) S in terms of x only (M1 A1), (c) dS/dx (M1 A1), (d) the x that makes S least (M1 A1),
// (e) the least S (B1).
// Easy: an open box with a square base of side x. Medium: a closed box with base x by 2x.
// Hard: a closed cylinder of radius r (π in the answers, 3 s.f.).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { n: number; scale: number };

const sig3 = (v: number) => Number(v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb2-differentiation-optimise",
  subject: "maths-b",
  paper: 2,
  topic: "differentiation",
  specRefs: ["4M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "D5: surface area of a box or can with fixed volume; the least surface area by differentiation",
  pick: (rng) => ({ n: rng.int(2, 11), scale: rng.int(1, 3) }),
  accept: () => true,
  build: ({ n, scale }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      // open box, base x by x, height h: V = x² h, S = x² + 4xh = x² + 4V/x; dS/dx = 2x − 4V/x² = 0 → x³ = 2V
      const x = n * 2;
      const V = (x ** 3) / 2;
      const S = x * x + (4 * V) / x;
      const thing = ["An open box (no lid)", "An open water tank (no top)", "A storage tray with no lid"][scale - 1];
      stem = `${thing} has a square base of side \\(x\\) cm and height \\(h\\) cm.\nThe volume is ${V} cm³ and its outside surface area is \\(S\\) cm².`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find an expression for \\(h\\) in terms of \\(x\\)",
          boxes: [{ id: "h", label: "\\(h =\\)", answer: { type: "expression", value: `${V}/x^2`, variables: ["x"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(h = \\frac{${V}}{x^{2}}\\)`],
          explanation: `\\(x^{2}h = ${V}\\), so \\(h = \\frac{${V}}{x^{2}}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find an expression for \\(S\\) in terms of \\(x\\) only.",
          boxes: [{ id: "s", label: "\\(S =\\)", answer: { type: "expression", value: `x^2 + ${4 * V}/x`, variables: ["x"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for \\(S = x^{2} + 4xh\\)", `A1 for \\(S = x^{2} + \\frac{${4 * V}}{x}\\)`],
          explanation: `Base \\(x^{2}\\) and four sides \\(xh\\) (no lid): \\(S = x^{2} + 4x \\times \\frac{${V}}{x^{2}} = x^{2} + \\frac{${4 * V}}{x}\\)`
        }
      );
      parts.push(...common("x", `2*x - ${4 * V}/x^2`, `2x - \\frac{${4 * V}}{x^{2}}`, `x^{3} = ${2 * V}`, x, S));
    } else if (difficulty === "medium") {
      // closed box, base x by 2x, height h: V = 2x² h, S = 4x² + 6xh = 4x² + 3V/x; dS/dx = 8x − 3V/x² = 0 → x³ = 3V/8
      // x a multiple of 3 so that V = 8x³/3 is whole
      const x = 3 * (n - 1);
      const V = (8 * x ** 3) / 3;
      const S = 4 * x * x + (3 * V) / x;
      const thing = ["A closed box", "A sealed parcel", "A closed storage crate"][scale - 1];
      stem = `${thing} is a cuboid with a base \\(x\\) cm by \\(2x\\) cm and height \\(h\\) cm.\nThe volume is ${V} cm³ and its total surface area is \\(S\\) cm².`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find an expression for \\(h\\) in terms of \\(x\\)",
          boxes: [{ id: "h", label: "\\(h =\\)", answer: { type: "expression", value: `${V}/(2*x^2)`, variables: ["x"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(h = \\frac{${V}}{2x^{2}}\\) (oe)`],
          explanation: `\\(2x^{2}h = ${V}\\), so \\(h = \\frac{${V}}{2x^{2}}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find an expression for \\(S\\) in terms of \\(x\\) only.",
          boxes: [{ id: "s", label: "\\(S =\\)", answer: { type: "expression", value: `4*x^2 + ${3 * V}/x`, variables: ["x"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for \\(S = 2(2x^{2} + xh + 2xh)\\)", `A1 for \\(S = 4x^{2} + \\frac{${3 * V}}{x}\\)`],
          explanation: `\\(S = 2(2x \\times x) + 2(xh) + 2(2xh) = 4x^{2} + 6xh = 4x^{2} + 6x \\times \\frac{${V}}{2x^{2}} = 4x^{2} + \\frac{${3 * V}}{x}\\)`
        }
      );
      parts.push(...common("x", `8*x - ${3 * V}/x^2`, `8x - \\frac{${3 * V}}{x^{2}}`, `x^{3} = ${(3 * V) / 8}`, x, S));
    } else {
      // closed cylinder radius r, height h: V = π r² h, S = 2π r² + 2V/r; dS/dr = 4π r − 2V/r² = 0 → r³ = V/(2π)
      const V = 50 * (n + 4 * scale);
      const r = Math.cbrt(V / (2 * Math.PI));
      const S = 2 * Math.PI * r * r + (2 * V) / r;
      stem = `${["A closed can", "A closed drum", "A closed tin"][scale - 1]} is a cylinder with radius \\(r\\) cm and height \\(h\\) cm.\nThe volume of the can is ${V} cm³ and its total surface area is \\(S\\) cm².`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find an expression for \\(h\\) in terms of \\(r\\)",
          boxes: [{ id: "h", label: "\\(h =\\)", answer: { type: "expression", value: `${V}/(pi*r^2)`, variables: ["r"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(h = \\frac{${V}}{\\pi r^{2}}\\)`],
          explanation: `\\(\\pi r^{2}h = ${V}\\), so \\(h = \\frac{${V}}{\\pi r^{2}}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find an expression for \\(S\\) in terms of \\(r\\) only.",
          boxes: [{ id: "s", label: "\\(S =\\)", answer: { type: "expression", value: `2*pi*r^2 + ${2 * V}/r`, variables: ["r"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for \\(S = 2\\pi r^{2} + 2\\pi rh\\)", `A1 for \\(S = 2\\pi r^{2} + \\frac{${2 * V}}{r}\\)`],
          explanation: `\\(S = 2\\pi r^{2} + 2\\pi r \\times \\frac{${V}}{\\pi r^{2}} = 2\\pi r^{2} + \\frac{${2 * V}}{r}\\)`
        }
      );
      parts.push(...common("r", `4*pi*r - ${2 * V}/r^2`, `4\\pi r - \\frac{${2 * V}}{r^{2}}`, `r^{3} = \\frac{${V}}{2\\pi}`, sig3(r), sig3(S), true));
    }
    return { stem, parts };
  }
});

/** Parts (c)–(e): dS/dx, the minimising value and the least S. */
function common(v: string, dText: string, dLatex: string, cube: string, best: number, least: number, rounded = false): QuestionPart[] {
  const acc = rounded ? { accuracy: { kind: "sf" as const, sf: 3 } } : {};
  return [
    {
      id: "c",
      label: "(c)",
      stem: `Find \\(\\frac{dS}{d${v}}\\)`,
      boxes: [{ id: "ds", label: `\\(\\frac{dS}{d${v}} =\\)`, answer: { type: "expression", value: dText, variables: [v] } }],
      rule: { kind: "all", marks: 2 },
      markScheme: ["M1 for differentiating one term correctly", `A1 for \\(${dLatex}\\)`],
      explanation: `\\(\\frac{dS}{d${v}} = ${dLatex}\\)`
    },
    {
      id: "d",
      label: "(d)",
      stem: `Find the value of \\(${v}\\) for which \\(S\\) is least${rounded ? ", correct to 3 significant figures" : ""}.`,
      boxes: [{ id: "best", label: `\\(${v} =\\)`, answer: { type: "number", value: best, ...acc } }],
      rule: { kind: "all", marks: 2 },
      markScheme: [`M1 for \\(${dLatex} = 0\\), giving \\(${cube}\\)`, `A1 for \\(${v} = ${best}\\)`],
      explanation: `\\(${dLatex} = 0\\), so \\(${cube}\\) and \\(${v} = ${best}\\)`
    },
    {
      id: "e",
      label: "(e)",
      stem: `Find the least value of \\(S\\)${rounded ? ", correct to 3 significant figures" : ""}.`,
      boxes: [{ id: "least", label: "\\(S =\\)", answer: { type: "number", value: least, ...acc } }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${least}`],
      explanation: `Substitute \\(${v} = ${best}\\) into \\(S\\): \\(S = ${least}\\)`
    }
  ];
}
