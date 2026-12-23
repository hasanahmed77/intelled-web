// Practical skills (Units 3 and 6): measuring, recording, safety, uncertainties, planning, graphs.
// Each pattern is made from a list of experiments, so Unit 3 (Units 1-2 physics) and Unit 6
// (Units 4-5 physics) share the question shapes with their own contexts.
// Pattern catalogues: content/ial-physics/analysis/patterns/{measurements-and-instruments,uncertainties,planning,graphs-and-results}-i(i).md.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec, SelectSpec } from "@/features/marking/types";
import { calc, cap, errors, explain, fmt, lettered, lowerFirst, pickOne, plain, pr, qty, sig, slug, tied, type Pattern, type Point } from "./common";

export type U = { u1: number; u2: number; u3: number; u4: number };
const uu = (rng: { next(): number }): U => ({ u1: rng.next(), u2: rng.next(), u3: rng.next(), u4: rng.next() });
/** A value from lo to hi in steps of `step`, chosen by u in [0, 1). */
export const on = (u: number, lo: number, hi: number, step: number) => Number((lo + Math.min(Math.floor(u * (Math.round((hi - lo) / step) + 1)), Math.round((hi - lo) / step)) * step).toFixed(6));
/** A number spec accepting the value to `dp` decimal places (half a unit either way). */
const dp = (v: number, places: number): NumberSpec => ({ ...plain(Number(v.toFixed(places))), accuracy: { kind: "range", min: v - 0.6 * 10 ** -places, max: v + 0.6 * 10 ** -places } });
const dpq = (v: number, places: number, units: string[]): NumberSpec => ({ ...qty(Number(v.toFixed(places)), units), accuracy: { kind: "range", min: v - 0.6 * 10 ** -places, max: v + 0.6 * 10 ** -places } });
const raw = (v: number, places: number) => v.toFixed(places);
const f = (v: number, places: number) => raw(v, places).replace(/^-/, "−");
/** A percentage: a plain number (the label says %). */
const pctSpec = (v: number, sfig = 2) => plain(v, sfig);
/** Wrong percentages, leaving out any within 6% of the right one. */
const perr = (right: number, list: Array<[number, string]>) => list.filter(([v]) => Number.isFinite(v) && v > 0 && Math.abs(v - right) > 0.06 * right).map(([v, feedback]) => ({ match: plain(v, 3), feedback }));

// ---------------------------------------------------------------------------
// MS1 · Measuring techniques
// ---------------------------------------------------------------------------

export type Technique = {
  stem: string;
  right: string;
  wrongs: Array<[string, string]>;
  why: string;
  whyWrongs: Array<[string, string]>;
  /** A short calculation with the measurement, from four random numbers. */
  num: (u: U) => QuestionPart;
};

export function ms1(TECH: Technique[]): Pattern<U & { k: number; j: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, TECH.length - 1), j: rng.int(1, TECH.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const T = TECH[p.k];
      const tech = pickOne("a", "(a)", "Which technique gives the most accurate measurement?", T.right, T.wrongs, `${T.right}: ${lowerFirst(T.why)}.`);
      const why = pickOne("b", "(b)", `The student decides to ${lowerFirst(T.right)}. Why does this improve the measurement?`, T.why, T.whyWrongs, `${T.why}.`);
      if (difficulty === "easy") return { stem: T.stem, parts: lettered([tech, T.num(p)]) };
      if (difficulty === "medium") return { stem: T.stem, parts: lettered([tech, why, T.num(p)]) };
      const T2 = TECH[(p.k + p.j) % TECH.length];
      return {
        stem: `${T.stem}\nIn a second experiment: ${lowerFirst(T2.stem)}`,
        parts: lettered([
          { ...tech, stem: "For the first experiment, which technique gives the most accurate measurement?" },
          T.num(p),
          { ...pickOne("c", "(c)", "For the second experiment, which technique gives the most accurate measurement?", T2.right, T2.wrongs, `${T2.right}: ${lowerFirst(T2.why)}.`) },
          pickOne("d", "(d)", `In the second experiment, the student decides to ${lowerFirst(T2.right)}. Why does this improve the measurement?`, T2.why, T2.whyWrongs, `${T2.why}.`)
        ])
      };
    }
  };
}

// ---------------------------------------------------------------------------
// MS2 · Instruments, resolution and readings
// ---------------------------------------------------------------------------

export type Instrument = { name: string; res: string; use: string };

/** The kind of instrument (its last word): two thermometers are never offered together, as either could be right. */
const kind = (x: { name: string }) => x.name.split(" ").pop();

