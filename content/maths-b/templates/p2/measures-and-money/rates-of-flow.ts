// MM4: rates of flow, answers in minutes and seconds (pattern catalogue:
// measures-and-money.md). Pearson: one rate 2 marks (M1 volume ÷ rate, A1 cao); two taps
// together 4 marks (M1 a tap's rate, M1 the combined rate, M1 full method, A1 cao).
// Examiner-style mistake: 2.4 minutes written as 2 minutes 40 seconds.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { UNITS, fmt, minSec, numberSpec } from "../../../lib/measures";

type Container = { name: string; min: number; max: number; step: number };
const CONTAINERS: Container[] = [
  { name: "bath", min: 150, max: 300, step: 10 },
  { name: "water tank", min: 600, max: 2400, step: 60 },
  { name: "paddling pool", min: 300, max: 1200, step: 30 },
  { name: "fish tank", min: 60, max: 240, step: 12 }
];

type Params = {
  container: number;
  volume: number;
  /** Easy/Medium (a): one tap, litres per minute (Medium: per second). Hard (a): two taps' fill times in minutes. */
  fill: number[];
  /** (b): drain rate (litres per minute), the tap's rate while it drains (Medium) and the water in at the start. */
  drain: number;
  inflow: number;
  start: number;
};

const range = (lo: number, hi: number) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
/** 6.666… minutes → "6.666\ldots"; 2.4 → "2.4". */
const dec = (x: number) => (whole(x * 1000) ? fmt(Number(x.toFixed(3))) : `${Math.floor(x * 1000) / 1000}\\ldots`);
const sec = (minutes: number) => Math.round(minutes * 60);
const whole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;

/** Minutes and seconds boxes with a working box; final rule on both. */
function timePart(opts: {
  id: string;
  stem: string;
  minutes: number;
  /** Working boxes, one method mark each. */
  working: { label: string; value: number }[];
  markScheme: string[];
  explanation: string;
  marks: number;
}): QuestionPart {
  const s = sec(opts.minutes);
  const m = Math.floor(s / 60);
  const rest = s - 60 * m;
  const decimals = Math.round((opts.minutes - m) * 100);
  return {
    id: opts.id,
    label: `(${opts.id})`,
    stem: `${opts.stem}\nGive your answer in minutes and seconds.`,
    boxes: [
      ...opts.working.map((w, i) => ({ id: `working${i ? i + 1 : ""}`, label: w.label, answer: numberSpec(w.value, [], { kind: "sf" as const, sf: 3 }) })),
      { id: "minutes", label: "Minutes", answer: numberSpec(m, UNITS.minutes) },
      {
        id: "seconds",
        label: "Seconds",
        answer: numberSpec(rest, UNITS.seconds),
        commonErrors:
          decimals !== rest && decimals < 60 && decimals > 0
            ? [{ match: numberSpec(decimals), feedback: `\\(${dec(opts.minutes)}\\) minutes isn't ${m} minutes ${decimals} seconds: multiply the decimal part by 60.` }]
            : []
      }
    ],
    rule: {
      kind: "final",
      final: ["minutes", "seconds"],
      marks: opts.marks,
      method: opts.working.map((_, i) => ({ box: `working${i ? i + 1 : ""}`, marks: 1 }))
    },
    markScheme: opts.markScheme,
    explanation: `${opts.explanation}\nThe part after the decimal point is a fraction of a minute: \\(${dec(opts.minutes - m)} \\times 60 = ${rest}\\) seconds. So the time is ${minSec(s)}.`
  };
}

