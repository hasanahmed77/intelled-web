// SF5: problems in context with standard form, from the specification ("solve problems involving
// standard form"; pattern catalogue: standard-form.md). Calculator paper, answers to 3 s.f.
// Every method mark has a working box; the final box needs standard form.
// Easy: one multiplication (M1 A1). Medium: two steps, e.g. per person then per day (M1 M1 A1).
// Hard: a unit change as well (km to m, g to kg, megabytes to bytes) (M1 M1 A1).
import { defineTemplate } from "@/features/content/template";
import { approx } from "../../../lib/bounds";
import { anyFormSpec, latex, normal, sfSpec, tidy, type SF } from "../../../lib/standard-form";

type Params = { kind: number; p: number; q: number; r: number };

type Step = { label: string; value: number; ms: string; how: string };
type Made = { text: string; ask: string; unit: string; steps: Step[]; answer: number; wrong: { value: number; feedback: string }[] };

/** v in standard form, as LaTeX, rounded to `figs` significant figures. */
function sfx(v: number, figs: number): string {
  const r = Number(v.toPrecision(figs));
  const e = Math.floor(Math.log10(Math.abs(r)));
  return latex(normal({ m: tidy(r / 10 ** e), e }));
}
/** A value in the working: exact if it has at most 4 significant figures, else 4 and "…". */
const work = (v: number) => (Number(v.toPrecision(4)) === tidy(v) ? sfx(v, 4) : `${sfx(v, 4).replace(" \\times", "\\ldots \\times")}`);
const ans3 = (v: number) => sfx(v, 3);