export function ms2(INST: Instrument[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, INST.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const I = INST[p.k];
      const resolution = pickOne("a", "(a)", `What is the resolution of ${I.name}?`, I.res, INST.filter((x) => x.res !== I.res).slice(0, 3).map((x) => [x.res, `That is the resolution of ${x.name}.`] as [string, string]), `${cap(I.name)} ${I.name.endsWith("calipers") ? "read" : "reads"} to ${I.res}.`);
      if (difficulty === "easy") {
        const a = on(p.u1, 1, 30, 0.1);
        const b = sig(a + on(p.u2, 20, 85, 0.1), 4);
        return {
          stem: "Students choose instruments for measurements.",
          parts: lettered([resolution, calc("b", "(b)", `A metre rule is laid along a rod. One end of the rod is at the ${f(a, 1)} cm mark and the other at the ${f(b, 1)} cm mark. What is the length of the rod?`, { label: "Length:", answer: dpq(b - a, 1, ["cm"]), errors: [{ match: qty(b, ["cm"]), feedback: "Subtract the reading at the first end." }] }, 1, [`B1 ${f(b - a, 1)} cm`], `${f(b, 1)} − ${f(a, 1)} = ${f(b - a, 1)} cm.`)])
        };
      }
      // a micrometer reading: sleeve (whole and half millimetres) plus thimble (0.01 mm a division)
      const whole = on(p.u1, 0, 9, 1);
      const half = p.u2 < 0.5 ? 0 : 0.5;
      const th = on(p.u3, 1, 49, 1);
      const reading = whole + half + th * 0.01;
      const read = calc("b", "(b)", `On a micrometer screw gauge, the sleeve scale shows ${f(whole + half, 1)} mm (the last mark visible) and the thimble scale shows ${th} divisions. Each thimble division is 0.01 mm. What is the reading?`, { label: "Reading:", answer: dpq(reading, 2, ["mm"]), errors: [{ match: qty(whole + half + th * 0.1, ["mm"]), feedback: "Each thimble division is 0.01 mm, not 0.1 mm." }, ...(half ? [{ match: dpq(whole + th * 0.01, 2, ["mm"]), feedback: "Include the half-millimetre mark on the sleeve." }] : [])] }, 1, [`B1 ${f(reading, 2)} mm`], `${f(whole + half, 1)} + ${th} × 0.01 = ${f(reading, 2)} mm.`);
      if (difficulty === "medium") return { stem: "Students take readings from instruments.", parts: lettered([resolution, read]) };
      const zero = on(p.u4, 1, 4, 1) * 0.01 * (p.u2 < 0.5 ? 1 : -1);
      const corrected = reading - zero;
      return {
        stem: `A micrometer screw gauge reads ${zero > 0 ? "+" : "−"}${f(Math.abs(zero), 2)} mm when its jaws are closed with nothing between them.`,
        parts: lettered([
          pickOne("a", "(a)", `Which instrument is best for measuring ${I.use}?`, cap(I.name), INST.filter((x) => x !== I && kind(x) !== kind(I)).slice(0, 3).map((x) => [cap(x.name), `${cap(x.name)} (resolution ${x.res}) is not suited to ${I.use}.`] as [string, string]), `${cap(I.name)}, resolution ${I.res}, suits ${I.use}.`),
          { ...read, id: "b", label: "(b)", stem: `${read.stem.replace(" What is the reading?", "")} What is the reading on the scale (before any correction)?` },
          calc("c", "(c)", "Correct the reading for the zero error.", { label: "Corrected value:", answer: dpq(corrected, 2, ["mm"]), errors: [{ match: dpq(reading + zero, 2, ["mm"]), feedback: zero > 0 ? "The gauge reads too high, so subtract the zero error." : "The gauge reads too low (a negative zero error), so add it on." }] }, 1, [`B1 ${f(corrected, 2)} mm`], `Corrected = reading − zero error = ${f(reading, 2)} − ${zero < 0 ? `(${f(zero, 2)})` : f(zero, 2)} = ${f(corrected, 2)} mm.`)
        ])
      };
    }
  };
}

// ---------------------------------------------------------------------------
// MS3 · Recording data
// ---------------------------------------------------------------------------

export type TableCtx = { ind: string; indSym: string; indUnit: string; dep: string; depSym: string; depUnit: string; x: [number, number, number]; y: (x: number) => number; ydp: number };

const FLAWS = {
  unit: "A column heading has no unit",
  dp: "The readings in one column are not all recorded to the same number of decimal places",
  mean: "The means are given to more decimal places than the readings",
  few: "There are too few values of the independent variable",
  repeat: "There are no repeat readings"
} as const;
type Flaw = keyof typeof FLAWS;
const NOT_FLAWS = ["The independent variable is in the first column", "The values of the independent variable go up in equal steps"];

