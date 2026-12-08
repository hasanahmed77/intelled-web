// MM2: average speed for a journey in stages (pattern catalogue: measures-and-money.md).
// Pearson (4 marks): M1 distance of one stage, M1 total distance, M1 total distance ÷ total
// time, A1 cao. Examiner report: many add or average the speeds, which scores nothing.
import { defineTemplate } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { TRAVELLERS, UNITS, duration, fmt, numberSpec } from "../../../lib/measures";

type Stage = { v: number; minutes: number };
type Variant = "two" | "three" | "given-distance" | "missing";
type Params = { traveller: number; variant: Variant; stages: Stage[] };

const ORDINAL = ["first", "second", "third"];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const dist = (s: Stage) => (s.v * s.minutes) / 60;
const hours = (minutes: number) => fmt(minutes / 60);
/** "the first hour", not "the first 1 hour". */
const span = (minutes: number) => (minutes === 60 ? "hour" : duration(minutes));

function stage(rng: Rng, traveller: number, minutes: number): Stage {
  const { min, max } = TRAVELLERS[traveller];
  return { v: rng.int(min, max), minutes };
}

/** Minutes that are a whole number of tenths of an hour, at least 18. */
const tenths = (rng: Rng, maxHours: number) => 60 * rng.int(0, maxHours) + 6 * rng.int(3, 9);

