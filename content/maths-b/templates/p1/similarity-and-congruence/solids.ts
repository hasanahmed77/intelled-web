// SC2: areas and volumes of similar figures (pattern catalogue: similarity-and-congruence.md).
// Easy: length scale factor from two lengths; an area (M1 k², A1) or a volume (M1 k³, A1).
// Medium: two surface areas give the volume of the other solid (M1 √ for the length factor, M1 cubed, A1).
// Hard: two volumes give the area factor, or the sum of two volumes and the area ratio give one volume
// (M1 length factor, M1 volume factor, M1 sharing the total, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { p: number; q: number; base: number; v: number; obj: number };

const OBJECTS = ["solids", "jugs", "statues", "tins", "bottles", "cones", "boxes"];
const fmt = (v: number) => String(Number(v.toPrecision(10)));
const frac = (p: number, q: number) => `\\frac{${p}}{${q}}`;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export default defineTemplate<Params>({
  id: "mb1-similarity-and-congruence-solids",
  subject: "maths-b",
  paper: 1,
  topic: "similarity-and-congruence",
  specRefs: ["6G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC2: lengths, areas and volumes of similar shapes and solids",
  // lengths in the ratio p : q (A : B), small coprime numbers
  pick: (rng) => ({ p: rng.int(1, 6), q: rng.int(1, 6), base: rng.int(2, 40), v: rng.int(0, 1), obj: rng.int(0, OBJECTS.length - 1) }),
  accept: ({ p, q }) => p !== q && gcd(p, q) === 1,
  build: ({ p, q, base, v, obj }, difficulty) => {
    const parts: QuestionPart[] = [];
    const plural = OBJECTS[obj];
    let stem: string;
    if (difficulty === "easy") {
      // heights hA = base·p, hB = base·q; area or volume of A given (a multiple of p² or p³), find B's
      const [hA, hB] = [base * p, base * q];
      if (v === 0) {
        const aA = p * p * (obj + 3);
        const aB = q * q * (obj + 3);
        stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe height of \\(A\\) is ${hA} cm and the height of \\(B\\) is ${hB} cm.\nThe surface area of \\(A\\) is ${aA} cm\\(^{2}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the surface area of \\(B\\)",
          boxes: [{ id: "a", label: "", answer: { type: "number", value: aB }, commonErrors: [{ match: { type: "number", value: (aA * q) / p }, feedback: "Areas scale by the square of the length scale factor." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\left(${frac(q, p)}\\right)^{2}\\) (oe)`, `A1 for ${aB}`],
          explanation: `Length scale factor \\(= ${frac(hB, hA)} = ${frac(q, p)}\\)\nArea of \\(B = ${aA} \\times \\left(${frac(q, p)}\\right)^{2} = ${aB}\\) cm\\(^{2}\\)`
        });
      } else {
        const vA = p ** 3 * (obj + 2);
        const vB = q ** 3 * (obj + 2);
        stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe height of \\(A\\) is ${hA} cm and the height of \\(B\\) is ${hB} cm.\nThe volume of \\(A\\) is ${vA} cm\\(^{3}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the volume of \\(B\\)",
          boxes: [{ id: "v", label: "", answer: { type: "number", value: vB }, commonErrors: [{ match: { type: "number", value: (vA * q) / p }, feedback: "Volumes scale by the cube of the length scale factor." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\left(${frac(q, p)}\\right)^{3}\\) (oe)`, `A1 for ${vB}`],
          explanation: `Length scale factor \\(= ${frac(hB, hA)} = ${frac(q, p)}\\)\nVolume of \\(B = ${vA} \\times \\left(${frac(q, p)}\\right)^{3} = ${vB}\\) cm\\(^{3}\\)`
        });
      }
      return { stem, parts };
    }
    if (difficulty === "medium") {
      // surface areas p²·m and q²·m; volume of A p³·n; volume of B q³·n
      const m = (obj + 2) * (v + 1);
      const n = base;
      const [aA, aB, vA, vB] = [p * p * m, q * q * m, p ** 3 * n, q ** 3 * n];
      stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe surface area of \\(A\\) is ${aA} cm\\(^{2}\\) and the surface area of \\(B\\) is ${aB} cm\\(^{2}\\)\nThe volume of \\(A\\) is ${vA} cm\\(^{3}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Work out the volume of \\(B\\)",
        boxes: [
          { id: "k", label: "Working: the length scale factor from \\(A\\) to \\(B\\)", answer: { type: "number", value: q / p, accuracy: { kind: "sf", sf: 3 } } },
          { id: "v", label: "Volume of \\(B\\):", answer: { type: "number", value: vB }, commonErrors: [{ match: { type: "number", value: (vA * aB) / aA, accuracy: { kind: "sf", sf: 3 } }, feedback: "The areas give the square of the length scale factor: take the square root, then cube." }] }
        ],
        rule: { kind: "final", final: "v", marks: 3, method: [{ box: "k", marks: 1 }] },
        markScheme: [`M1 for \\(\\sqrt{${frac(aB, aA)}}\\) \\((= ${frac(q, p)})\\)`, `M1 for \\(${vA} \\times \\left(${frac(q, p)}\\right)^{3}\\)`, `A1 for ${vB}`],
        explanation: `Area scale factor \\(= ${frac(aB, aA)} = ${frac(q * q, p * p)}\\), so the length scale factor is \\(${frac(q, p)}\\)\nVolume scale factor \\(= \\left(${frac(q, p)}\\right)^{3} = ${frac(q ** 3, p ** 3)}\\)\nVolume of \\(B = ${vA} \\times ${frac(q ** 3, p ** 3)} = ${vB}\\) cm\\(^{3}\\)`
      });
      return { stem, parts };
    }
    if (v === 0) {
      // volumes p³·n and q³·n; surface area of B q²·m: find the surface area of A; then a length
      const n = base;
      const m = obj + 2;
      const [vA, vB, aA, aB] = [p ** 3 * n, q ** 3 * n, p * p * m, q * q * m];
      const hB = q * (obj + 3);
      stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe volume of \\(A\\) is ${vA} cm\\(^{3}\\) and the volume of \\(B\\) is ${vB} cm\\(^{3}\\)\nThe surface area of \\(B\\) is ${aB} cm\\(^{2}\\) and the height of \\(B\\) is ${hB} cm.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the surface area of \\(A\\)",
          boxes: [
            { id: "k", label: "Working: the length scale factor from \\(B\\) to \\(A\\)", answer: { type: "number", value: p / q, accuracy: { kind: "sf", sf: 3 } } },
            { id: "a", label: "Surface area of \\(A\\):", answer: { type: "number", value: aA } }
          ],
          rule: { kind: "final", final: "a", marks: 3, method: [{ box: "k", marks: 1 }] },
          markScheme: [`M1 for \\(\\sqrt[3]{${frac(vA, vB)}}\\) \\((= ${frac(p, q)})\\)`, `M1 for \\(${aB} \\times \\left(${frac(p, q)}\\right)^{2}\\)`, `A1 for ${aA}`],
          explanation: `Volume scale factor \\(= ${frac(vA, vB)} = ${frac(p ** 3, q ** 3)}\\), so the length scale factor is \\(${frac(p, q)}\\)\nSurface area of \\(A = ${aB} \\times ${frac(p * p, q * q)} = ${aA}\\) cm\\(^{2}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the height of \\(A\\)",
          boxes: [{ id: "h", label: "", answer: { type: "number", value: (hB * p) / q } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt((hB * p) / q)} (ft their length scale factor)`],
          explanation: `\\(${hB} \\times ${frac(p, q)} = ${fmt((hB * p) / q)}\\) cm`
        }
      );
      return { stem, parts };
    }
    // the sum of the volumes and the areas: share the total in the ratio p³ : q³
    const m = obj + 3;
    const n = base;
    const [aA, aB, vA, vB] = [p * p * m, q * q * m, p ** 3 * n, q ** 3 * n];
    stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe surface area of \\(A\\) is ${aA} cm\\(^{2}\\) and the surface area of \\(B\\) is ${aB} cm\\(^{2}\\)\nThe total volume of \\(A\\) and \\(B\\) together is ${vA + vB} cm\\(^{3}\\)`;
    parts.push({
      id: "a",
      label: "",
      stem: "Work out the volume of \\(B\\)",
      boxes: [
        { id: "ratio", label: "Working: the volume of \\(B\\) as a fraction of the total volume", answer: { type: "number", value: q ** 3 / (p ** 3 + q ** 3), accuracy: { kind: "sf", sf: 3 } } },
        { id: "v", label: "Volume of \\(B\\):", answer: { type: "number", value: vB } }
      ],
      rule: { kind: "final", final: "v", marks: 4, method: [{ box: "ratio", marks: 2 }] },
      markScheme: [`M1 for the length ratio \\(${p} : ${q}\\) from \\(\\sqrt{${frac(aB, aA)}}\\)`, `M1 for the volume ratio \\(${p ** 3} : ${q ** 3}\\)`, `M1 for \\(${vA + vB} \\times ${frac(q ** 3, p ** 3 + q ** 3)}\\)`, `A1 for ${vB}`],
      explanation: `Areas \\(${aA} : ${aB} = ${p * p} : ${q * q}\\), so lengths are in the ratio \\(${p} : ${q}\\) and volumes in the ratio \\(${p ** 3} : ${q ** 3}\\)\nVolume of \\(B = ${vA + vB} \\times ${frac(q ** 3, p ** 3 + q ** 3)} = ${vB}\\) cm\\(^{3}\\)`
    });
    return { stem, parts };
  }
});