export function ms3(TABLES: TableCtx[]): Pattern<U & { k: number; f1: number; f2: number; f3: number }> {
  return {
    pick(rng) {
      const order = rng.shuffle(["unit", "dp", "mean", "few", "repeat"]);
      return { k: rng.int(0, TABLES.length - 1), f1: ["unit", "dp", "mean", "few", "repeat"].indexOf(order[0]), f2: ["unit", "dp", "mean", "few", "repeat"].indexOf(order[1]), f3: ["unit", "dp", "mean", "few", "repeat"].indexOf(order[2]), ...uu(rng) };
    },
    // "no repeats" and "means too precise" can't both be shown in one table
    accept: (p) => ![p.f1, p.f2, p.f3].includes(2) || ![p.f1, p.f2, p.f3].includes(4),
    build(p, difficulty): QuestionContent {
      const T = TABLES[p.k];
      const keys: Flaw[] = ["unit", "dp", "mean", "few", "repeat"];
      const n = difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3;
      let flaws = [p.f1, p.f2, p.f3].slice(0, n).map((i) => keys[i]);
      if (flaws.includes("mean") && flaws.includes("repeat")) flaws = flaws.filter((x) => x !== "mean");
      const has = (x: Flaw) => flaws.includes(x);
      const rows = has("few") ? 4 : 6;
      const [x0, dx] = [on(p.u1, T.x[0], T.x[1], T.x[2]), T.x[2] * (1 + Math.floor(p.u2 * 2))];
      const xs = Array.from({ length: rows }, (_, i) => sig(x0 + i * dx, 6));
      const noise = (i: number, s: number) => 1 + 0.02 * Math.sin(37 * i + 11 * s + p.u3 * 50);
      const head = [`${T.indSym}${has("unit") ? "" : ` / ${T.indUnit}`}`, ...(has("repeat") ? [`${T.depSym} / ${T.depUnit}`] : [`${T.depSym}₁ / ${T.depUnit}`, `${T.depSym}₂ / ${T.depUnit}`, `mean ${T.depSym} / ${T.depUnit}`])];
      const badRow = Math.floor(p.u4 * rows);
      const lines = xs.map((x, i) => {
        const y1 = T.y(x) * noise(i, 1);
        const y2 = T.y(x) * noise(i, 2);
        const d = has("dp") && i === badRow ? Math.max(0, T.ydp - 1) : T.ydp;
        if (has("repeat")) return [fmt(x), f(y1, d)].join(" | ");
        const m = (Number(raw(y1, d)) + Number(raw(y2, T.ydp))) / 2;
        return [fmt(x), f(y1, d), f(y2, T.ydp), f(m, has("mean") ? T.ydp + 2 : T.ydp)].join(" | ");
      });
      const table = [head.join(" | "), ...lines].join("\n");
      const options = [...keys.map((k) => ({ id: k, text: FLAWS[k] })), ...NOT_FLAWS.map((t) => ({ id: slug(t), text: t }))];
      const sel: SelectSpec = { type: "select", options, answers: flaws };
      const marks = flaws.length;
      return {
        stem: `A student investigates how the ${T.dep} depends on the ${T.ind}. The results table is:\n${table}`,
        parts: [{
          id: "a",
          label: "(a)",
          stem: `Select ${marks === 1 ? "the criticism that applies" : `the ${marks} criticisms that apply`} to how the results are recorded.`,
          boxes: [{ id: "s", label: "Criticisms:", answer: sel }],
          rule: marks > 1 ? { kind: "regions", box: "s", marks, partial: Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: marks - 1 - i, marks: marks - 1 - i })) } : { kind: "all", marks: 1 },
          markScheme: [`1 mark each (score = right ticks − wrong ticks): ${flaws.map((x) => lowerFirst(FLAWS[x])).join("; ")}`],
          explanation: `${flaws.map((x) => FLAWS[x]).join(". ")}. ${has("few") ? "At least six values are needed for a reliable graph. " : ""}${has("dp") ? "Readings from the same instrument should all show the same precision. " : ""}${has("mean") ? "A mean can't be more precise than the readings it comes from. " : ""}${has("unit") ? "Every heading needs quantity / unit. " : ""}${has("repeat") ? "Repeats show up anomalies and let a mean be taken. " : ""}`.trim()
        }]
      };
    }
  };
}

// ---------------------------------------------------------------------------
// MS4 · Safety and repeat readings
// ---------------------------------------------------------------------------

export type Hazard = { setup: string; hazard: string; prec: string; wrongHaz: Array<[string, string]>; wrongPrec: Array<[string, string]>; reading: string; unit: string; range: [number, number]; dp: number };

