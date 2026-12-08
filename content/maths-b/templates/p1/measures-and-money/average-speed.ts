// MM1: speed, distance or time from the other two, with the time in minutes or in hours and
// minutes (pattern catalogue: measures-and-money.md). Pearson: M1 for the time in hours,
// A1 cao (Paper 1, no calculator).
import { defineTemplate } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { TRAVELLERS, UNITS, duration, fmt, numberSpec } from "../../../lib/measures";

type Ask = "speed" | "distance" | "time";
type Params = { traveller: number; ask: Ask; v: number; minutes: number };

/** Time in hours; a recurring decimal (20 minutes) also accepts 0.33. */
function hoursSpec(minutes: number): NumberSpec {
  const t = minutes / 60;
  return (minutes * 100) % 60 === 0 ? numberSpec(t, UNITS.hours) : numberSpec(t, UNITS.hours, { kind: "range", min: t - 0.005, max: t + 0.005 });
}

/** "2 hours 24 minutes" misread as 2.24 hours. */
const misread = (minutes: number) => Math.floor(minutes / 60) + (minutes % 60) / 100;

function hoursWorking(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const frac = `\\frac{${m}}{60}`;
  const t = fmt(minutes / 60);
  if (h === 0) return `${duration(minutes)} \\(= ${frac}\\) hours \\(= ${(minutes * 100) % 60 === 0 ? t : `${fmt(Number((minutes / 60).toFixed(3)))}\\ldots`}\\) hours`;
  if (m === 0) return `${duration(minutes)}`;
  return `${duration(minutes)} \\(= ${h} + ${frac} = ${t}\\) hours`;
}