const CASES: Record<string, ((p: number, q: number, r: number) => Made)[]> = {
  easy: [
    (p, q) => {
      const grain: SF = { m: tidy(1 + p / 10), e: -2 };
      const n = q * 2; // millions
      const v = grain.m * 10 ** grain.e * n * 1e6;
      return {
        text: `One grain of rice has a mass of \\(${latex(grain)}\\) grams.\nA sack holds ${n} million grains of rice.`,
        ask: `Work out the total mass of the rice in the sack, in grams.`,
        unit: "grams",
        steps: [{ label: "Total mass, in any form", value: v, ms: "M1 for the mass of one grain × the number of grains", how: `Total mass = mass of one grain × number of grains \\(= ${latex(grain)} \\times ${n} \\times 10^{6}\\)` }],
        answer: v,
        wrong: [{ value: grain.m * 10 ** grain.e * n, feedback: `${n} million is \\(${n} \\times 10^{6}\\), not ${n}.` }]
      };
    },
    (p, q) => {
      const t = 100 + p * 37 + q; // seconds
      const v = 3e8 * t;
      return {
        text: `Light travels at \\(3 \\times 10^{8}\\) metres per second.\nLight from the Sun takes ${t} seconds to reach a planet.`,
        ask: `Work out the distance from the Sun to the planet, in metres.`,
        unit: "metres",
        steps: [{ label: "Distance, in any form", value: v, ms: "M1 for speed × time", how: `Distance = speed × time \\(= 3 \\times 10^{8} \\times ${t}\\)` }],
        answer: v,
        wrong: [{ value: 3e8 / t, feedback: `Distance = speed × time: multiply, don't divide.` }]
      };
    },
    (p, q, r) => {
      const people: SF = { m: tidy(1 + (p * 10 + q) / 100), e: 7 };
      const litres = 120 + r * 15;
      const v = people.m * 10 ** people.e * litres;
      return {
        text: `The population of a country is \\(${latex(people)}\\).\nOn average, each person uses ${litres} litres of water a day.`,
        ask: `Work out the total amount of water the people of the country use in one day, in litres.`,
        unit: "litres",
        steps: [{ label: "Total, in any form", value: v, ms: "M1 for the population × the litres each", how: `Total = number of people × litres each \\(= ${latex(people)} \\times ${litres}\\)` }],
        answer: v,
        wrong: [{ value: (people.m * 10 ** people.e) / litres, feedback: `Each person uses ${litres} litres, so multiply the population by ${litres}.` }]
      };
    }
  ],
  medium: [
    (p, q) => {
      const spend: SF = { m: tidy(2 + p / 10 + q / 100), e: 11 };
      const people: SF = { m: tidy(3 + (p + q) / 10), e: 7 };
      const each = (spend.m * 10 ** spend.e) / (people.m * 10 ** people.e);
      const v = each / 365;
      return {
        text: `In one year, a country spent \\(${latex(spend)}\\) dollars on health.\nThe population of the country is \\(${latex(people)}\\).`,
        ask: `Work out the average amount spent on health per person per day, in dollars. Use 365 days in a year.`,
        unit: "dollars",
        steps: [
          { label: "Amount per person in the year (dollars)", value: each, ms: "M1 for the amount per person in the year", how: `Per person in the year: \\(${latex(spend)} \\div (${latex(people)}) = ${work(each)}\\) dollars.` },
          { label: "Amount per person per day, in any form", value: v, ms: "M1 for ÷ 365 as well", how: `Per day: \\(${work(each)} \\div 365\\)` }
        ],
        answer: v,
        wrong: [{ value: each, feedback: `That is the amount per person for the whole year. Divide by 365 for one day.` }]
      };
    },
    (p, q, r) => {
      const thick: SF = { m: tidy(8 + p / 10), e: -3 }; // cm
      const packs = 20 + q * 3 + r;
      const sheets = packs * 500;
      const cm = thick.m * 10 ** thick.e * sheets;
      const v = cm / 100;
      return {
        text: `A sheet of paper is \\(${latex(thick)}\\) cm thick.\nA pile is made from ${packs} packs of paper. Each pack has 500 sheets.`,
        ask: `Work out the height of the pile, in metres.`,
        unit: "metres",
        steps: [
          { label: "Height of the pile (cm)", value: cm, ms: "M1 for the height in cm", how: `Number of sheets: \\(${packs} \\times 500 = ${sheets}\\). Height: \\(${sheets} \\times ${latex(thick)} = ${work(cm)}\\) cm.` },
          { label: "Height in metres, in any form", value: v, ms: "M1 for ÷ 100 to change to metres", how: `In metres: \\(${work(cm)} \\div 100\\)` }
        ],
        answer: v,
        wrong: [{ value: cm, feedback: `That is the height in centimetres. Divide by 100 for metres.` }]
      };
    },
    (p, q) => {
      const pool: SF = { m: tidy(1.5 + p / 10 + q / 100), e: 6 }; // litres
      const rate: SF = { m: tidy(1 + q / 10), e: 3 }; // litres per minute
      const minutes = (pool.m * 10 ** pool.e) / (rate.m * 10 ** rate.e);
      const v = minutes / 60;
      return {
        text: `A swimming pool holds \\(${latex(pool)}\\) litres of water.\nA pump empties the pool at a rate of \\(${latex(rate)}\\) litres per minute.`,
        ask: `Work out the time it takes the pump to empty the pool, in hours.`,
        unit: "hours",
        steps: [
          { label: "Time in minutes", value: minutes, ms: "M1 for the volume ÷ the rate", how: `Time in minutes \\(= ${latex(pool)} \\div (${latex(rate)}) = ${work(minutes)}\\).` },
          { label: "Time in hours, in any form", value: v, ms: "M1 for ÷ 60 to change to hours", how: `In hours: \\(${work(minutes)} \\div 60\\)` }
        ],
        answer: v,
        wrong: [{ value: minutes, feedback: `That is the time in minutes. Divide by 60 for hours.` }]
      };
    }
  ],
  hard: [
    (p, q) => {
      const km: SF = { m: tidy(1 + p / 10 + q / 100), e: 8 };
      const m = km.m * 10 ** km.e * 1000;
      const seconds = m / 3e8;
      const v = seconds / 60;
      return {
        text: `The distance from a star to a planet is \\(${latex(km)}\\) km.\nLight travels at \\(3 \\times 10^{8}\\) metres per second.`,
        ask: `Work out the time it takes light from the star to reach the planet, in minutes.`,
        unit: "minutes",
        steps: [
          { label: "Time in seconds", value: seconds, ms: "M1 for the distance in metres ÷ the speed", how: `In metres the distance is \\(${latex(km)} \\times 1000 = ${work(m)}\\) m.\nTime = distance ÷ speed \\(= ${work(m)} \\div (3 \\times 10^{8}) = ${work(seconds)}\\) seconds.` },
          { label: "Time in minutes, in any form", value: v, ms: "M1 for ÷ 60 to change to minutes", how: `In minutes: \\(${work(seconds)} \\div 60\\)` }
        ],
        answer: v,
        wrong: [
          { value: seconds, feedback: `That is the time in seconds. Divide by 60 for minutes.` },
          { value: (km.m * 10 ** km.e) / 3e8 / 60, feedback: `The distance is in km and the speed in metres per second: change the km to metres first.` }
        ]
      };
    },
    (p, q) => {
      const atom: SF = { m: tidy(1 + p / 10 + q / 100), e: -26 }; // kg
      const grams = 5 * (q + 2);
      const kg = grams / 1000;
      const v = kg / (atom.m * 10 ** atom.e);
      return {
        text: `One atom of an element has a mass of \\(${latex(atom)}\\) kg.`,
        ask: `Work out the number of atoms in ${grams} grams of the element.`,
        unit: "",
        steps: [
          { label: "Mass in kg", value: kg, ms: "M1 for the mass in kg", how: `${grams} g \\(= ${grams} \\div 1000 = ${kg}\\) kg.` },
          { label: "Number of atoms, in any form", value: v, ms: "M1 for the mass in kg ÷ the mass of one atom", how: `Number of atoms \\(= ${kg} \\div (${latex(atom)})\\)` }
        ],
        answer: v,
        wrong: [{ value: grams / (atom.m * 10 ** atom.e), feedback: `The atom's mass is in kg: change ${grams} g to kg first.` }]
      };
    },
    (p, q, r) => {
      const store: SF = { m: tidy(2 + p / 10 + q / 100), e: 15 }; // bytes
      const mb = 3 + r * 0.5;
      const bytes = mb * 1e6;
      const v = (store.m * 10 ** store.e) / bytes;
      return {
        text: `A computer can store \\(${latex(store)}\\) bytes of data.\nOne photo uses ${mb} megabytes. 1 megabyte = \\(10^{6}\\) bytes.`,
        ask: `Work out how many photos the computer can store.`,
        unit: "",
        steps: [
          { label: "Bytes for one photo", value: bytes, ms: "M1 for the bytes for one photo", how: `One photo uses \\(${mb} \\times 10^{6}\\) bytes${mb >= 10 ? ` \\(= ${sfx(bytes, 4)}\\)` : ""}.` },
          { label: "Number of photos, in any form", value: v, ms: "M1 for the storage ÷ the bytes for one photo", how: `Number of photos \\(= ${latex(store)} \\div (${mb} \\times 10^{6})\\)` }
        ],
        answer: v,
        wrong: [{ value: (store.m * 10 ** store.e) / mb, feedback: `Change the photo's size to bytes first: ${mb} megabytes \\(= ${mb} \\times 10^{6}\\) bytes.` }]
      };
    }
  ]
};