export function ms4(HAZ: Hazard[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, HAZ.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const H = HAZ[p.k];
      const base = on(p.u1, H.range[0], H.range[1], 10 ** -H.dp);
      // offsets −1, 0, +1, +1 steps in a seeded order: whichever reading is replaced by the anomaly, the other three differ
      const step = 10 ** -H.dp;
      const size = Math.max(1, Math.round((base * 0.012) / step));
      const turn = Math.floor(p.u2 * 4);
      const offsets = [-1, 0, 1, 1].map((_, i, a) => a[(i + turn) % 4]);
      const vals = offsets.map((o) => Number(raw(base + o * size * step, H.dp)));
      const bad = Math.floor(p.u3 * 4);
      const odd = Number(raw(base * (p.u4 < 0.5 ? 1.25 : 0.78), H.dp));
      const shown = vals.map((v, i) => (i === bad ? odd : v));
      const good = shown.filter((_, i) => i !== bad);
      const mean = good.reduce((a, b) => a + b, 0) / 3;
      const allMean = shown.reduce((a, b) => a + b, 0) / 4;
      const stem = `A student is ${H.setup}. She records the ${H.reading} four times: ${shown.map((v) => f(v, H.dp)).join(", ")} ${H.unit}.`;
      const hazard = pickOne("a", "(a)", "What is the main hazard in this experiment?", H.hazard, H.wrongHaz, `${H.hazard}. Precaution: ${lowerFirst(H.prec)}.`);
      const prec = pickOne("b", "(b)", `${H.hazard}. Which precaution deals with this?`, H.prec, H.wrongPrec, `${H.prec}.`);
      const meanPart = calc("c", "(c)", `Calculate the mean ${H.reading}, leaving out the anomalous reading.`, { label: "Mean:", answer: dpq(mean, H.dp, [H.unit]), errors: Math.abs(Number(raw(allMean, H.dp)) - mean) > 0.75 * 10 ** -H.dp ? [{ match: dpq(allMean, H.dp, [H.unit]), feedback: `Leave out the anomalous reading, ${f(odd, H.dp)} ${H.unit}.` }] : [] }, 2, ["M1 anomalous reading left out", `A1 ${f(mean, H.dp)} ${H.unit}`], `${f(odd, H.dp)} ${H.unit} is anomalous. Mean of the others = ${f(mean, H.dp)} ${H.unit}.`);
      if (difficulty === "easy") return { stem, parts: lettered([hazard, meanPart]) };
      if (difficulty === "medium") return { stem, parts: lettered([prec, meanPart]) };
      const halfRange = (Math.max(...good) - Math.min(...good)) / 2;
      return {
        stem,
        parts: lettered([
          hazard,
          prec,
          meanPart,
          calc("d", "(d)", "Calculate the uncertainty in the mean as half the range of the readings used.", { label: "Uncertainty:", answer: dpq(halfRange, H.dp + 1, [H.unit]), errors: halfRange > 0 ? [{ match: dpq(2 * halfRange, H.dp + 1, [H.unit]), feedback: "Half the range: divide the range by 2." }] : [] }, 1, [`B1 ${f(halfRange, H.dp + 1)} ${H.unit}`], `Range of the three readings used = ${f(2 * halfRange, H.dp)} ${H.unit}; half the range = ${f(halfRange, H.dp + 1)} ${H.unit}.`)
        ])
      };
    }
  };
}

// ---------------------------------------------------------------------------
// UN1 · Mean and percentage uncertainty
// ---------------------------------------------------------------------------

export type Reading = { what: string; unit: string; range: [number, number]; dp: number; instrument: string; res: number };

export function un1(READ: Reading[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, READ.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const R = READ[p.k];
      const base = on(p.u1, R.range[0], R.range[1], 10 ** -R.dp);
      const vals = [0, 1, 2, 3, 4].map((i) => Number(raw(base * (1 + 0.02 * Math.sin(3 * i + p.u2 * 30)), R.dp)));
      const mean = vals.reduce((a, b) => a + b, 0) / 5;
      const half = (Math.max(...vals) - Math.min(...vals)) / 2;
      const show = vals.map((v) => f(v, R.dp)).join(", ");
      const meanPart = calc("a", "(a)", `Calculate the mean ${R.what.replace(/ (of|across|between) a /, " $1 the ")}.`, { label: "Mean:", answer: dpq(mean, R.dp, [R.unit]) }, 1, [`B1 ${f(mean, R.dp)} ${R.unit} (to the precision of the readings)`], `Mean = (${vals.map((v) => f(v, R.dp)).join(" + ")}) ÷ 5 = ${f(mean, R.dp)} ${R.unit}, given ${R.dp === 0 ? `to the nearest 1 ${R.unit}` : `to ${R.dp} decimal place${R.dp === 1 ? "" : "s"}`}, like the readings.`);
      if (difficulty === "easy") {
        return { stem: `A student measures the ${R.what} five times: ${show} ${R.unit}.`, parts: lettered([meanPart, pickOne("b", "(b)", "Why are repeat readings taken?", "To reduce the effect of random errors and spot anomalous readings", [["To remove a zero error", "A zero error is systematic: every reading is out by the same amount, so repeating doesn't help."], ["To make the readings more precise than the instrument", "The resolution of each reading is set by the instrument."]], "Repeats reduce the effect of random error on the mean and show up anomalies.")]) };
      }
      if (difficulty === "medium") {
        const single = on(p.u3, R.range[0], R.range[1], R.res);
        const pct = ((R.res / 2) / single) * 100;
        return {
          stem: `A student measures the ${R.what} once with ${R.instrument}, of resolution ${fmt(R.res)} ${R.unit}. The reading is ${f(single, Math.max(0, -Math.floor(Math.log10(R.res) + 1e-9)))} ${R.unit}. The uncertainty is taken as half the resolution.`,
          parts: [calc("a", "(a)", "Calculate the percentage uncertainty in the reading.", { label: "Percentage uncertainty (%):", answer: pctSpec(pct), errors: perr(pct, [[(R.res / single) * 100, "The uncertainty is half the resolution."]]) }, 2, ["M1 uncertainty = ½ × resolution", `A1 ${pr(pct, 2)}%`], `Uncertainty = ${fmt(R.res / 2)} ${R.unit}. % = ${fmt(R.res / 2)} ÷ ${fmt(single)} × 100 = ${pr(pct, 3)}%.`)]
        };
      }
      const pct = (half / Number(raw(mean, R.dp))) * 100;
      return {
        stem: `A student measures the ${R.what} five times: ${show} ${R.unit}.`,
        parts: lettered([
          meanPart,
          calc("b", "(b)", "Calculate the percentage uncertainty in the mean, using half the range as the uncertainty.", { label: "Percentage uncertainty (%):", answer: pctSpec(pct), errors: perr(pct, [[(2 * half / mean) * 100, "Use half the range, not the full range."]]) }, 2, ["M1 half range ÷ mean", `A1 ${pr(pct, 2)}%`], `Half range = (${f(Math.max(...vals), R.dp)} − ${f(Math.min(...vals), R.dp)}) ÷ 2 = ${f(half, R.dp + 1)} ${R.unit}. % = ${f(half, R.dp + 1)} ÷ ${f(mean, R.dp)} × 100 = ${pr(pct, 3)}%.`)
        ])
      };
    }
  };
}

