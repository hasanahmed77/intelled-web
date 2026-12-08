// AB2 + AB3/AB4 on the calculator paper: bounds in a journey (pattern catalogue: accuracy-and-bounds.md).
// (a) the bounds of one measurement (B1 B1). (b) Easy/medium: a bound of an average speed (B1 a bound,
// M1 the right pairing, A1 awrt; medium changes minutes to hours). Hard: the upper bound of the
// difference between two average speeds (B1, M1 one speed, M1 the other, M1 the difference, A1).
import { defineTemplate } from "@/features/content/template";
import { NAMES } from "../../../lib/measures";
import { approx, boundSpec, bounds, clean, roundingText, sf3Spec, show } from "../../../lib/bounds";

type Params = { names: string[]; upper: boolean; d1: number; t1: number; d2: number; t2: number; mode: number };

const MODES = [
  { who: "cyclist", verb: "cycles", min: 14, max: 32 },
  { who: "runner", verb: "runs", min: 8, max: 15 },
  { who: "rower", verb: "rows", min: 6, max: 14 }
];

const w3 = (v: number) => (Math.abs(v) >= 1000 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb2-accuracy-and-bounds-journey-bounds",
  subject: "maths-b",
  paper: 2,
  topic: "accuracy-and-bounds",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB2 + AB3/AB4: the bounds of a distance or time, then a bound of an average speed (hard: of the difference of two speeds)",
  pick: (rng) => ({
    names: rng.shuffle([...NAMES]).slice(0, 2),
    upper: rng.bool(),
    d1: rng.int(30, 300),
    t1: rng.int(15, 150),
    d2: rng.int(30, 300),
    t2: rng.int(15, 150),
    mode: rng.int(0, MODES.length - 1)
  }),
  accept: ({ d1, t1, d2, t2, mode }, difficulty) => {
    const m = MODES[mode];
    const speed = (d: number, t: number) => (d / 10) / (t / 60);
    const v1 = speed(d1, t1);
    if (difficulty === "easy") return v1 >= m.min && v1 <= m.max && d1 % 10 !== 0;
    if (difficulty === "medium") return v1 >= m.min && v1 <= m.max && d1 % 10 !== 0 && t1 % 5 === 0 && t1 % 10 !== 0;
    // hard: two journeys of the same kind, the first clearly faster
    const v2 = speed(d2, t2);
    return d1 % 10 !== 0 && d2 % 10 !== 0 && v1 >= m.min && v1 <= m.max && v2 >= m.min && v2 <= m.max && v1 - v2 > 1.5;
  },
  build: ({ names, upper, d1, t1, d2, t2, mode }, difficulty) => {
    const m = MODES[mode];
    const dist = clean(d1 / 10);
    const [dLo, dHi] = bounds(dist, { kind: "dp", dp: 1 });
    const tRound = difficulty === "medium" ? ({ kind: "nearest", unit: 5 } as const) : ({ kind: "nearest", unit: 1 } as const);
    const [tLo, tHi] = bounds(t1, tRound);
    const tWords = difficulty === "medium" ? roundingText(tRound, "minutes") : "to the nearest minute";

    if (difficulty !== "hard") {
      const which = upper ? "upper" : "lower";
      const dUse = upper ? dHi : dLo;
      const tUse = upper ? tLo : tHi;
      const answer = dUse / (tUse / 60);
      const same = (upper ? dHi / (tHi / 60) : dLo / (tLo / 60));
      const minutesSlip = dUse / tUse;
      const sf3 = (v: number) => Number(v.toPrecision(3));
      const errs = [
        { v: same, feedback: `For the ${which} bound of a speed, divide by the ${upper ? "lower" : "upper"} bound of the time: a ${upper ? "shorter" : "longer"} time gives a ${upper ? "higher" : "lower"} speed.` },
        { v: dist / (t1 / 60), feedback: `That uses the measurements as given. Use the bounds.` },
        { v: minutesSlip, feedback: `That is in km per minute. Change the time to hours (divide the minutes by 60) to get km/h.` }
      ].filter((e, i, all) => sf3(e.v) !== sf3(answer) && all.findIndex((o) => sf3(o.v) === sf3(e.v)) === i);
      const partA =
        difficulty === "easy"
          ? {
              id: "a",
              label: "(a)",
              stem: `Write down the lower bound and the upper bound of the distance.`,
              boxes: [
                { id: "dlo", label: "Lower bound (km)", answer: boundSpec(dLo, ["km"]), commonErrors: [{ match: boundSpec(clean(dist - 0.1)), feedback: "To 1 decimal place the bounds are 0.05 either side, not 0.1." }] },
                { id: "dhi", label: "Upper bound (km)", answer: boundSpec(dHi, ["km"]), commonErrors: [{ match: boundSpec(clean(dist + 0.1)), feedback: "To 1 decimal place the bounds are 0.05 either side, not 0.1." }] }
              ],
              rule: { kind: "each" as const, marks: { dlo: 1, dhi: 1 } },
              markScheme: [`B1 for ${show(dLo)}`, `B1 for ${show(dHi)}`],
              explanation: `To 1 decimal place, the distance could be up to 0.05 km either side of ${dist.toFixed(1)} km: ${show(dLo)} km to ${show(dHi)} km.`
            }
          : {
              id: "a",
              label: "(a)",
              stem: `Write down the error interval for the time, \\(t\\) minutes.`,
              boxes: [{ id: "interval", label: "Error interval for \\(t\\)", answer: { type: "inequality" as const, variable: "t", value: `${show(tLo)} <= t < ${show(tHi)}` } }],
              rule: { kind: "all" as const, marks: 1 },
              markScheme: [`B1 for \\(${show(tLo)} \\leqslant t < ${show(tHi)}\\)`],
              explanation: `To the nearest 5 minutes, the time could be up to 2.5 minutes either side of ${t1}: \\(${show(tLo)} \\leqslant t < ${show(tHi)}\\).`
            };
      return {
        stem: `${names[0]} ${m.verb} ${dist.toFixed(1)} km, to 1 decimal place.\nThe journey takes ${t1} minutes, ${tWords}.`,
        parts: [
          partA,
          {
            id: "b",
            label: "(b)",
            stem: `Work out the ${which} bound for ${names[0]}'s average speed, in km/h. Give your answer correct to 3 significant figures.\nShow your working clearly.`,
            boxes: [
              { id: "d", label: "Bound of the distance you use (km)", answer: boundSpec(dUse, ["km"]) },
              { id: "t", label: "Bound of the time you use (minutes)", answer: boundSpec(tUse, ["min", "mins", "minutes"]) },
              {
                id: "speed",
                label: `${which[0].toUpperCase()}${which.slice(1)} bound of the speed (km/h)`,
                answer: sf3Spec(answer, ["km/h", "kmh"]),
                commonErrors: errs.map((e) => ({ match: sf3Spec(e.v), feedback: e.feedback }))
              }
            ],
            rule: { kind: "final", final: "speed", marks: 3, method: [{ box: "d", marks: 1 }, { box: "t", marks: 1 }] },
            markScheme: [
              `B1 for the ${which} bound of the distance, ${show(dUse)}`,
              `M1 for \\(${show(dUse)} \\div \\frac{${show(tUse)}}{60}\\) (the ${upper ? "lower" : "upper"} bound of the time)`,
              `A1 for awrt ${w3(answer)}`
            ],
            explanation:
              `Speed = distance ÷ time. For the ${which} bound, use the ${which} bound of the distance (${show(dUse)} km) and the ${upper ? "lower" : "upper"} bound of the time (${show(tUse)} minutes): a ${upper ? "shorter" : "longer"} time gives a ${upper ? "higher" : "lower"} speed.\n` +
              `${show(tUse)} minutes \\(= \\frac{${show(tUse)}}{60}\\) hours, so the speed is \\(${show(dUse)} \\div \\frac{${show(tUse)}}{60} = ${approx(answer)}\\), ${w3(answer)} km/h to 3 s.f.`
          }
        ]
      };
    }

    // hard: two journeys; upper bound of (faster − slower)
    const dist2 = clean(d2 / 10);
    const [d2Lo, d2Hi] = bounds(dist2, { kind: "dp", dp: 1 });
    const [t2Lo, t2Hi] = bounds(t2, { kind: "nearest", unit: 1 });
    const v1Hi = dHi / (tLo / 60);
    const v2Lo = d2Lo / (t2Hi / 60);
    const answer = v1Hi - v2Lo;
    const bothUpper = dHi / (tLo / 60) - d2Hi / (t2Lo / 60);
    const naive = dist / (t1 / 60) - dist2 / (t2 / 60);
    const sf3 = (v: number) => Number(v.toPrecision(3));
    const errs = [
      { v: bothUpper, feedback: `For the upper bound of a difference, take the smallest possible speed away: use the lower bound of ${names[1]}'s speed.` },
      { v: naive, feedback: `That uses the measurements as given. Work out the bounds of each speed first.` }
    ].filter((e, i, all) => sf3(e.v) !== sf3(answer) && all.findIndex((o) => sf3(o.v) === sf3(e.v)) === i);
    return {
      stem:
        `${names[0]} and ${names[1]} are both ${m.who}s.\n` +
        `${names[0]} ${m.verb} ${dist.toFixed(1)} km, to 1 decimal place, in ${t1} minutes, to the nearest minute.\n` +
        `${names[1]} ${m.verb} ${dist2.toFixed(1)} km, to 1 decimal place, in ${t2} minutes, to the nearest minute.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Write down the upper bound of the time ${names[0]} takes.`,
          boxes: [{ id: "thi", label: "Upper bound (minutes)", answer: boundSpec(tHi, ["min", "mins", "minutes"]), commonErrors: [{ match: boundSpec(t1 + 1), feedback: "To the nearest minute the bounds are half a minute either side." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${show(tHi)}`],
          explanation: `To the nearest minute, the time could be up to half a minute more than ${t1}: ${show(tHi)} minutes.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the upper bound for the difference between their average speeds, in km/h. Give your answer correct to 3 significant figures.\nShow your working clearly.`,
          boxes: [
            { id: "v1", label: `Upper bound of ${names[0]}'s speed (km/h)`, answer: sf3Spec(v1Hi, ["km/h"]) },
            { id: "v2", label: `Lower bound of ${names[1]}'s speed (km/h)`, answer: sf3Spec(v2Lo, ["km/h"]) },
            {
              id: "diff",
              label: "Upper bound of the difference (km/h)",
              answer: sf3Spec(answer, ["km/h"]),
              commonErrors: errs.map((e) => ({ match: sf3Spec(e.v), feedback: e.feedback }))
            }
          ],
          rule: { kind: "final", final: "diff", marks: 4, method: [{ box: "v1", marks: 2 }, { box: "v2", marks: 1 }] },
          markScheme: [
            `B1 M1 for ${names[0]}'s upper bound speed \\(${show(dHi)} \\div \\frac{${show(tLo)}}{60}\\) (\\(= ${w3(v1Hi)}\\)), using the bounds ${show(dHi)} and ${show(tLo)}`,
            `M1 for ${names[1]}'s lower bound speed \\(${show(d2Lo)} \\div \\frac{${show(t2Hi)}}{60}\\) (\\(= ${w3(v2Lo)}\\))`,
            `A1 for awrt ${w3(answer)}`
          ],
          explanation:
            `${names[0]} is faster. The difference is largest when ${names[0]}'s speed is as high as possible and ${names[1]}'s as low as possible.\n` +
            `${names[0]}: \\(${show(dHi)} \\div \\frac{${show(tLo)}}{60} = ${approx(v1Hi)}\\) km/h (upper distance, lower time).\n` +
            `${names[1]}: \\(${show(d2Lo)} \\div \\frac{${show(t2Hi)}}{60} = ${approx(v2Lo)}\\) km/h (lower distance, upper time).\n` +
            `Difference: \\(${approx(answer)}\\), so ${w3(answer)} km/h to 3 s.f.`
        }
      ]
    };
  }
});