const ACC = { kind: "sf" as const, sf: 3 };
const spec = (v: number) => anyFormSpec({ m: v, e: 0 }, ACC);

export default defineTemplate<Params>({
  id: "mb2-standard-form-context",
  subject: "maths-b",
  paper: 2,
  topic: "standard-form",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF5 (from the specification): an everyday or science problem with numbers in standard form",
  pick: (rng) => ({ kind: rng.int(0, 2), p: rng.int(0, 9), q: rng.int(1, 9), r: rng.int(0, 9) }),
  build: ({ kind, p, q, r }, difficulty) => {
    const c = CASES[difficulty][kind](p, q, r);
    // Standard form is asked for only when the answer is very large or very small; otherwise the last
    // "in any form" step is the answer box itself (M1 A1 on it).
    const needSF = c.answer >= 1e5 || c.answer < 1e-3;
    const steps = needSF ? c.steps : c.steps.slice(0, -1);
    const stepBoxes = steps.map((st, i) => ({ id: `s${i + 1}`, label: st.label, answer: spec(st.value) }));
    const marks = c.steps.length + 1;
    const same = (v: number) => Number(v.toPrecision(3)) === Number(c.answer.toPrecision(3));
    const last = c.steps[c.steps.length - 1];
    return {
      stem: c.text,
      parts: [
        {
          id: "a",
          label: "",
          stem: `${c.ask}\nGive your answer ${needSF ? "in standard form " : ""}correct to 3 significant figures.`,
          boxes: [
            ...stepBoxes,
            {
              id: "ans",
              label: `${needSF ? "Answer in standard form" : "Answer"}${c.unit ? ` (${c.unit})` : ""}`,
              answer: needSF ? sfSpec({ m: c.answer, e: 0 }, ACC) : spec(c.answer),
              commonErrors: c.wrong.filter((w) => !same(w.value)).map((w) => ({ match: spec(w.value), feedback: w.feedback }))
            }
          ],
          rule: { kind: "final", final: "ans", marks, method: stepBoxes.map((b) => ({ box: b.id, marks: 1 })) },
          markScheme: needSF
            ? [...c.steps.map((st) => st.ms), `A1 for \\(${ans3(c.answer)}\\) (awrt, in standard form)`]
            : [...steps.map((st) => st.ms), `${last.ms.replace(/^M1/, "M1 A1")}, giving ${Number(c.answer.toPrecision(3))} (awrt)`],
          explanation: [...c.steps.map((st) => st.how), needSF ? `\\(= ${work(c.answer)}\\), so \\(${ans3(c.answer)}\\)${c.unit ? ` ${c.unit}` : ""} to 3 s.f.` : `\\(= ${approx(c.answer)}\\), so ${Number(c.answer.toPrecision(3))}${c.unit ? ` ${c.unit}` : ""} to 3 s.f.`].join("\n")
        }
      ]
    };
  }
});