// ---------------------------------------------------------------------------
// UN2 · Reducing the percentage uncertainty
// ---------------------------------------------------------------------------

const PCT_NOUNS = ["percentage uncertainty", "percentage error", "fractional uncertainty", "relative uncertainty"];
const VALUE_UP = `${tied(["measured value", "measured quantity", "value", "reading", "measurement", "length", "distance", "thickness", "total time", "total length", "total thickness"], "up")}|larger value|bigger value|larger reading|larger measurement|longer time|longer length|greater length|longer distance|more oscillations|more swings|more sheets|longer wire|larger quantity|bigger quantity|larger total|value measured is larger`;
const RELATIVE = "smaller fraction of|smaller proportion of|smaller percentage of|smaller part of|less significant compared";

export const REDUCE: Point[] = [
  { id: "same", text: "The absolute uncertainty stays the same", accept: [["uncertainty|reaction time|error", "same|unchanged|doesn't change|does not change|constant|stays|still"]], reject: [[`${tied(["absolute uncertainty", "reaction time"], "up")}|${tied(["absolute uncertainty", "reaction time"], "down")}|uncertainty goes away|no uncertainty|removes the uncertainty|eliminat*|gets rid of the uncertainty`]] },
  { id: "smaller", text: "But the measured quantity is larger, so the percentage uncertainty is smaller", accept: [[VALUE_UP, `${tied(PCT_NOUNS, "down")}|smaller fraction|smaller proportion|smaller percentage|less significant|smaller part`], [RELATIVE]], reject: [[`${tied(PCT_NOUNS, "up")}|larger fraction|bigger fraction|more significant|uncertainty goes away|no uncertainty|removes the uncertainty|eliminat*`]] }
];

export type Reduce = { stem: string; change: string; wrongs: Array<[string, string]>; quantity: string; unit: string; abs: number; small: [number, number]; factor: number; dp: number };

export function un2(RED: Reduce[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, RED.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const R = RED[p.k];
      const which = pickOne("a", "(a)", "Which change would reduce the percentage uncertainty in this measurement?", R.change, R.wrongs, `${R.change}: the absolute uncertainty stays the same while the measured value gets larger.`);
      const v1 = on(p.u1, R.small[0], R.small[1], 10 ** -R.dp);
      const v2 = v1 * R.factor;
      const p1 = (R.abs / v1) * 100;
      const p2 = (R.abs / v2) * 100;
      const num = calc("b", "(b)", `The ${R.quantity} is ${f(v1, R.dp)} ${R.unit} with an uncertainty of ${fmt(R.abs)} ${R.unit}. After the change it is ${f(v2, R.dp)} ${R.unit}, with the same uncertainty. Calculate the new percentage uncertainty.`, { label: "Percentage uncertainty (%):", answer: pctSpec(p2), errors: perr(p2, [[p1, "Use the new, larger value."], [(R.abs / R.factor / v2) * 100, "The absolute uncertainty stays the same."]]) }, 2, ["M1 uncertainty ÷ new value × 100", `A1 ${pr(p2, 2)}%`], `Before: ${pr(p1, 3)}%. After: ${fmt(R.abs)} ÷ ${f(v2, R.dp)} × 100 = ${pr(p2, 3)}%.`);
      if (difficulty === "easy") return { stem: R.stem, parts: lettered([which, num]) };
      const why = explain("b", "(b)", `Explain how this change reduces the percentage uncertainty.`, REDUCE, 2, "The absolute uncertainty stays the same, but the measured value is larger, so the uncertainty is a smaller percentage of it.");
      if (difficulty === "medium") return { stem: R.stem, parts: lettered([which, why]) };
      return { stem: R.stem, parts: lettered([which, why, num]) };
    }
  };
}

// ---------------------------------------------------------------------------
// UN3 · Comparing with an accepted value
// ---------------------------------------------------------------------------

export type Accepted = { what: string; unit: string; candidates: Array<[string, number]>; sf: number };

function un3Values(ACC: Accepted[], p: U & { k: number; c: number }) {
  const A = ACC[p.k];
  const real = A.candidates[p.c][1];
  const off = (p.u1 < 0.5 ? -1 : 1) * on(p.u2, 1, 9, 0.5) / 100;
  const got = Number(sig(real * (1 + off), A.sf).toPrecision(A.sf));
  return { got, diff: (Math.abs(got - real) / real) * 100, unc: on(p.u3, 2, 12, 1) };
}