export default defineTemplate<Params>({
  id: "mb1-measures-and-money-average-speed",
  subject: "maths-b",
  paper: 1,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM1: speed, distance or time from the other two, time in minutes or hours and minutes",
  pick: (rng, difficulty) => {
    const traveller = rng.int(0, TRAVELLERS.length - 1);
    const { min, max } = TRAVELLERS[traveller];
    const v = rng.int(min, max);
    if (difficulty === "easy") {
      return { traveller, ask: rng.pick(["speed", "distance"] as const), v, minutes: rng.pick([15, 30, 45, 90, 150]) };
    }
    if (difficulty === "medium") {
      return { traveller, ask: rng.pick(["speed", "speed", "distance"] as const), v, minutes: 60 * rng.int(1, 3) + 6 * rng.int(1, 9) };
    }
    return { traveller, ask: "time", v, minutes: 60 * rng.int(1, 4) + 3 * rng.int(1, 19) };
  },
  accept: ({ traveller, ask, v, minutes }, difficulty) => {
    const d = (v * minutes) / 60;
    const short = TRAVELLERS[traveller].who === "runner" ? minutes <= 180 : true;
    // whole distances; the time in hours ends (no recurring decimal) except easy 20 and 40 minutes
    const ends = difficulty === "easy" || (minutes * 100) % 60 === 0;
    // half hours are Easy; Medium and Hard need the minutes worked out
    const notHalf = difficulty === "easy" || minutes % 60 !== 30;
    return Number.isInteger(d) && d >= 3 && short && ends && notHalf;
  },
  build: ({ traveller, ask, v, minutes }) => {
    const { who, verb } = TRAVELLERS[traveller];
    const d = (v * minutes) / 60;
    const t = minutes / 60;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const working = { id: "working", label: "Time in hours", answer: hoursSpec(minutes) };
    const workingLine = `M1 for the time in hours: ${hoursWorking(minutes)}`;

    if (ask === "speed") {
      const wrongs = [
        { value: d / minutes, feedback: "That's the speed in km per minute. Change the time to hours first (or multiply by 60)." },
        ...(m > 0 && h > 0 ? [{ value: d / misread(minutes), feedback: `${duration(minutes)} isn't ${fmt(misread(minutes))} hours: ${m} minutes is \\(\\frac{${m}}{60}\\) of an hour.` }] : []),
        { value: (d * minutes) / 60, feedback: "Speed is distance ÷ time, not distance × time." }
      ].filter((w) => Math.abs(w.value - v) > 1e-6);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `A ${who} ${verb} ${fmt(d)} km in ${duration(minutes)}.\nWork out the average speed of the ${who}, in km/h.`,
            boxes: [
              working,
              {
                id: "speed",
                label: "Average speed (km/h)",
                answer: numberSpec(v, UNITS.kmh),
                commonErrors: wrongs.map((w) => ({ match: numberSpec(w.value, [], { kind: "sf", sf: 3 }), feedback: w.feedback }))
              }
            ],
            rule: { kind: "final", final: "speed", marks: 2, method: [{ box: "working", marks: 1 }] },
            markScheme: [workingLine, `A1 for ${v} km/h cao`],
            explanation: `Change the time to hours: ${hoursWorking(minutes)}.\nAverage speed = distance ÷ time \\(= ${fmt(d)} \\div ${m === 0 || h === 0 ? `\\frac{${minutes}}{60}` : fmt(t)} = ${v}\\) km/h.`
          }
        ]
      };
    }

    if (ask === "distance") {
      const wrongs = [
        { value: v * minutes, feedback: "The speed is per hour, so the time must be in hours, not minutes." },
        ...(m > 0 && h > 0 ? [{ value: v * misread(minutes), feedback: `${duration(minutes)} isn't ${fmt(misread(minutes))} hours: ${m} minutes is \\(\\frac{${m}}{60}\\) of an hour.` }] : []),
        { value: v / t, feedback: "Distance is speed × time, not speed ÷ time." }
      ].filter((w) => Math.abs(w.value - d) > 1e-6);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `A ${who} ${verb} for ${duration(minutes)} at an average speed of ${v} km/h.\nWork out the distance the ${who} travels, in km.`,
            boxes: [
              working,
              {
                id: "distance",
                label: "Distance (km)",
                answer: numberSpec(d, UNITS.km),
                commonErrors: wrongs.map((w) => ({ match: numberSpec(w.value, [], { kind: "sf", sf: 3 }), feedback: w.feedback }))
              }
            ],
            rule: { kind: "final", final: "distance", marks: 2, method: [{ box: "working", marks: 1 }] },
            markScheme: [workingLine, `A1 for ${fmt(d)} km cao`],
            explanation: `Change the time to hours: ${hoursWorking(minutes)}.\nDistance = speed × time \\(= ${v} \\times ${m === 0 || h === 0 ? `\\frac{${minutes}}{60}` : fmt(t)} = ${fmt(d)}\\) km.`
          }
        ]
      };
    }

    // time: d ÷ v hours, then the decimal part of an hour into minutes
    const decimalDigits = Math.round((t - h) * 100);
    // 2.5 hours read as 2 hours 50 minutes
    const minuteWrongs = [
      { value: decimalDigits, feedback: `\\(${fmt(t)}\\) hours isn't ${h} hour${h === 1 ? "" : "s"} ${decimalDigits} minutes: \\(${fmt(t - h)}\\) of an hour is \\(${fmt(t - h)} \\times 60\\) minutes.` }
    ].filter((w) => w.value !== m && w.value < 60);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `A ${who} ${verb} ${fmt(d)} km at an average speed of ${v} km/h.\nWork out the time taken. Give your answer in hours and minutes.`,
          boxes: [
            working,
            { id: "hours", label: "Hours", answer: numberSpec(h, UNITS.hours) },
            {
              id: "minutes",
              label: "Minutes",
              answer: numberSpec(m, UNITS.minutes),
              commonErrors: minuteWrongs.map((w) => ({ match: numberSpec(w.value), feedback: w.feedback }))
            }
          ],
          rule: { kind: "final", final: ["hours", "minutes"], marks: 2, method: [{ box: "working", marks: 1 }] },
          markScheme: [`M1 for \\(${fmt(d)} \\div ${v} = ${fmt(t)}\\) hours`, `A1 for ${duration(minutes)} cao`],
          explanation: `Time = distance ÷ speed \\(= ${fmt(d)} \\div ${v} = ${fmt(t)}\\) hours.\nThe decimal part is a fraction of an hour: \\(${fmt(t - h)} \\times 60 = ${m}\\) minutes. So the time is ${duration(minutes)}.`
        }
      ]
    };
  }
});
