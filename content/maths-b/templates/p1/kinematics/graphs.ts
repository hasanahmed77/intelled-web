// K4: reading distance-time and speed-time graphs (pattern catalogue: kinematics.md).
// Easy: a distance-time graph of a trip out, a stop and the journey home: (a) the speed on the way
// out in km/h (M1 A1), (b) how long the stop lasted (B1).
// Medium: a speed-time graph, constant acceleration from rest then a steady speed: (a) the
// acceleration (B1), (b) the distance travelled (M1 A1).
// Hard: the distance-time graph of Easy: the average speed for the whole trip, in km/h to 3 s.f.
// (M1 total distance ÷ total time, A1), and the speed on the way home (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";

type Params = { d: number; t1: number; w: number; t3: number; V: number; s1: number; s2: number; who: number };

const PEOPLE = ["Amira", "Ben", "Chen", "Dina", "Ezra", "Femi"];
const show = (v: number) => String(Number(v.toFixed(4)));
const sig3 = (v: number) => Number(v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb1-kinematics-graphs",
  subject: "maths-b",
  paper: 1,
  topic: "kinematics",
  specRefs: ["4N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "K4: speeds, stops and average speed from a distance-time graph; acceleration and distance from a speed-time graph",
  pick: (rng) => ({
    d: 2 * rng.int(3, 12),
    t1: 10 * rng.int(2, 6),
    w: 10 * rng.int(1, 4),
    t3: 10 * rng.int(2, 6),
    V: 2 * rng.int(4, 15),
    s1: 2 * rng.int(2, 10),
    s2: 2 * rng.int(3, 12),
    who: rng.int(0, PEOPLE.length - 1)
  }),
  accept: ({ d, t1, w, t3, V, s1, s2 }, difficulty) => {
    if (difficulty === "medium") return s1 + s2 <= 30 && Number.isInteger((V / s1) * 10);
    // speeds out (and home) a whole number of km/h; total time at most 180 minutes
    const out = (d * 60) / t1;
    const home = (d * 60) / t3;
    // cycling speeds: 8 to 30 km/h
    if (!Number.isInteger(out) || out < 8 || out > 30 || t1 + w + t3 > 180) return false;
    return difficulty === "easy" || (Number.isInteger(home) && home >= 8 && home <= 30 && t1 !== t3);
  },
  build: ({ d, t1, w, t3, V, s1, s2, who }, difficulty) => {
    const name = PEOPLE[who];
    const parts: QuestionPart[] = [];
    let stem: string;
    let diagram: { svg: string; alt: string };
    if (difficulty === "medium") {
      // speed-time: 0 → V in s1 seconds, then V for s2 seconds (time axis step 2 s, speed step 2 m/s)
      const total = s1 + s2;
      const acc = V / s1;
      const dist = (V * s1) / 2 + V * s2;
      stem = `A car starts from rest. The speed-time graph shows the first ${total} seconds of its journey. The speed is \\(v\\) m/s at time \\(t\\) seconds.`;
      diagram = {
        svg: renderGraph({ x: [0, total + 2], y: [0, V + 2], step: { x: 2, y: 2 }, axisNames: { x: "t", y: "v" }, curves: [{ points: [[0, 0], [s1, V], [total, V]] }] }),
        alt: `A speed-time graph: the speed rises steadily from 0 to ${V} m/s in the first ${s1} seconds, then stays at ${V} m/s until ${total} seconds.`
      };
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the acceleration of the car, in m/s², during the first ${s1} seconds.`,
          boxes: [{ id: "acc", label: "", answer: { type: "number", value: acc } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${show(acc)}`],
          explanation: `Acceleration = gradient \\(= \\frac{${V}}{${s1}} = ${show(acc)}\\) m/s²`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the distance, in metres, the car travels in the ${total} seconds.`,
          boxes: [{ id: "dist", label: "", answer: { type: "number", value: dist, units: ["m"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for the area under the graph (a triangle and a rectangle, or a trapezium)", `A1 for ${dist}`],
          explanation: `Distance = area under the graph \\(= \\frac{1}{2} \\times ${s1} \\times ${V} + ${s2} \\times ${V} = ${dist}\\) m`
        }
      );
      return { stem, diagram, parts };
    }
    // distance-time (km against minutes): out d km in t1 min, stop w min, home in t3 min
    const total = t1 + w + t3;
    const out = (d * 60) / t1;
    stem = `${name} cycles from home to a park, stays there for a while, then cycles home. The distance-time graph shows the trip: \\(d\\) km is the distance from home and \\(t\\) is the time in minutes.`;
    diagram = {
      svg: renderGraph({
        x: [0, Math.ceil(total / 10) * 10],
        y: [0, d + 2],
        step: { x: 10, y: 2 },
        axisNames: { x: "t", y: "d" },
        curves: [{ points: [[0, 0], [t1, d], [t1 + w, d], [total, 0]] }]
      }),
      alt: `A distance-time graph: the distance from home rises steadily to ${d} km in ${t1} minutes, stays at ${d} km until ${t1 + w} minutes, then falls steadily to 0 at ${total} minutes.`
    };
    if (difficulty === "easy") {
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out ${name}'s speed, in km/h, on the way to the park.`,
          boxes: [{ id: "out", label: "", answer: { type: "number", value: out } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${d} \\div \\frac{${t1}}{60}\\) (oe)`, `A1 for ${out}`],
          explanation: `${d} km in ${t1} minutes, which is \\(\\frac{${t1}}{60}\\) hours.\nSpeed \\(= ${d} \\div \\frac{${t1}}{60} = ${out}\\) km/h`
        },
        {
          id: "b",
          label: "(b)",
          stem: `For how many minutes did ${name} stay at the park?`,
          boxes: [{ id: "stop", label: "", answer: { type: "number", value: w } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${w}`],
          explanation: `The graph is flat from ${t1} to ${t1 + w} minutes: ${w} minutes.`
        }
      );
    } else {
      const home = (d * 60) / t3;
      const avg = sig3((2 * d * 60) / total);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out ${name}'s speed, in km/h, on the way home.`,
          boxes: [{ id: "home", label: "", answer: { type: "number", value: home } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${home}`],
          explanation: `${d} km in ${t3} minutes: \\(${d} \\div \\frac{${t3}}{60} = ${home}\\) km/h`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out ${name}'s average speed, in km/h, for the whole trip, including the stop. Give your answer correct to 3 significant figures.`,
          boxes: [{ id: "avg", label: "", answer: { type: "number", value: avg, accuracy: { kind: "sf", sf: 3 } } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${2 * d} \\div \\frac{${total}}{60}\\) (total distance ÷ total time)`, `A1 for ${avg}`],
          explanation: `Total distance \\(= 2 \\times ${d} = ${2 * d}\\) km; total time \\(= ${total}\\) minutes \\(= \\frac{${total}}{60}\\) hours.\nAverage speed \\(= ${2 * d} \\div \\frac{${total}}{60} = ${avg}\\) km/h`
        }
      );
    }
    return { stem, diagram, parts };
  }
});