export function un3(ACC: Accepted[]): Pattern<U & { k: number; c: number }> {
  return {
    pick(rng) {
      const k = rng.int(0, ACC.length - 1);
      return { k, c: rng.int(0, ACC[k].candidates.length - 1), ...uu(rng) };
    },
    accept(p) {
      // The printed difference must be clearly on one side of the uncertainty, and not 0%.
      const { diff, unc } = un3Values(ACC, p);
      const shown = sig(diff, 2);
      return shown >= 0.5 && Math.abs(shown - unc) >= 0.5;
    },
    build(p, difficulty): QuestionContent {
      const A = ACC[p.k];
      const [name, real] = A.candidates[p.c];
      const { got, diff, unc } = un3Values(ACC, p);
      const consistent = diff <= unc;
      const pd = calc("a", "(a)", `Calculate the percentage difference between the student's value and the accepted value for ${name}, ${fmt(real)} ${A.unit}.`, { label: "Percentage difference (%):", answer: pctSpec(diff), errors: perr(diff, [[(Math.abs(got - real) / got) * 100, "Divide by the accepted value."]]) }, 2, ["M1 difference ÷ accepted value × 100", `A1 ${pr(diff, 2)}%`], `|${fmt(got)} − ${fmt(real)}| ÷ ${fmt(real)} × 100 = ${pr(diff, 3)}%.`);
      const stem = `A student's experiment gives a value of ${fmt(got)} ${A.unit} for the ${A.what}.`;
      if (difficulty === "easy") return { stem, parts: [pd] };
      const verdict = pickOne("b", "(b)", `The percentage uncertainty in the student's value is ${unc}%. Is the value consistent with the accepted value for ${name}?`, consistent ? "Yes, because the percentage difference is less than the percentage uncertainty" : "No, because the percentage difference is more than the percentage uncertainty", [[consistent ? "No, because the percentage difference is more than the percentage uncertainty" : "Yes, because the percentage difference is less than the percentage uncertainty", `Compare ${pr(diff, 2)}% with ${unc}%.`], ["Yes, because any value within 10% is consistent", "Consistency depends on this experiment's own uncertainty."]], `${pr(diff, 2)}% is ${consistent ? "within" : "outside"} the ${unc}% uncertainty.`);
      if (difficulty === "medium") return { stem, parts: lettered([pd, verdict]) };
      // which candidates lie within the value ± its uncertainty
      const lo = got * (1 - unc / 100);
      const hi = got * (1 + unc / 100);
      const inside = A.candidates.filter(([, v]) => v >= lo && v <= hi);
      const best = [...A.candidates].sort((a, b) => Math.abs(a[1] - got) - Math.abs(b[1] - got))[0];
      return {
        stem: `${stem} Its percentage uncertainty is ${unc}%. Accepted values: ${A.candidates.map(([n, v]) => `${n} ${fmt(v)} ${A.unit}`).join("; ")}.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the upper limit of the student's value (value + uncertainty).", { label: "Upper limit:", answer: qty(hi, [A.unit], { sf: A.sf }), errors: errors(hi, [A.unit], [[got + unc, `Use ${unc}% of the value, not ${unc} ${A.unit}.`]]) }, 2, ["M1 absolute uncertainty = % × value", `A1 ${pr(hi, A.sf)} ${A.unit}`], `Uncertainty = ${unc}% × ${fmt(got)} = ${pr(got * unc / 100, 3)} ${A.unit}; upper limit = ${pr(hi, A.sf + 1)} ${A.unit}.`),
          pickOne("b", "(b)", "Which material's accepted value is closest to the student's value?", cap(best[0]), A.candidates.filter((c) => c !== best).slice(0, 3).map(([n, v]) => [cap(n), `${fmt(v)} ${A.unit} is further from ${fmt(got)} ${A.unit}.`] as [string, string]), `${cap(best[0])} (${fmt(best[1])} ${A.unit}) is closest. ${inside.length > 1 ? `Within the uncertainty it could also be ${inside.filter((c) => c !== best).map((c) => c[0]).join(" or ")}.` : ""}`.trim())
        ])
      };
    }
  };
}

// ---------------------------------------------------------------------------
// PL1 · Method and measurements
// ---------------------------------------------------------------------------

export type Plan = { aim: string; a: string; aInst: string; b: string; bInst: string; wrongInst: Array<[string, string]>; method: string; wrongMethod: Array<[string, string]>; num: (u: U) => QuestionPart; extra?: QuestionPart };

export function pl1(PLANS: Plan[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, PLANS.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const P = PLANS[p.k];
      const stem = `A student plans an experiment to ${P.aim}.`;
      const instA = pickOne("a", "(a)", `Which instrument should be used to measure the ${P.a}?`, cap(P.aInst), P.wrongInst, `${cap(P.aInst)} for the ${P.a}; ${P.bInst} for the ${P.b}.`);
      const method = pickOne("b", "(b)", "Which step makes the main measurement more accurate?", P.method, P.wrongMethod, `${P.method}.`);
      if (difficulty === "easy") return { stem, parts: lettered([instA, P.num(p)]) };
      if (difficulty === "medium") return { stem, parts: lettered([method, P.num(p)]) };
      return { stem, parts: lettered([instA, method, P.num(p), ...(P.extra ? [P.extra] : [])]) };
    }
  };
}

// ---------------------------------------------------------------------------
// PL2 · Variables and control
// ---------------------------------------------------------------------------

export type Vars = { aim: string; ind: string; dep: string; controls: [string, string]; other: string; indUnit: string; range: [number, number, number]; circuit?: boolean };

export function pl2(VARS: Vars[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, VARS.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const V = VARS[p.k];
      const stem = `A student investigates ${V.aim}.`;
      const dep = pickOne("a", "(a)", "What is the dependent variable?", cap(V.dep), [[cap(V.ind), "That is the variable the student changes: the independent variable."], [cap(V.controls[0]), "That is kept the same: a control variable."], [cap(V.other), "That doesn't affect the result, so it isn't one of the variables in the investigation."]], `The dependent variable is what is measured: the ${V.dep}.`);
      // range and step: n readings from lo to hi
      const lo = on(p.u1, V.range[0], V.range[0] * 2, V.range[2]);
      const n = 6 + Math.floor(p.u2 * 3);
      const step = V.range[2] * (1 + Math.floor(p.u3 * 3));
      const hi = sig(lo + (n - 1) * step, 6);
      const steps = calc("b", "(b)", `The student takes ${n} readings of the ${V.ind} in equal steps, from ${fmt(lo)} ${V.indUnit} to ${fmt(hi)} ${V.indUnit}. What is the size of each step?`, { label: "Step:", answer: qty(step, [V.indUnit], { sf: 3 }), errors: errors(step, [V.indUnit], [[(hi - lo) / n, `${n} readings have ${n - 1} gaps between them.`]]) }, 1, [`B1 ${fmt(step)} ${V.indUnit}`], `(${fmt(hi)} − ${fmt(lo)}) ÷ ${n - 1} = ${fmt(step)} ${V.indUnit}.`);
      if (difficulty === "easy") return { stem, parts: lettered([dep, steps]) };
      const sel: SelectSpec = { type: "select", options: [V.ind, V.dep, ...V.controls, V.other].map((t) => ({ id: slug(t), text: cap(t) })), answers: V.controls.map(slug) };
      const controls: QuestionPart = { id: "c", label: "(c)", stem: "Select the two control variables.", boxes: [{ id: "s", label: "Control variables:", answer: sel }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: [`1 mark each (score = right ticks − wrong ticks): ${V.controls.join("; ")}`], explanation: `The ${V.controls.join(" and the ")} must be kept the same, so that only the ${V.ind} affects the ${V.dep}.` };
      if (difficulty === "medium") return { stem, parts: lettered([dep, controls, steps]) };
      const last = V.circuit
        ? pickOne("d", "(d)", "How should the meters be connected?", "Ammeter in series with the component, voltmeter in parallel across it", [["Ammeter in parallel across the component, voltmeter in series with it", "An ammeter measures the current through a component, so it goes in series; a voltmeter compares two points, so it goes across."], ["Both meters in series with the component", "A voltmeter in series would stop almost all the current."]], "Ammeter in series (same current flows through it); voltmeter in parallel (same p.d. across it).")
        : pickOne("d", "(d)", "Why must the control variables be kept the same?", `So that any change in the ${V.dep} is caused only by the ${V.ind}`, [["So that the experiment is safe", "Control variables are about a fair test, not safety."], [`So that the ${V.dep} stays the same`, `The ${V.dep} is meant to change: that's what is measured.`]], `Keeping the others constant means only the ${V.ind} affects the ${V.dep}.`);
      return { stem, parts: lettered([dep, controls, steps, last]) };
    }
  };
}

// ---------------------------------------------------------------------------
// GR1 · Calculations from data
// ---------------------------------------------------------------------------

export type Calc = { stem: (u: U) => string; parts: (u: U, difficulty: "easy" | "medium" | "hard") => QuestionPart[] };

export function gr1(CALCS: Calc[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, CALCS.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const C = CALCS[p.k];
      return { stem: C.stem(p), parts: lettered(C.parts(p, difficulty)) };
    }
  };
}