export default defineTemplate<Params>({
  id: "mb1-measures-and-money-journey-speed",
  subject: "maths-b",
  paper: 1,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM2: average speed for a journey in two or three stages",
  pick: (rng, difficulty) => {
    const traveller = rng.int(0, TRAVELLERS.length - 1);
    let variant: Variant = "two";
    let times: number[];
    if (difficulty === "easy") times = [rng.pick([30, 60, 90, 120]), rng.pick([30, 60, 90, 120])];
    else if (difficulty === "medium") times = [tenths(rng, 2), tenths(rng, 1)];
    else {
      variant = rng.pick(["three", "given-distance", "missing"] as const);
      times = Array.from({ length: variant === "three" ? 3 : 2 }, () => rng.pick([30, 60, tenths(rng, 1)]));
    }
    const stages = times.map((minutes) => stage(rng, traveller, minutes));
    // choose the last speed so that the average (or, for "missing", the total) is whole
    const { min, max } = TRAVELLERS[traveller];
    const candidates: number[] = [];
    for (let v = min; v <= max; v += 1) {
      const trial = [...stages.slice(0, -1), { v, minutes: stages[stages.length - 1].minutes }];
      const total = sum(trial.map(dist));
      const average = total / (sum(times) / 60);
      if (Number.isInteger(average) && (variant !== "missing" || Number.isInteger(total))) candidates.push(v);
    }
    if (candidates.length) stages[stages.length - 1].v = rng.pick(candidates);
    return { traveller, variant, stages };
  },
  accept: ({ traveller, variant, stages }) => {
    const total = sum(stages.map(dist));
    const time = sum(stages.map((s) => s.minutes)) / 60;
    const average = total / time;
    const speeds = stages.map((s) => s.v);
    const distinctSpeeds = new Set(speeds).size === speeds.length;
    const distinctTimes = new Set(stages.map((s) => s.minutes)).size === stages.length;
    // the mean of the speeds must be wrong, or the question doesn't test the method
    const meanWrong = Math.abs(sum(speeds) / speeds.length - average) > 0.5;
    const stageDistances = stages.every((s) => Number.isInteger(dist(s) * 10));
    const runner = TRAVELLERS[traveller].who !== "runner" || time <= 3;
    const known = variant === "missing" ? Number.isInteger(average) && Number.isInteger(total) : Number.isInteger(average);
    // a given distance over a whole hour would just be the speed
    const given = variant !== "given-distance" || (Number.isInteger(dist(stages[0])) && stages[0].minutes !== 60);
    // the answer isn't one of the speeds in the question
    const fresh = variant === "missing" || !speeds.includes(average);
    return distinctSpeeds && distinctTimes && meanWrong && stageDistances && runner && known && given && fresh;
  },
  build: ({ traveller, variant, stages }) => {
    const { who } = TRAVELLERS[traveller];
    const distances = stages.map(dist);
    const total = sum(distances);
    const minutes = sum(stages.map((s) => s.minutes));
    const average = total / (minutes / 60);
    const the = `the ${who}`;
    const speedOf = `${the}'s average speed`;

    const describe = (s: Stage, i: number) => {
      if (variant === "given-distance" && i === 0) return `In the first ${span(s.minutes)} of a journey, ${the} goes ${fmt(dist(s))} km.`;
      if (i === 0) return `For the first ${span(s.minutes)} of a journey, ${speedOf} is ${s.v} km/h.`;
      return `For the next ${span(s.minutes)}, ${speedOf} is ${s.v} km/h.`;
    };
    const stageSteps = stages
      .map((s, i) => `${ORDINAL[i]} part: \\(${s.v} \\times ${hours(s.minutes)} = ${fmt(dist(s))}\\) km`)
      .join("; ");
    const totalTime = `\\(${stages.map((s) => hours(s.minutes)).join(" + ")} = ${hours(minutes)}\\) hours`;

    if (variant === "missing") {
      const [a, b] = stages;
      const totalLine = `\\(${fmt(average)} \\times ${hours(minutes)} = ${fmt(total)}\\) km`;
      const mean = 2 * average - a.v;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem:
              `A journey by ${who} has two parts.\n` +
              `For the first ${span(a.minutes)}, ${speedOf} is ${a.v} km/h. The second part takes ${duration(b.minutes)}.\n` +
              `The average speed for the whole journey is ${fmt(average)} km/h.\nWork out ${speedOf} for the second part of the journey.`,
            boxes: [
              { id: "total", label: "Total distance (km)", answer: numberSpec(total, UNITS.km) },
              { id: "first", label: "Distance for the first part (km)", answer: numberSpec(distances[0], UNITS.km) },
              { id: "second", label: "Distance for the second part (km)", answer: numberSpec(distances[1], UNITS.km) },
              {
                id: "speed",
                label: "Average speed for the second part (km/h)",
                answer: numberSpec(b.v, UNITS.kmh),
                commonErrors:
                  Math.abs(mean - b.v) > 0.5
                    ? [{ match: numberSpec(mean, [], { kind: "sf", sf: 3 }), feedback: "The parts take different times, so the overall average isn't halfway between the two speeds. Work with distances." }]
                    : []
              }
            ],
            rule: {
              kind: "final",
              final: "speed",
              marks: 4,
              method: [
                { box: "total", marks: 1 },
                { box: "first", marks: 1 },
                { box: "second", marks: 1 }
              ]
            },
            markScheme: [
              `M1 for the total distance: ${totalLine}`,
              `M1 for the first part: \\(${a.v} \\times ${hours(a.minutes)} = ${fmt(distances[0])}\\) km`,
              `M1 for the second part: \\(${fmt(total)} - ${fmt(distances[0])} = ${fmt(distances[1])}\\) km`,
              `A1 for ${b.v} km/h cao`
            ],
            explanation:
              `Total time \\(= ${hours(a.minutes)} + ${hours(b.minutes)} = ${hours(minutes)}\\) hours, so total distance = average speed × total time = ${totalLine}.\n` +
              `First part: \\(${a.v} \\times ${hours(a.minutes)} = ${fmt(distances[0])}\\) km, so the second part is \\(${fmt(total)} - ${fmt(distances[0])} = ${fmt(distances[1])}\\) km.\n` +
              `Speed for the second part \\(= ${fmt(distances[1])} \\div ${hours(b.minutes)} = ${b.v}\\) km/h.`
          }
        ]
      };
    }

    const methodIndex = variant === "given-distance" ? 1 : 0;
    const mean = sum(stages.map((s) => s.v)) / stages.length;
    const stepsText =
      variant === "given-distance"
        ? `first part: ${fmt(distances[0])} km (given); second part: \\(${stages[1].v} \\times ${hours(stages[1].minutes)} = ${fmt(distances[1])}\\) km`
        : stageSteps;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `${stages.map(describe).join("\n")}\nWork out the average speed of ${the} for the whole journey, in km/h.`,
          boxes: [
            {
              id: "stage",
              label: `Distance for the ${ORDINAL[methodIndex]} part (km)`,
              answer: numberSpec(distances[methodIndex], UNITS.km)
            },
            { id: "total", label: "Total distance (km)", answer: numberSpec(total, UNITS.km) },
            { id: "time", label: "Total time in hours", answer: numberSpec(minutes / 60, UNITS.hours) },
            {
              id: "speed",
              label: "Average speed (km/h)",
              answer: numberSpec(average, UNITS.kmh),
              commonErrors: [
                {
                  match: numberSpec(mean, [], { kind: "sf", sf: 3 }),
                  feedback: "Average speed isn't the mean of the speeds: the parts take different times. Use total distance ÷ total time."
                }
              ]
            }
          ],
          rule: {
            kind: "final",
            final: "speed",
            marks: 4,
            method: [
              { box: "stage", marks: 1 },
              { box: "total", marks: 1 },
              { box: "time", marks: 1 }
            ]
          },
          markScheme: [
            `M1 for the distance of one part, e.g. ${variant === "given-distance" ? `\\(${stages[1].v} \\times ${hours(stages[1].minutes)} = ${fmt(distances[1])}\\)` : `\\(${stages[0].v} \\times ${hours(stages[0].minutes)} = ${fmt(distances[0])}\\)`} km`,
            `M1 for the total distance, ${fmt(total)} km`,
            `M1 for the total time, ${totalTime}, to divide by`,
            `A1 for ${fmt(average)} km/h cao`
          ],
          explanation:
            `Average speed = total distance ÷ total time (not the mean of the speeds).\n` +
            `Distances (time in hours): ${stepsText}. Total distance \\(= ${fmt(total)}\\) km.\n` +
            `Total time: ${totalTime}.\nAverage speed \\(= ${fmt(total)} \\div ${hours(minutes)} = ${fmt(average)}\\) km/h.`
        }
      ]
    };
  }
});
