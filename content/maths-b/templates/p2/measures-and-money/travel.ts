// MM1 then MM2 (pattern catalogue: measures-and-money.md): a Paper 2 journey question.
// (a) the distance from a speed and a time in hours and minutes (M1 time in one unit, M1
// speed × time, A1); (b) an average speed: the return trip (Easy), the round trip (Medium) or
// the round trip with a stop (Hard). Calculator paper: answers to 3 significant figures.
import { defineTemplate } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { TRAVELLERS, UNITS, duration, fmt, numberSpec } from "../../../lib/measures";

type Params = { traveller: number; v: number; out: number; back: number; stop: number; places: [string, string] };

const PLACES = [
  ["Ashford", "Bexley"],
  ["Carlow", "Dunmore"],
  ["Elmbridge", "Fairview"],
  ["Granton", "Hillcrest"],
  ["Kingsley", "Lakeside"],
  ["Marston", "Northfield"]
] as const;

/** Exact if it has at most 2 decimal places, otherwise to 3 significant figures. */
function answerSpec(value: number, units: readonly string[]): NumberSpec {
  return Number.isInteger(Math.round(value * 100 * 1e6) / 1e6) ? numberSpec(value, units) : numberSpec(value, units, { kind: "sf", sf: 3 });
}
/**
 * A later answer worked from (a): right whether the student used the exact distance or
 * (a) to 3 s.f. Accepts anything between the two, padded by half a unit in the 3rd s.f.
 */
function fromA(values: number[], units: readonly string[]): NumberSpec {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = 0.5 * 10 ** (Math.floor(Math.log10(hi)) - 2);
  const shownValue = exact(values[0]) ? values[0] : Number(values[0].toPrecision(3));
  return numberSpec(shownValue, units, { kind: "range", min: lo - pad, max: hi + pad });
}
const shown = (value: number) => (Number.isInteger(Math.round(value * 100 * 1e6) / 1e6) ? fmt(value) : Number(value.toPrecision(3)).toString());
const exact = (value: number) => Number.isInteger(Math.round(value * 100 * 1e6) / 1e6);
const hoursText = (minutes: number) => (Number.isInteger((minutes * 100) / 60) ? fmt(minutes / 60) : `\\frac{${minutes}}{60}`);