export default defineTemplate<Params>({
  id: "mb2-measures-and-money-rates-of-flow",
  subject: "maths-b",
  paper: 2,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM4: filling and emptying at constant rates, time in minutes and seconds",
  pick: (rng, difficulty) => {
    const container = rng.int(0, CONTAINERS.length - 1);
    const c = CONTAINERS[container];
    let volume = c.step * rng.int(c.min / c.step, c.max / c.step);
    let fill: number[];
    let inflow = 0;
    if (difficulty === "easy") fill = [rng.int(Math.max(2, Math.round(volume / 25)), Math.max(3, Math.round(volume / 4)))];
    else if (difficulty === "medium") {
      fill = [rng.int(2, 30) / 10]; // litres per second
      inflow = rng.int(2, 15);
    } else {
      // two fill times; the volume a multiple of both, so each tap's rate is whole
      const t1 = rng.int(5, 25);
      const t2 = rng.int(t1 + 2, 40);
      fill = [t1, t2];
      const l = lcm(t1, t2);
      const ks = range(Math.ceil(c.min / l), Math.floor(c.max / l));
      volume = l * (ks.length ? rng.pick(ks) : 1);
    }
    const start = difficulty === "medium" ? volume - c.step * rng.int(0, 3) : volume;
    // a drain rate giving a time of 1 to 60 minutes with whole seconds and some left over
    const drains = range(inflow + 2, inflow + 200).filter((d) => {
      const t = start / (d - inflow);
      return t >= 1 && t <= 60 && whole(t * 60) && !whole(t);
    });
    const drain = drains.length ? rng.pick(drains) : inflow + 1;
    return { container, volume, fill, drain, inflow, start };
  },
  accept: ({ container, volume, fill, drain, inflow, start }, difficulty) => {
    const c = CONTAINERS[container];
    if (volume < c.min || volume > c.max) return false;
    // not the past paper's own numbers (240 litres; 12 and 15 minutes; drain 100 litres per minute)
    if ((volume === 240 && drain === 100) || (fill[0] === 12 && fill[1] === 15)) return false;
    const drainTime = start / (drain - inflow);
    const drainOk = drain > inflow && whole(drainTime * 60) && !whole(drainTime) && drainTime >= 1 && drainTime <= 60;
    if (difficulty === "easy") {
      const t = volume / fill[0];
      return whole(t * 60) && !whole(t) && t >= 2 && t <= 60 && drainOk && drain !== fill[0];
    }
    if (difficulty === "medium") {
      const seconds = volume / fill[0];
      return whole(seconds) && seconds % 60 !== 0 && seconds >= 120 && seconds <= 3600 && drainOk && inflow > 0;
    }
    const [t1, t2] = fill;
    const together = (t1 * t2) / (t1 + t2);
    const rates = fill.map((t) => volume / t);
    return t1 < t2 && whole(together * 60) && !whole(together) && rates.every((r) => whole(r * 10)) && drainOk;
  },
  build: ({ container, volume, fill, drain, inflow, start }, difficulty) => {
    const name = CONTAINERS[container].name;
    const parts: QuestionPart[] = [];

    if (difficulty === "easy") {
      const t = volume / fill[0];
      parts.push(
        timePart({
          id: "a",
          stem: `Water flows into the empty ${name} at a constant rate of ${fill[0]} litres per minute.\nWork out the time it takes to fill the ${name}.`,
          minutes: t,
          working: [{ label: "Time in minutes", value: t }],
          marks: 2,
          markScheme: [`M1 for \\(${volume} \\div ${fill[0]}\\) \\((= ${dec(t)}\\) minutes)`, `A1 for ${minSec(sec(t))} cao`],
          explanation: `Time = volume ÷ rate \\(= ${volume} \\div ${fill[0]} = ${dec(t)}\\) minutes.`
        })
      );
    } else if (difficulty === "medium") {
      const seconds = volume / fill[0];
      const t = seconds / 60;
      parts.push(
        timePart({
          id: "a",
          stem: `Water flows into the empty ${name} at a constant rate of ${fmt(fill[0])} litres per second.\nWork out the time it takes to fill the ${name}.`,
          minutes: t,
          working: [{ label: "Time in seconds", value: seconds }],
          marks: 2,
          markScheme: [`M1 for \\(${volume} \\div ${fmt(fill[0])} = ${fmt(seconds)}\\) seconds oe`, `A1 for ${minSec(seconds)} cao`],
          explanation: `Time = volume ÷ rate \\(= ${volume} \\div ${fmt(fill[0])} = ${fmt(seconds)}\\) seconds \\(= ${fmt(seconds)} \\div 60 = ${dec(t)}\\) minutes.`
        })
      );
    } else {
      const [t1, t2] = fill;
      const r1 = volume / t1;
      const r2 = volume / t2;
      const together = volume / (r1 + r2);
      const p = timePart({
        id: "a",
        stem:
          `The ${name} holds ${volume} litres. Two taps fill it at constant rates.\n` +
          `Tap A on its own fills the empty ${name} in ${t1} minutes. Tap B on its own fills it in ${t2} minutes.\n` +
          `Work out the time it takes to fill the empty ${name} with both taps on together.`,
        minutes: together,
        working: [
          { label: "Rate of tap A (litres per minute)", value: r1 },
          { label: "Both taps together (litres per minute)", value: r1 + r2 },
          { label: "Time in minutes", value: together }
        ],
        marks: 4,
        markScheme: [
          `M1 for the rate of one tap, e.g. \\(${volume} \\div ${t1} = ${fmt(r1)}\\) litres per minute`,
          `M1 for the combined rate \\(${fmt(r1)} + ${fmt(r2)} = ${fmt(r1 + r2)}\\) litres per minute`,
          `M1 for \\(${volume} \\div ${fmt(r1 + r2)}\\) \\((= ${dec(together)}\\) minutes)`,
          `A1 for ${minSec(sec(together))} cao`
        ],
        explanation:
          `Work with rates, not times. Tap A: \\(${volume} \\div ${t1} = ${fmt(r1)}\\) litres per minute; tap B: \\(${volume} \\div ${t2} = ${fmt(r2)}\\) litres per minute.\n` +
          `Together: \\(${fmt(r1)} + ${fmt(r2)} = ${fmt(r1 + r2)}\\) litres per minute, so the time is \\(${volume} \\div ${fmt(r1 + r2)} = ${dec(together)}\\) minutes.`
      });
      const added = t1 + t2;
      const mean = (t1 + t2) / 2;
      const minutes = p.boxes.find((b) => b.id === "minutes");
      if (minutes) {
        minutes.commonErrors = [
          { match: numberSpec(added), feedback: "Two taps fill it faster than either one, so the time is less than both. Add the rates, not the times." },
          ...(whole(mean) && mean !== Math.floor(together) ? [{ match: numberSpec(mean), feedback: "Don't average the times: add the two rates (litres per minute), then divide the volume by the total rate." }] : [])
        ].filter((e) => e.match.value !== Math.floor(together));
      }
      parts.push(p);
    }

    // (b) emptying: Easy and Hard a plain drain; Medium with the tap still running
    const net = drain - inflow;
    const drainTime = start / net;
    parts.push(
      timePart({
        id: "b",
        stem:
          inflow > 0
            ? `The plug is pulled out when the ${name} has ${start} litres of water in it. Water drains out at ${drain} litres per minute, but the tap is still on and adds ${inflow} litres per minute.\nWork out the time it takes for the ${name} to empty.`
            : `When the ${name} is full, water drains out of it at a constant rate of ${drain} litres per minute.\nWork out the time it takes for the ${name} to empty.`,
        minutes: drainTime,
        working: [...(inflow > 0 ? [{ label: "Rate it empties (litres per minute)", value: net }] : []), { label: "Time in minutes", value: drainTime }],
        marks: inflow > 0 ? 3 : 2,
        markScheme:
          inflow > 0
            ? [
                `M1 for the rate it empties: \\(${drain} - ${inflow} = ${net}\\) litres per minute`,
                `M1 for \\(${start} \\div ${net}\\) \\((= ${dec(drainTime)}\\) minutes)`,
                `A1 for ${minSec(sec(drainTime))} cao`
              ]
            : [`M1 for \\(${start} \\div ${drain}\\) \\((= ${dec(drainTime)}\\) minutes)`, `A1 for ${minSec(sec(drainTime))} cao`],
        explanation:
          inflow > 0
            ? `Water goes out at ${drain} and in at ${inflow} litres per minute, so the ${name} loses \\(${drain} - ${inflow} = ${net}\\) litres per minute.\nTime \\(= ${start} \\div ${net} = ${dec(drainTime)}\\) minutes.`
            : `Time = volume ÷ rate \\(= ${start} \\div ${drain} = ${dec(drainTime)}\\) minutes.`
      })
    );
    const stem = difficulty === "hard" ? "" : `A ${name} holds ${volume} litres of water when it is full.`;
    return { stem, parts };
  }
});