// ---------------------------------------------------------------------------
// GR2 · Linearising, GR3 · Gradients and constants
// ---------------------------------------------------------------------------

export type Law = {
  /** The relationship in words, and the experiment. */
  setup: string;
  y: string;
  x: string;
  wrongPlots: Array<[string, string]>;
  /** What the gradient equals, in words. */
  gradient: string;
  wrongGradients: Array<[string, string]>;
  /** A raw reading and the processed value for the table. */
  raw: (u: number) => { label: string; given: string; value: number; units: string[]; sf: number; wrong: Array<[number, string]> };
  /** Two points on the best-fit line and the constant found from the gradient. */
  line: (u: number, v: number) => { pts: [[number, number], [number, number]]; xu: string; yu: string; grad: number; gradUnits: string[]; constant: { label: string; value: number; units: string[]; how: string; wrong: Array<[number, string]> } };
};

export function gr2(LAWS: Law[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, LAWS.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const L = LAWS[p.k];
      // Option ids drop "²", so "h against t²" and "h against t" would clash: write powers in words.
      const sq = (t: string) => t.replace(/²/g, " squared");
      const plot = pickOne("a", "(a)", "Which graph should be plotted to give a straight line?", sq(`${cap(L.y)} against ${L.x}`), L.wrongPlots.map(([t, fb]) => [sq(t), fb] as [string, string]), `Plot ${L.y} against ${L.x}: a straight line through the origin.`);
      const r = L.raw(p.u1);
      const proc = calc("b", "(b)", `${r.given} Calculate the value to enter in the processed column (${r.label}).`, { label: `Processed value (${r.label}):`, answer: r.units.length ? qty(r.value, r.units, { sf: r.sf }) : plain(r.value, r.sf), errors: r.wrong.filter(([v]) => Math.abs(v - r.value) > 0.06 * Math.abs(r.value)).map(([v, fb]) => ({ match: r.units.length ? qty(v, r.units, { sf: r.sf, pot: false }) : plain(v, r.sf), feedback: fb })) }, 1, [`B1 ${pr(r.value, r.sf)}${r.units.length ? ` ${r.units[0]}` : ""}`], `${cap(r.label)} = ${pr(r.value, r.sf + 1)}${r.units.length ? ` ${r.units[0]}` : ""}.`);
      if (difficulty === "easy") return { stem: L.setup, parts: lettered([plot, proc]) };
      const grad = pickOne("c", "(c)", "What does the gradient of this graph represent?", L.gradient, L.wrongGradients, `The gradient is ${lowerFirst(L.gradient)}.`);
      return { stem: L.setup, parts: lettered(difficulty === "medium" ? [proc, grad] : [plot, proc, grad]) };
    }
  };
}

