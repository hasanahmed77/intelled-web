// K4, K5 on Paper 2: a journey in three stages on a speed-time graph (pattern catalogue: kinematics.md).
// From rest, constant acceleration for t₁ s to V m/s, steady for t₂ s, constant deceleration to
// rest in t₃ s.
// Easy: the graph is drawn: (a) the acceleration (M1 A1), (b) the total distance (M1 A1).
// Medium: in words, with the deceleration given: (a) the acceleration (B1), (b) the time taken to
// stop (B1), (c) the total distance (M1 A1).
// Hard: in words, with the total distance given and t₂ unknown: (a) t₂ (M1 an equation from the
// area, A1), (b) the average speed for the whole journey to 3 s.f. (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";

type Params = { V: number; t1: number; t2: number; t3: number; who: number };

const WHO = [
  ["A car", "a straight road"],
  ["A train", "a straight track"],
  ["A cyclist", "a straight path"],
  ["A lorry", "a straight road"],
  ["A tram", "a straight track"]
] as const;

/** Exact to 2 decimal places. */
const nice = (v: number) => Math.abs(Math.round(v * 100) - v * 100) < 1e-9;
const show = (v: number) => String(Number(v.toFixed(4)));
const sig3 = (v: number) => Number(v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb2-kinematics-journey",
  subject: "maths-b",
  paper: 2,
  topic: "kinematics",
  specRefs: ["4N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "K4, K5: a journey in three stages; acceleration, stopping time and distance from a speed-time graph",
  pick: (rng) => ({ V: 5 * rng.int(2, 6), t1: 10 * rng.int(1, 8), t2: 10 * rng.int(2, 15), t3: 10 * rng.int(1, 8), who: rng.int(0, WHO.length - 1) }),
  accept: ({ V, t1, t2, t3 }) => nice(V / t1) && nice(V / t3) && t1 !== t3 && t1 + t2 + t3 <= 300,
  build: ({ V, t1, t2, t3, who }, difficulty) => {
    const [thing, path] = WHO[who];
    const total = t1 + t2 + t3;
    const D = V * t2 + (V * (t1 + t3)) / 2;
    const acc = V / t1;
    const dec = V / t3;
    const parts: QuestionPart[] = [];
    const areaWork = `Distance = area under the graph \\(= \\frac{1}{2} \\times ${t1} \\times ${V} + ${t2} \\times ${V} + \\frac{1}{2} \\times ${t3} \\times ${V} = ${D}\\) m`;
    const distancePart = (id: string, label: string): QuestionPart => ({
      id,
      label,
      stem: "Find the total distance travelled, in metres.",
      boxes: [{ id: "d", label: "", answer: { type: "number", value: D, units: ["m"] } }],
      rule: { kind: "all", marks: 2 },
      markScheme: ["M1 for the area under the graph (a trapezium, or two triangles and a rectangle)", `A1 for ${D}`],
      explanation: areaWork
    });
    let stem: string;
    let diagram: { svg: string; alt: string } | undefined;
    if (difficulty === "easy") {
      const sx = total <= 150 ? 10 : 20;
      const xMax = Math.ceil(total / sx) * sx;
      stem = `${thing} travels along ${path}. The speed-time graph shows its journey. The speed is \\(v\\) m/s at time \\(t\\) seconds.`;
      diagram = {
        svg: renderGraph({ x: [0, xMax], y: [0, V + 5], step: { x: sx, y: 5 }, axisNames: { x: "t", y: "v" }, curves: [{ points: [[0, 0], [t1, V], [t1 + t2, V], [total, 0]] }] }),
        alt: `A speed-time graph: the speed rises steadily from 0 to ${V} m/s in the first ${t1} seconds, stays at ${V} m/s until ${t1 + t2} seconds, then falls steadily to 0 at ${total} seconds.`
      };
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the acceleration, in m/s², during the first part of the journey.",
          boxes: [{ id: "acc", label: "", answer: { type: "number", value: acc } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${V}}{${t1}}\\)`, `A1 for ${show(acc)}`],
          explanation: `Acceleration = gradient \\(= \\frac{${V}}{${t1}} = ${show(acc)}\\) m/s²`
        },
        distancePart("b", "(b)")
      );
    } else if (difficulty === "medium") {
      stem = `${thing} travels along ${path}. It starts from rest and moves with constant acceleration for ${t1} seconds, reaching a speed of ${V} m/s.\nIt travels at this speed for ${t2} seconds, then slows down with constant deceleration ${show(dec)} m/s² until it stops.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the acceleration, in m/s², in the first part of the journey.",
          boxes: [{ id: "acc", label: "", answer: { type: "number", value: acc } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${show(acc)}`],
          explanation: `\\(\\frac{${V}}{${t1}} = ${show(acc)}\\) m/s²`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the time, in seconds, that it takes to stop.",
          boxes: [{ id: "t3", label: "", answer: { type: "number", value: t3 } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${t3}`],
          explanation: `\\(\\frac{${V}}{${show(dec)}} = ${t3}\\) seconds`
        },
        distancePart("c", "(c)")
      );
    } else {
      stem = `${thing} travels along ${path}. It starts from rest and moves with constant acceleration ${show(acc)} m/s² until its speed is ${V} m/s.\nIt travels at this speed for \\(T\\) seconds, then slows down with constant deceleration ${show(dec)} m/s² until it stops.\nThe total distance travelled is ${D} metres.`;
      const avg = sig3(D / total);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(T\\)",
          boxes: [
            { id: "times", label: "Working: the times for the first and last parts, in seconds", answer: { type: "tuple", items: [{ type: "number", value: t1 }, { type: "number", value: t3 }] } },
            { id: "steady", label: "\\(T =\\)", answer: { type: "number", value: t2 } }
          ],
          rule: { kind: "final", final: "steady", marks: 3, method: [{ box: "times", marks: 1 }] },
          markScheme: [`B1 for ${t1} and ${t3} seconds`, `M1 for \\(\\frac{1}{2} \\times ${t1} \\times ${V} + ${V}T + \\frac{1}{2} \\times ${t3} \\times ${V} = ${D}\\)`, `A1 for \\(T = ${t2}\\)`],
          explanation: `The first part takes \\(\\frac{${V}}{${show(acc)}} = ${t1}\\) s and the last part \\(\\frac{${V}}{${show(dec)}} = ${t3}\\) s.\n\\(${(V * t1) / 2} + ${V}T + ${(V * t3) / 2} = ${D}\\), so \\(${V}T = ${V * t2}\\) and \\(T = ${t2}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the average speed for the whole journey, in m/s, correct to 3 significant figures.",
          boxes: [{ id: "avg", label: "", answer: { type: "number", value: avg, accuracy: { kind: "sf", sf: 3 } } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${avg}`],
          explanation: `Total time \\(= ${t1} + ${t2} + ${t3} = ${total}\\) s\nAverage speed \\(= \\frac{${D}}{${total}} = ${avg}\\) m/s`
        }
      );
    }
    return { stem, ...(diagram ? { diagram } : {}), parts };
  }
});