export default defineTemplate<Params>({
  id: "mb2-measures-and-money-travel",
  subject: "maths-b",
  paper: 2,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM1 + MM2: distance from speed and time, then the average speed of a return or round trip",
  pick: (rng, difficulty) => {
    const traveller = rng.pick([2, 3, 4, 5]); // car, coach, train, boat
    const { min, max } = TRAVELLERS[traveller];
    const out = 60 * rng.int(1, 3) + rng.int(1, 59);
    return {
      traveller,
      v: rng.int(min, max),
      out,
      back: out + rng.pick([-1, 1]) * rng.int(8, 40),
      stop: difficulty === "hard" ? rng.int(15, 90) : 0,
      places: [...rng.pick(PLACES)] as [string, string]
    };
  },
  accept: ({ out, back }, difficulty) => {
    // Easy (a) times are tenths of an hour; Medium and Hard use any minutes
    const tenths = out % 6 === 0;
    return back >= 30 && back !== out && out % 60 !== 0 && (difficulty === "easy" ? tenths : !tenths);
  },
  build: ({ traveller, v, out, back, stop, places }, difficulty) => {
    const { who } = TRAVELLERS[traveller];
    const [A, B] = places;
    const d = (v * out) / 60;
    const dShown = shown(d);
    const dRounded = Number(dShown);
    const vehicle = `the ${who}`;

    const partA = {
      id: "a",
      label: "(a)",
      stem: `Work out the distance from ${A} to ${B}, in km.${exact(d) ? "" : " Give your answer to 3 significant figures."}`,
      boxes: [
        { id: "working", label: "Time in hours", answer: numberSpec(out / 60, UNITS.hours, { kind: "sf", sf: 3 }) },
        {
          id: "distance",
          label: "Distance (km)",
          answer: answerSpec(d, UNITS.km),
          commonErrors: [
            {
              match: numberSpec(v * (Math.floor(out / 60) + (out % 60) / 100), [], { kind: "sf", sf: 3 }),
              feedback: `${duration(out)} isn't ${fmt(Math.floor(out / 60) + (out % 60) / 100)} hours: ${out % 60} minutes is \\(\\frac{${out % 60}}{60}\\) of an hour.`
            }
          ].filter((e) => Math.abs((e.match.value as number) - d) > 0.05)
        }
      ],
      rule: { kind: "final" as const, final: "distance", marks: 3, method: [{ box: "working", marks: 1 }] },
      markScheme: [
        `M1 for the time in one unit: ${duration(out)} \\(= ${hoursText(out)}\\) hours${hoursText(out).startsWith("\\frac") ? ` \\(= ${shown(out / 60)}\\ldots\\)` : ""} (or ${out} minutes)`,
        `M1 for \\(${v} \\times ${hoursText(out)}\\) oe`,
        `A1 for ${dShown} km${exact(d) ? " cao" : " (awrt)"}`
      ],
      explanation: `Change the time to hours: ${duration(out)} \\(= ${hoursText(out)}\\) hours. Distance = speed × time \\(= ${v} \\times ${hoursText(out)} = ${exact(d) ? fmt(d) : `${fmt(Number(d.toPrecision(6)))}\\ldots`}\\) km${exact(d) ? "" : `, ${dShown} km to 3 s.f.`}.`
    };

    const intro = `A ${who} travels from ${A} to ${B}.\nThe journey takes ${duration(out)} at an average speed of ${v} km/h.`;

    if (difficulty === "easy") {
      const speedBack = d / (back / 60);
      return {
        stem: intro,
        parts: [
          partA,
          {
            id: "b",
            label: "(b)",
            stem: `The ${who} returns from ${B} to ${A} along the same route. The return journey takes ${duration(back)}.\nWork out the average speed of the ${who} for the return journey, in km/h. Give your answer to 3 significant figures.`,
            boxes: [
              { id: "working", label: "Time in hours", answer: numberSpec(back / 60, UNITS.hours, { kind: "sf", sf: 3 }) },
              {
                id: "speed",
                label: "Average speed (km/h)",
                answer: fromA([speedBack, dRounded / (back / 60)], UNITS.kmh),
                ft: { kind: "expression", value: `a * 60 / ${back}`, inputs: { a: "a/distance" }, accuracy: { kind: "sf", sf: 3 } },
                commonErrors: [{ match: numberSpec(d / back, [], { kind: "sf", sf: 3 }), feedback: "That's km per minute. Change the time into hours first." }]
              }
            ],
            rule: { kind: "final", final: "speed", marks: 2, method: [{ box: "working", marks: 1 }] },
            markScheme: [`M1 for \\(${dShown} \\div ${hoursText(back)}\\) (ft their (a))`, `A1 for ${shown(speedBack)} km/h (awrt), ft their (a)`],
            explanation: `${duration(back)} \\(= ${hoursText(back)}\\) hours. Average speed \\(= ${dShown} \\div ${hoursText(back)} = ${shown(speedBack)}\\) km/h (3 s.f.).`
          }
        ]
      };
    }

    const totalMinutes = out + back + stop;
    const average = (2 * d) / (totalMinutes / 60);
    const withoutStop = (2 * d) / ((out + back) / 60);
    const backSpeed = d / (back / 60);
    const stopText = stop ? `\nThe ${who} waits at ${B} for ${stop} minutes before the return journey.` : "";
    const speedSpec = fromA([average, (2 * dRounded) / (totalMinutes / 60)], UNITS.kmh);
    const range = speedSpec.accuracy?.kind === "range" ? speedSpec.accuracy : { min: average, max: average };
    const errors = [
      { value: (v + backSpeed) / 2, feedback: "Average speed isn't the mean of the two speeds: use total distance ÷ total time." },
      ...(stop ? [{ value: withoutStop, feedback: `The time waiting at ${B} is part of the total time: add the ${stop} minutes.` }] : []),
      { value: d / (totalMinutes / 60), feedback: `The round trip is there and back: the total distance is \\(2 \\times ${dShown}\\) km.` }
      // a mistake must be clearly wrong: outside the accepted range, by a whole unit in the 3rd s.f.
    ].filter((e) => e.value < 2 * range.min - range.max || e.value > 2 * range.max - range.min);
    return {
      stem: intro,
      parts: [
        partA,
        {
          id: "b",
          label: "(b)",
          stem:
            `The ${who} then returns from ${B} to ${A} along the same route. The return journey takes ${duration(back)}.${stopText}\n` +
            `Work out the average speed of the ${who} for the whole time from leaving ${A} to getting back to ${A}, in km/h. Give your answer to 3 significant figures.`,
          boxes: [
            {
              id: "distance",
              label: "Total distance (km)",
              answer: fromA([2 * d, 2 * dRounded], UNITS.km),
              ft: { kind: "expression", value: "2 * a", inputs: { a: "a/distance" } }
            },
            { id: "time", label: "Total time in hours", answer: numberSpec(totalMinutes / 60, UNITS.hours, { kind: "sf", sf: 3 }) },
            {
              id: "speed",
              label: "Average speed (km/h)",
              answer: speedSpec,
              ft: { kind: "expression", value: `2 * a * 60 / ${totalMinutes}`, inputs: { a: "a/distance" }, accuracy: { kind: "sf", sf: 3 } },
              commonErrors: errors.map((e) => ({ match: numberSpec(e.value, [], { kind: "sf", sf: 3 }), feedback: e.feedback }))
            }
          ],
          rule: {
            kind: "final",
            final: "speed",
            marks: 3,
            method: [
              { box: "distance", marks: 1 },
              { box: "time", marks: 1 }
            ]
          },
          markScheme: [
            `M1 for the total distance \\(2 \\times ${dShown} = ${shown(2 * d)}\\) km (ft their (a))`,
            `M1 for the total time \\(${totalMinutes}\\) minutes \\(= ${shown(totalMinutes / 60)}\\ldots\\) hours${stop ? `, including the ${stop} minutes at ${B}` : ""}`,
            `A1 for ${shown(average)} km/h (awrt), ft their (a)`
          ],
          explanation:
            `Average speed = total distance ÷ total time.\nTotal distance \\(= 2 \\times ${dShown} = ${shown(2 * d)}\\) km.\n` +
            `Total time \\(= ${out} + ${back}${stop ? ` + ${stop}` : ""} = ${totalMinutes}\\) minutes \\(= \\frac{${totalMinutes}}{60}\\) hours${stop ? " (the wait counts: the question asks for the whole time)" : ""}.\n` +
            `Average speed \\(= ${shown(2 * d)} \\div \\frac{${totalMinutes}}{60} = ${shown(average)}\\) km/h (3 s.f.).`
        }
      ]
    };
  }
});
