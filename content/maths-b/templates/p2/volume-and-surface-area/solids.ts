// VS4, VS5 on Paper 2: cones, spheres and pyramids with a calculator (pattern catalogue: volume-and-surface-area.md).
// Easy: a sphere or a cone: its volume (M1 A1), 3 s.f.
// Medium: a solid made of a cone on a hemisphere: its volume (M1 each part, A1) and the slant
// height and curved surface area of the cone (M1 A1), 3 s.f.
// Hard: a cylinder of water poured into a cone, or a sphere melted into a cylinder: the unknown
// height or radius (M1 volumes equal, M1 rearrange, A1), 3 s.f.
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { r: number; h: number; v: number; R: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const PI = Math.PI;

export default defineTemplate<Params>({
  id: "mb2-volume-and-surface-area-solids",
  subject: "maths-b",
  paper: 2,
  topic: "volume-and-surface-area",
  specRefs: ["7C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VS4, VS5: volumes and surface areas of spheres, cones and composite solids, and equal volumes",
  pick: (rng) => ({ r: rng.int(20, 120) / 10, h: rng.int(30, 250) / 10, v: rng.int(0, 1), R: rng.int(20, 150) / 10 }),
  accept: ({ r, h, R }, difficulty) => (difficulty === "hard" ? R > r * 0.6 && R < r * 2.5 : h > r * 0.5),
  build: ({ r, h, v, R }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      if (v === 0) {
        const vol = (4 / 3) * PI * r ** 3;
        stem = `A solid sphere has a radius of ${r} cm.\n[The volume of a sphere is \\(\\frac{4}{3}\\pi r^{3}\\)]`;
        parts.push({
          id: "a",
          label: "",
          stem: "Calculate the volume of the sphere, giving your answer to 3 significant figures.",
          boxes: [{ id: "v", label: "", answer: three(vol), commonErrors: s3(vol) === s3(4 * PI * r * r) ? [] : [{ match: three(4 * PI * r * r), feedback: "That is the surface area \\(4\\pi r^{2}\\); the volume is \\(\\frac{4}{3}\\pi r^{3}\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{4}{3}\\pi \\times ${r}^{3}\\)`, `A1 for awrt ${s3(vol)}`],
          explanation: `\\(\\frac{4}{3}\\pi \\times ${r}^{3} = ${s3(vol)}\\) cm\\(^{3}\\)`
        });
      } else {
        const vol = (1 / 3) * PI * r * r * h;
        stem = `A solid cone has a base radius of ${r} cm and a vertical height of ${h} cm.\n[The volume of a cone is \\(\\frac{1}{3}\\pi r^{2}h\\)]`;
        parts.push({
          id: "a",
          label: "",
          stem: "Calculate the volume of the cone, giving your answer to 3 significant figures.",
          boxes: [{ id: "v", label: "", answer: three(vol), commonErrors: [{ match: three(PI * r * r * h), feedback: "That is a cylinder's volume; a cone is a third of it." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{1}{3}\\pi \\times ${r}^{2} \\times ${h}\\)`, `A1 for awrt ${s3(vol)}`],
          explanation: `\\(\\frac{1}{3}\\pi \\times ${r}^{2} \\times ${h} = ${s3(vol)}\\) cm\\(^{3}\\)`
        });
      }
      return { stem, parts };
    }
    if (difficulty === "medium") {
      const cone = (1 / 3) * PI * r * r * h;
      const hemi = (2 / 3) * PI * r ** 3;
      const l = Math.hypot(r, h);
      const curved = PI * r * l;
      stem = `A solid is made from a cone on top of a hemisphere. The flat faces have the same radius, ${r} cm, and fit together exactly.\nThe vertical height of the cone is ${h} cm.\n[Volume of a cone \\(= \\frac{1}{3}\\pi r^{2}h\\); volume of a sphere \\(= \\frac{4}{3}\\pi r^{3}\\); curved surface area of a cone \\(= \\pi r l\\)]`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the volume of the solid, giving your answer to 3 significant figures.",
          boxes: [{ id: "v", label: "", answer: three(cone + hemi), commonErrors: [{ match: three(cone + 2 * hemi), feedback: "Only half a sphere: \\(\\frac{2}{3}\\pi r^{3}\\)." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for the cone \\(\\frac{1}{3}\\pi \\times ${r}^{2} \\times ${h}\\)`, `M1 for the hemisphere \\(\\frac{2}{3}\\pi \\times ${r}^{3}\\)`, `A1 for awrt ${s3(cone + hemi)}`],
          explanation: `Cone: \\(\\frac{1}{3}\\pi \\times ${r}^{2} \\times ${h} = ${s3(cone)}\\)\nHemisphere: \\(\\frac{1}{2} \\times \\frac{4}{3}\\pi \\times ${r}^{3} = ${s3(hemi)}\\)\nTotal \\(= ${s3(cone + hemi)}\\) cm\\(^{3}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the curved surface area of the cone, giving your answer to 3 significant figures.",
          boxes: [
            { id: "l", label: "Working: the slant height \\(l\\)", answer: three(l) },
            { id: "s", label: "Curved surface area:", answer: three(curved), commonErrors: s3(curved) === s3(PI * r * h) ? [] : [{ match: three(PI * r * h), feedback: "Use the slant height \\(l\\), not the vertical height." }] }
          ],
          rule: { kind: "final", final: "s", marks: 3, method: [{ box: "l", marks: 1 }] },
          markScheme: [`M1 for \\(l = \\sqrt{${r}^{2} + ${h}^{2}}\\)`, `M1 for \\(\\pi \\times ${r} \\times\\) their \\(l\\)`, `A1 for awrt ${s3(curved)}`],
          explanation: `\\(l = \\sqrt{${r}^{2} + ${h}^{2}} = ${s3(l)}\\) cm\nCurved surface area \\(= \\pi r l = \\pi \\times ${r} \\times ${s3(l)} = ${s3(curved)}\\) cm\\(^{2}\\)`
        }
      );
      return { stem, parts };
    }
    if (v === 0) {
      // a cylinder (radius r, height h) of water poured into a cone of radius R: the depth if it fills it exactly
      const water = PI * r * r * h;
      const H = (3 * water) / (PI * R * R);
      stem = `A cylinder of radius ${r} cm is filled with water to a depth of ${h} cm.\nAll the water is poured into an empty cone, with its vertex at the bottom, and fills it exactly.\nThe radius of the top of the cone is ${R} cm.\n[Volume of a cone \\(= \\frac{1}{3}\\pi r^{2}h\\)]`;
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the height of the cone, giving your answer to 3 significant figures.",
        boxes: [
          { id: "w", label: "Working: the volume of water", answer: three(water) },
          { id: "h", label: "Height:", answer: three(H), commonErrors: [{ match: three(water / (PI * R * R)), feedback: "A cone holds a third of a cylinder with the same base and height: multiply by 3." }] }
        ],
        rule: { kind: "final", final: "h", marks: 3, method: [{ box: "w", marks: 1 }] },
        markScheme: [`M1 for \\(\\pi \\times ${r}^{2} \\times ${h}\\)`, `M1 for \\(\\frac{1}{3}\\pi \\times ${R}^{2} \\times H = \\) their volume`, `A1 for awrt ${s3(H)}`],
        explanation: `Water: \\(\\pi \\times ${r}^{2} \\times ${h} = ${s3(water)}\\) cm\\(^{3}\\)\n\\(\\frac{1}{3}\\pi \\times ${R}^{2} \\times H = ${s3(water)}\\), so \\(H = \\frac{3 \\times ${s3(water)}}{\\pi \\times ${R}^{2}} = ${s3(H)}\\) cm`
      });
    } else {
      // a sphere of radius r melted and recast as a cylinder of radius R: its height
      const vol = (4 / 3) * PI * r ** 3;
      const H = vol / (PI * R * R);
      stem = `A metal sphere of radius ${r} cm is melted down and all the metal is made into a solid cylinder of radius ${R} cm.\n[Volume of a sphere \\(= \\frac{4}{3}\\pi r^{3}\\)]`;
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the height of the cylinder, giving your answer to 3 significant figures.",
        boxes: [
          { id: "w", label: "Working: the volume of metal", answer: three(vol) },
          { id: "h", label: "Height:", answer: three(H) }
        ],
        rule: { kind: "final", final: "h", marks: 3, method: [{ box: "w", marks: 1 }] },
        markScheme: [`M1 for \\(\\frac{4}{3}\\pi \\times ${r}^{3}\\)`, `M1 for \\(\\pi \\times ${R}^{2} \\times H = \\) their volume`, `A1 for awrt ${s3(H)}`],
        explanation: `Metal: \\(\\frac{4}{3}\\pi \\times ${r}^{3} = ${s3(vol)}\\) cm\\(^{3}\\)\n\\(\\pi \\times ${R}^{2} \\times H = ${s3(vol)}\\), so \\(H = ${s3(H)}\\) cm`
      });
    }
    return { stem, parts };
  }
});
