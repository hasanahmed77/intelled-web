// SC2 on Paper 2: similar solids with calculator values (pattern catalogue: similarity-and-congruence.md).
// Easy: two heights and the volume of one: the volume of the other to 3 s.f. (M1 k³, A1).
// Medium: two surface areas and the volume of one: the volume of the other to 3 s.f. (M1 √, M1 cubed, A1).
// Hard: two surface areas and the total of the two volumes: the volume of the larger (M1 length
// ratio, M1 volume ratio, M1 share, A1); then the ratio of the heights (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { h1: number; h2: number; a1: number; a2: number; vol: number; obj: number };

const OBJECTS = ["solids", "vases", "statues", "cans", "bottles", "cones", "containers"];
const sf3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });

export default defineTemplate<Params>({
  id: "mb2-similarity-and-congruence-solids",
  subject: "maths-b",
  paper: 2,
  topic: "similarity-and-congruence",
  specRefs: ["6G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC2: volumes and areas of similar solids from heights, surface areas and a total volume",
  pick: (rng) => ({ h1: rng.int(40, 300) / 10, h2: rng.int(40, 300) / 10, a1: rng.int(150, 4000), a2: rng.int(150, 4000), vol: rng.int(200, 9000), obj: rng.int(0, OBJECTS.length - 1) }),
  accept: ({ h1, h2, a1, a2 }) => Math.abs(h1 / h2 - 1) > 0.2 && Math.abs(a1 / a2 - 1) > 0.3,
  build: ({ h1, h2, a1, a2, vol, obj }, difficulty) => {
    const parts: QuestionPart[] = [];
    const plural = OBJECTS[obj];
    let stem: string;
    if (difficulty === "easy") {
      const k = h2 / h1;
      const vB = vol * k ** 3;
      stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe height of \\(A\\) is ${h1} cm and the height of \\(B\\) is ${h2} cm.\nThe volume of \\(A\\) is ${vol} cm\\(^{3}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the volume of \\(B\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "v", label: "", answer: three(vB), commonErrors: [{ match: three(vol * k), feedback: "Volumes scale by the cube of the length scale factor." }] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\left(\\frac{${h2}}{${h1}}\\right)^{3}\\) (oe)`, `A1 for awrt ${sf3(vB)}`],
        explanation: `Length scale factor \\(= \\frac{${h2}}{${h1}}\\)\nVolume of \\(B = ${vol} \\times \\left(\\frac{${h2}}{${h1}}\\right)^{3} = ${sf3(vB)}\\) cm\\(^{3}\\)`
      });
      return { stem, parts };
    }
    const k = Math.sqrt(a2 / a1);
    if (difficulty === "medium") {
      const vB = vol * k ** 3;
      stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe surface area of \\(A\\) is ${a1} cm\\(^{2}\\) and the surface area of \\(B\\) is ${a2} cm\\(^{2}\\)\nThe volume of \\(A\\) is ${vol} cm\\(^{3}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the volume of \\(B\\), giving your answer to 3 significant figures.",
        boxes: [
          { id: "k", label: "Working: the length scale factor from \\(A\\) to \\(B\\)", answer: three(k) },
          { id: "v", label: "Volume of \\(B\\):", answer: three(vB), commonErrors: [{ match: three((vol * a2) / a1), feedback: "The areas give the square of the length scale factor: take the square root, then cube." }] }
        ],
        rule: { kind: "final", final: "v", marks: 3, method: [{ box: "k", marks: 1 }] },
        markScheme: [`M1 for \\(\\sqrt{\\frac{${a2}}{${a1}}}\\) (\\(= ${sf3(k)}\\))`, `M1 for \\(${vol} \\times\\) their length factor cubed`, `A1 for awrt ${sf3(vB)}`],
        explanation: `Length scale factor \\(= \\sqrt{\\frac{${a2}}{${a1}}} = ${sf3(k)}\\ldots\\)\nVolume of \\(B = ${vol} \\times (${sf3(k)}\\ldots)^{3} = ${sf3(vB)}\\) cm\\(^{3}\\)`
      });
      return { stem, parts };
    }
    // hard: total volume shared in the ratio 1 : k³
    const share = k ** 3 / (1 + k ** 3);
    const vB = vol * share;
    const big = k > 1 ? "B" : "A";
    const vBig = k > 1 ? vB : vol - vB;
    stem = `Two ${plural}, \\(A\\) and \\(B\\), are mathematically similar.\nThe surface area of \\(A\\) is ${a1} cm\\(^{2}\\) and the surface area of \\(B\\) is ${a2} cm\\(^{2}\\)\nThe volume of \\(A\\) added to the volume of \\(B\\) is ${vol} cm\\(^{3}\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Calculate the volume of \\(${big}\\), giving your answer to 3 significant figures.`,
        boxes: [
          { id: "r", label: "Working: volume of \\(B\\) \\(\\div\\) volume of \\(A\\)", answer: three(k ** 3) },
          { id: "v", label: `Volume of \\(${big}\\):`, answer: three(vBig) }
        ],
        rule: { kind: "final", final: "v", marks: 4, method: [{ box: "r", marks: 2 }] },
        markScheme: [`M1 for \\(\\sqrt{\\frac{${a2}}{${a1}}}\\)`, `M1 for \\(\\left(\\sqrt{\\frac{${a2}}{${a1}}}\\right)^{3}\\) (\\(= ${sf3(k ** 3)}\\))`, `M1 for \\(V_A + ${sf3(k ** 3)}V_A = ${vol}\\) (oe)`, `A1 for awrt ${sf3(vBig)}`],
        explanation: `Length factor \\(= \\sqrt{\\frac{${a2}}{${a1}}} = ${sf3(k)}\\ldots\\), so \\(V_B = ${sf3(k ** 3)}\\ldots \\times V_A\\)\n\\(V_A(1 + ${sf3(k ** 3)}\\ldots) = ${vol}\\), so \\(V_A = ${sf3(vol - vB)}\\) and \\(V_B = ${sf3(vB)}\\) cm\\(^{3}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "The height of \\(A\\) is \\(h\\) cm. Find the height of \\(B\\) in terms of \\(h\\), with the number to 3 significant figures.",
        boxes: [{ id: "hb", label: "Height of \\(B\\) = \\(h \\times\\)", answer: three(k) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for awrt \\(${sf3(k)}h\\)`],
        explanation: `Heights scale by the length factor: \\(${sf3(k)}h\\)`
      }
    );
    return { stem, parts };
  }
});