export function gr3(LAWS: Law[]): Pattern<U & { k: number }> {
  return {
    pick(rng) {
      return { k: rng.int(0, LAWS.length - 1), ...uu(rng) };
    },
    build(p, difficulty): QuestionContent {
      const L = LAWS[p.k];
      const ln = L.line(p.u1, p.u2);
      const [[x1, y1], [x2, y2]] = ln.pts;
      const g = (y2 - y1) / (x2 - x1);
      const gradPart = calc("a", "(a)", `The best-fit line of ${L.y} (${ln.yu}) against ${L.x} (${ln.xu}) passes through (${fmt(x1)}, ${fmt(y1)}) and (${fmt(x2)}, ${fmt(y2)}). Calculate the gradient.`, { label: "Gradient:", answer: ln.gradUnits.length ? qty(g, ln.gradUnits, { sf: 3 }) : plain(g, 3), errors: [{ match: ln.gradUnits.length ? qty(1 / g, ln.gradUnits, { sf: 3, pot: false }) : plain(1 / g, 3), feedback: "Gradient = change in y ÷ change in x." }] }, 2, ["M1 Δy/Δx from points far apart on the line", `A1 ${pr(g, 3)}`], `Gradient = (${fmt(y2)} − ${fmt(y1)}) ÷ (${fmt(x2)} − ${fmt(x1)}) = ${pr(g, 4)}.`);
      const stem = L.setup;
      if (difficulty === "easy") return { stem, parts: lettered([gradPart, pickOne("b", "(b)", "Why should the gradient be found from points far apart on the line?", "A larger triangle makes the percentage uncertainty in reading the values smaller", [["Points close together are more accurate", "Close points give small differences, so the reading uncertainty is a larger fraction of them."], ["The line is only straight at its ends", "The best-fit line is straight all the way; a large triangle just reduces the uncertainty."]], "Using a large triangle reduces the percentage uncertainty in Δx and Δy.")]) };
      const C = ln.constant;
      const constPart = calc("b", "(b)", `${C.how} Use your gradient to calculate the ${C.label}.`, { label: `${cap(C.label)}:`, answer: C.units.length ? qty(C.value, C.units, { sf: 3 }) : plain(C.value, 3), errors: C.wrong.map(([v, fb]) => ({ match: C.units.length ? qty(v, C.units, { sf: 3, pot: false }) : plain(v, 3), feedback: fb })).filter((e) => Math.abs(e.match.value - C.value) > 0.03 * Math.abs(C.value)) }, 2, ["M1 rearranging gradient = …", `A1 ${pr(C.value, 3)}${C.units.length ? ` ${C.units[0]}` : ""}`], `${C.how} ${cap(C.label)} = ${pr(C.value, 4)}${C.units.length ? ` ${C.units[0]}` : ""}.`);
      if (difficulty === "medium") return { stem, parts: lettered([gradPart, constPart]) };
      return { stem, parts: lettered([gradPart, constPart, pickOne("c", "(c)", "What does the gradient of this graph represent?", L.gradient, L.wrongGradients, `The gradient is ${lowerFirst(L.gradient)}.`)]) };
    }
  };
}
