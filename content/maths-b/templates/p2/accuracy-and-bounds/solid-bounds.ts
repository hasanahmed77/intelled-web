// AB3/AB4 on the calculator paper: a solid's measurements, then a bound (pattern catalogue:
// accuracy-and-bounds.md; May 2025 P1 Q20 / May 2026 P2R Q1(e) style, our own solids and numbers).
// (a) the volume from the measurements as given (M1 A1).
// (b) Easy: the upper or lower bound of the volume (B1 a bound, M1 all bounds of the same kind, A1).
// Medium: the lower or upper bound of the density from mass and dimensions (B1, M1, M1, A1).
// Hard: the bound of a base side found from the volume and the height (x = √(V/h)) (B1, M1, M1, A1).
import { defineTemplate } from "@/features/content/template";
import { approx, boundSpec, bounds, clean, sf3Spec, show } from "../../../lib/bounds";

type Params = { upper: boolean; a: number; b: number; c: number; mass: number };

const w3 = (v: number) => (Math.abs(v) >= 1000 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const sf3 = (v: number) => Number(v.toPrecision(3));
const tail = approx;

export default defineTemplate<Params>({
  id: "mb2-accuracy-and-bounds-solid-bounds",
  subject: "maths-b",
  paper: 2,
  topic: "accuracy-and-bounds",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB3 + AB4: a solid's volume, then a bound of its volume, density or a side",
  pick: (rng) => ({ upper: rng.bool(), a: rng.int(10, 99), b: rng.int(10, 99), c: rng.int(10, 99), mass: rng.int(50, 900) }),
  accept: ({ a, b, c, mass }, difficulty) => {
    if (difficulty === "easy") return a > b && a % 10 !== 0 && b % 10 !== 0 && c % 10 !== 0;
    if (difficulty === "medium") {
      // cylinder: radius a/10 cm (1 d.p.), height c/2 cm (nearest 0.5), mass 10·mass g; density 0.4 – 9
      const r = a / 10;
      const h = c / 2;
      const d = (10 * mass) / (Math.PI * r * r * h);
      return a % 10 !== 0 && c % 2 === 1 && r >= 2 && h >= 8 && d > 0.4 && d < 9;
    }
    // square-based cuboid: V = 10·mass cm³ to 3 s.f., h = b/10 cm to 1 d.p.
    const V = 10 * mass;
    const h = b / 10;
    return mass >= 100 && mass % 10 !== 0 && b % 10 !== 0 && h >= 2 && Math.sqrt(V / h) > 5 && Math.sqrt(V / h) < 40;
  },
  build: ({ upper, a, b, c, mass }, difficulty) => {
    const which = upper ? "upper" : "lower";
    const other = upper ? "lower" : "upper";

    if (difficulty === "easy") {
      const L = clean(a / 10 + 10);
      const W = clean(b / 10 + 5);
      const H = clean(c / 10);
      const vol = L * W * H;
      const bl = bounds(L, { kind: "dp", dp: 1 });
      const bw = bounds(W, { kind: "dp", dp: 1 });
      const bh = bounds(H, { kind: "dp", dp: 1 });
      const pick = (bb: [number, number]) => (upper ? bb[1] : bb[0]);
      const answer = pick(bl) * pick(bw) * pick(bh);
      return {
        stem: `A box is a cuboid. Its length is ${L.toFixed(1)} cm, its width is ${W.toFixed(1)} cm and its height is ${H.toFixed(1)} cm.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Work out the volume of the box. Give your answer correct to 3 significant figures.",
            boxes: [{ id: "vol", label: "Volume (cm³)", answer: sf3Spec(vol, ["cm^3", "cm3"]) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(${L.toFixed(1)} \\times ${W.toFixed(1)} \\times ${H.toFixed(1)}\\)`, `A1 for awrt ${w3(vol)}`],
            explanation: `Volume = length × width × height \\(= ${L.toFixed(1)} \\times ${W.toFixed(1)} \\times ${H.toFixed(1)} = ${tail(vol)}\\), so ${w3(vol)} cm³.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Each measurement is correct to 1 decimal place.\nWork out the ${which} bound for the volume of the box. Give your answer correct to 3 significant figures.`,
            boxes: [
              { id: "l", label: `${which[0].toUpperCase()}${which.slice(1)} bound of the length (cm)`, answer: boundSpec(pick(bl), ["cm"]) },
              { id: "h", label: `${which[0].toUpperCase()}${which.slice(1)} bound of the height (cm)`, answer: boundSpec(pick(bh), ["cm"]) },
              {
                id: "vb",
                label: `${which[0].toUpperCase()}${which.slice(1)} bound of the volume (cm³)`,
                answer: sf3Spec(answer, ["cm^3", "cm3"]),
                commonErrors: sf3(vol) !== sf3(answer) ? [{ match: sf3Spec(vol), feedback: "That is the volume from the measurements as given. Use the bound of each one." }] : []
              }
            ],
            rule: { kind: "final", final: "vb", marks: 3, method: [{ box: "l", marks: 1 }, { box: "h", marks: 1 }] },
            markScheme: [
              `B1 for the ${which} bound of the length, ${show(pick(bl))}`,
              `M1 for the ${which} bound of the height, ${show(pick(bh))}, in \\(${show(pick(bl))} \\times ${show(pick(bw))} \\times ${show(pick(bh))}\\)`,
              `A1 for awrt ${w3(answer)}`
            ],
            explanation:
              `The ${which} bound of each measurement is 0.05 cm ${upper ? "more" : "less"}: ${show(pick(bl))}, ${show(pick(bw))} and ${show(pick(bh))} cm.\n` +
              `\\(${show(pick(bl))} \\times ${show(pick(bw))} \\times ${show(pick(bh))} = ${tail(answer)}\\), so ${w3(answer)} cm³.`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      const r = a / 10;
      const h = c / 2;
      const m = 10 * mass;
      const vol = Math.PI * r * r * h;
      const br = bounds(r, { kind: "dp", dp: 1 });
      const bh = bounds(h, { kind: "nearest", unit: 0.5 });
      const bm = bounds(m, { kind: "nearest", unit: 10 });
      // density = m / (π r² h): mass one way, radius and height the other
      const mU = upper ? bm[1] : bm[0];
      const rU = upper ? br[0] : br[1];
      const hU = upper ? bh[0] : bh[1];
      const answer = mU / (Math.PI * rU * rU * hU);
      const same = (upper ? bm[1] : bm[0]) / (Math.PI * (upper ? br[1] : br[0]) ** 2 * (upper ? bh[1] : bh[0]));
      return {
        stem: `A solid cylinder has radius ${r.toFixed(1)} cm, correct to 1 decimal place, and height ${show(h)} cm, correct to the nearest 0.5 cm.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Using these values, work out the volume of the cylinder. Give your answer correct to 3 significant figures.",
            boxes: [{ id: "vol", label: "Volume (cm³)", answer: sf3Spec(vol, ["cm^3", "cm3"]) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\pi \\times ${r.toFixed(1)}^2 \\times ${show(h)}\\)`, `A1 for awrt ${w3(vol)}`],
            explanation: `Volume \\(= \\pi r^2 h = \\pi \\times ${r.toFixed(1)}^2 \\times ${show(h)} = ${tail(vol)}\\), so ${w3(vol)} cm³.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `The mass of the cylinder is ${m} g, correct to the nearest 10 g.\nWork out the ${which} bound for the density of the cylinder, in g/cm³. Give your answer correct to 3 significant figures.\nShow your working clearly.`,
            boxes: [
              { id: "m", label: "Bound of the mass you use (g)", answer: boundSpec(mU, ["g"]) },
              { id: "v", label: "Bound of the volume you use (cm³)", answer: sf3Spec(Math.PI * rU * rU * hU, ["cm^3", "cm3"]) },
              {
                id: "density",
                label: `${which[0].toUpperCase()}${which.slice(1)} bound of the density (g/cm³)`,
                answer: sf3Spec(answer, ["g/cm^3", "g/cm3"]),
                commonErrors: [
                  { v: same, feedback: `Density = mass ÷ volume, so for the ${which} bound divide the ${which} bound of the mass by the ${other} bound of the volume (the ${other} bounds of the radius and height).` },
                  { v: m / vol, feedback: "That uses the measurements as given. Use the bounds." }
                ]
                  .filter((e, i, all) => sf3(e.v) !== sf3(answer) && all.findIndex((o) => sf3(o.v) === sf3(e.v)) === i)
                  .map((e) => ({ match: sf3Spec(e.v), feedback: e.feedback }))
              }
            ],
            rule: { kind: "final", final: "density", marks: 4, method: [{ box: "m", marks: 1 }, { box: "v", marks: 2 }] },
            markScheme: [
              `B1 for the ${which} bound of the mass, ${show(mU)}`,
              `M1 for the ${other} bounds of the radius and height, ${show(rU)} and ${show(hU)}`,
              `M1 for the volume \\(\\pi \\times ${show(rU)}^2 \\times ${show(hU)}\\) (\\(= ${w3(Math.PI * rU * rU * hU)}\\))`,
              `A1 for awrt ${w3(answer)}`
            ],
            explanation:
              `Density = mass ÷ volume. For the ${which} bound, use the ${which} bound of the mass (${show(mU)} g) and the ${other} bound of the volume.\n` +
              `${other[0].toUpperCase()}${other.slice(1)} bound of the volume \\(= \\pi \\times ${show(rU)}^2 \\times ${show(hU)} = ${tail(Math.PI * rU * rU * hU)}\\) cm³.\n` +
              `\\(${show(mU)} \\div ${tail(Math.PI * rU * rU * hU)} = ${tail(answer)}\\), so ${w3(answer)} g/cm³.`
          }
        ]
      };
    }

    // hard: square-based cuboid, x = √(V/h)
    const V = 10 * mass;
    const h = b / 10;
    const x = Math.sqrt(V / h);
    const bV = bounds(V, { kind: "sf", sf: 3 });
    const bh = bounds(h, { kind: "dp", dp: 1 });
    const VU = upper ? bV[1] : bV[0];
    const hU = upper ? bh[0] : bh[1];
    const answer = Math.sqrt(VU / hU);
    const same = Math.sqrt((upper ? bV[1] : bV[0]) / (upper ? bh[1] : bh[0]));
    return {
      stem: `A cuboid has a square base of side \\(x\\) cm and a height of ${h.toFixed(1)} cm, correct to 1 decimal place.\nThe volume of the cuboid is ${V} cm³, correct to 3 significant figures.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Using these values, work out \\(x\\). Give your answer correct to 3 significant figures.",
          boxes: [{ id: "x", label: "\\(x\\) (cm)", answer: sf3Spec(x, ["cm"]) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(x^2 \\times ${h.toFixed(1)} = ${V}\\) or \\(\\sqrt{\\frac{${V}}{${h.toFixed(1)}}}\\)`, `A1 for awrt ${w3(x)}`],
          explanation: `Volume = \\(x^2 \\times\\) height, so \\(x^2 = \\frac{${V}}{${h.toFixed(1)}}\\) and \\(x = \\sqrt{\\frac{${V}}{${h.toFixed(1)}}} = ${tail(x)}\\), ${w3(x)} cm.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the ${which} bound for \\(x\\). Give your answer correct to 3 significant figures.\nShow your working clearly.`,
          boxes: [
            { id: "vb", label: "Bound of the volume you use (cm³)", answer: boundSpec(VU, ["cm^3", "cm3"]) },
            { id: "hb", label: "Bound of the height you use (cm)", answer: boundSpec(hU, ["cm"]) },
            {
              id: "xb",
              label: `${which[0].toUpperCase()}${which.slice(1)} bound of \\(x\\) (cm)`,
              answer: sf3Spec(answer, ["cm"]),
              commonErrors: [
                { v: same, feedback: `\\(x = \\sqrt{V \\div h}\\): dividing by the ${other} bound of the height gives the ${which} bound of \\(x\\).` },
                { v: x, feedback: "That uses the measurements as given. Use the bounds." }
              ]
                .filter((e, i, all) => sf3(e.v) !== sf3(answer) && all.findIndex((o) => sf3(o.v) === sf3(e.v)) === i)
                .map((e) => ({ match: sf3Spec(e.v), feedback: e.feedback }))
            }
          ],
          rule: { kind: "final", final: "xb", marks: 4, method: [{ box: "vb", marks: 1 }, { box: "hb", marks: 2 }] },
          markScheme: [
            `B1 for the ${which} bound of the volume, ${show(VU)}`,
            `M1 for \\(x = \\sqrt{\\frac{V}{h}}\\) with the ${other} bound of the height, ${show(hU)}`,
            `M1 for \\(\\sqrt{\\frac{${show(VU)}}{${show(hU)}}}\\)`,
            `A1 for awrt ${w3(answer)}`
          ],
          explanation:
            `The volume is to 3 significant figures, so its bounds are ${show(bV[0])} and ${show(bV[1])}; the height's are ${show(bh[0])} and ${show(bh[1])}.\n` +
            `\\(x = \\sqrt{\\frac{V}{h}}\\). For the ${which} bound use the ${which} bound of \\(V\\) and the ${other} bound of \\(h\\): \\(\\sqrt{\\frac{${show(VU)}}{${show(hU)}}} = ${tail(answer)}\\), so ${w3(answer)} cm.`
        }
      ]
    };
  }
});
