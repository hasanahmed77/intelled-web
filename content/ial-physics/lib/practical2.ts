// Unit 6 (WPH16) practical skills with experiments from Units 4 and 5. Shared question shapes are in practical.ts;
// precision and accuracy (MI3), compounding uncertainties (UC2), logarithmic graphs (GL1, GL2) and oscilloscope
// readings (GL3) are Unit 6 only and live here.
// Pattern catalogues: content/ial-physics/analysis/patterns/{planning,measurements-and-instruments,uncertainties,graphs-and-results}-ii.md.
import type { QuestionContent } from "@/features/content/template";
import { An, calc, cap, errors, fmt, lettered, pickOne, plain, pr, qty, sf, sig, type Pattern } from "./common";
import { ms1, ms2, ms3, ms4, on, pl1, pl2, un1, un3, type Plan, type U } from "./practical";

const raw = (v: number, d: number) => v.toFixed(d);
const f = (v: number, d: number) => raw(v, d).replace(/^-/, "−");
const pctErr = (right: number, list: Array<[number, string]>) => list.filter(([v]) => Number.isFinite(v) && v > 0 && Math.abs(v - right) > 0.06 * right).map(([v, feedback]) => ({ match: plain(v, 3), feedback }));
const uu = (rng: { next(): number }): U => ({ u1: rng.next(), u2: rng.next(), u3: rng.next(), u4: rng.next() });
const JKGK = ["J kg⁻¹ K⁻¹", "J/(kg K)", "J kg^-1 K^-1"];

// ---------------------------------------------------------------------------
// Measurements and instruments
// ---------------------------------------------------------------------------

export const ms1u6 = ms1([
  {
    stem: "A student measures the period of a mass oscillating on a spring.",
    right: "Time 20 oscillations, starting and stopping as the mass passes a fiducial marker at the equilibrium position",
    wrongs: [["Time one oscillation, starting when the mass is at its lowest point", "One oscillation is short, and the mass is slowest at the bottom, so the moment is hard to judge."], ["Time 20 oscillations, starting when the mass is at its highest point", "The mass is momentarily still at the top, so it is hard to judge when to start; use the centre, where it moves fastest."]],
    why: "The mass moves fastest at the equilibrium position, so its passing the marker can be judged precisely, and timing many oscillations spreads the reaction time",
    whyWrongs: [["The mass is slowest at the equilibrium position, so it is easy to see", "The mass is fastest at the equilibrium position."], ["It makes the oscillations simple harmonic", "The technique improves the timing, not the motion."]],
    num: (u) => {
      const n = 20;
      const t = Number(raw(n * on(u.u2, 0.5, 1.4, 0.01) * (1 + 0.004 * (u.u1 - 0.5)), 2));
      return calc("b", "(b)", `The time for ${n} oscillations is ${f(t, 2)} s. Calculate the period.`, { label: "Period:", answer: qty(t / n, ["s"], { sf: 3 }), errors: errors(t / n, ["s"], [[(2 * t) / n, `There are ${n} complete oscillations, not ${n / 2}.`]]) }, 1, [`B1 ${pr(t / n, 3)} s`], `T = ${f(t, 2)} ÷ ${n} = ${pr(t / n, 3)} s.`);
    }
  },
  {
    stem: "A student records how the p.d. across a capacitor falls as it discharges through a resistor.",
    right: "Use a voltage sensor and data logger to record the p.d. many times a second",
    wrongs: [["Read an analogue voltmeter by eye every 10 seconds", "The p.d. falls fastest at the start, so readings by eye miss the early part and are taken at uncertain times."], ["Use a smaller resistor so the discharge is over quickly", "A faster discharge is even harder to record by hand."]],
    why: "Readings are taken at exactly known, very short intervals, so the fast early part of the discharge is recorded",
    whyWrongs: [["It stops the capacitor discharging", "The data logger measures the discharge; it doesn't change it."], ["It makes the p.d. fall in a straight line", "The discharge is still exponential."]],
    num: (u) => {
      const R = on(u.u1, 10, 100, 1);
      const t = on(u.u2, 5, 60, 0.5);
      const C = t / (R * 1000);
      return calc("b", "(b)", `The p.d. falls to 37% of its starting value after ${f(t, 1)} s. The resistance is ${R} kΩ. Calculate the capacitance.`, { label: "Capacitance:", answer: qty(C, ["F"], { sf: 2 }), errors: errors(C, ["F"], [[t / R, "Change kΩ to Ω."], [R * 1000 / t, "Time constant = RC, so C = t ÷ R."]]) }, 2, ["M1 time to 37% = RC", `A1 ${sf(C, 2)} F`], `RC = ${f(t, 1)} s, so C = ${f(t, 1)} ÷ ${R * 1000} = ${sf(C, 3)} F.`);
    }
  },
  {
    stem: "A student measures the count rate from a gamma source with a GM tube.",
    right: "Count for several minutes, measure the background count separately and subtract it",
    wrongs: [["Count for 10 seconds and multiply up", "Decay is random: a short count has a large percentage uncertainty."], ["Count for one minute with the source as close as possible, without a background reading", "The background must be measured and subtracted from every reading."]],
    why: "Decay is random, so a larger count has a smaller percentage uncertainty, and subtracting background leaves only the source's count",
    whyWrongs: [["It makes the source decay at a steady rate", "Counting longer doesn't change the source."], ["It removes the need for a GM tube", "The GM tube still detects the radiation."]],
    num: (u) => {
      const mins = [2, 5, 10][Math.floor(u.u1 * 3)];
      const counts = Math.round(on(u.u2, 400, 3000, 1) * mins / 2);
      const bg = on(u.u3, 15, 40, 1);
      const rate = counts / mins - bg;
      return calc("b", "(b)", `The GM tube records ${counts} counts in ${mins} minutes. The background count rate is ${bg} counts per minute. Calculate the corrected count rate, in counts per minute.`, { label: "Count rate (counts per minute):", answer: plain(rate, 3), errors: pctErr(rate, [[counts / mins, "Subtract the background count rate."], [counts - bg, `Divide by the ${mins} minutes first.`]]) }, 2, ["M1 counts ÷ time", `A1 ${pr(rate, 3)} counts per minute`], `${counts} ÷ ${mins} = ${pr(counts / mins, 4)} per minute; − ${bg} = ${pr(rate, 3)} per minute.`);
    }
  },
  {
    stem: "A student finds the specific heat capacity of an aluminium block with an electric heater.",
    right: "Wrap the block in insulation and put a drop of oil in the thermometer hole",
    wrongs: [["Leave the block uncovered so its temperature can be seen", "An uncovered block loses energy to the air, so c comes out too high."], ["Heat the block with a Bunsen burner for a larger temperature rise", "The energy from a flame can't be measured."]],
    why: "Insulation reduces energy lost to the surroundings, and the oil gives good thermal contact so the thermometer reads the block's temperature",
    whyWrongs: [["The oil adds to the energy supplied", "The oil is only there for thermal contact."], ["Insulation makes the heater more powerful", "It reduces losses; it doesn't change the heater."]],
    num: (u) => {
      const V = on(u.u1, 10, 12, 0.1);
      const I = on(u.u2, 2, 4.5, 0.01);
      const t = on(u.u3, 300, 900, 10);
      const E = V * I * t;
      return calc("b", "(b)", `The heater runs at ${f(V, 1)} V and ${f(I, 2)} A for ${t} s. Calculate the energy supplied.`, { label: "Energy:", answer: qty(E, ["J"], { sf: 3 }), errors: errors(E, ["J"], [[V * I, "Multiply by the time as well: E = VIt."]]) }, 1, [`B1 ${pr(E, 3)} J`], `E = VIt = ${f(V, 1)} × ${f(I, 2)} × ${t} = ${pr(E, 3)} J.`);
    }
  },
  {
    stem: "A student measures the pressure of a fixed mass of air in a flask held in a water bath at different temperatures.",
    right: "Stir the water and wait several minutes at each temperature before reading the pressure",
    wrongs: [["Read the pressure as soon as the water reaches each temperature", "The air in the flask takes time to reach the water's temperature."], ["Use a long rubber tube to the pressure gauge so it stays cool", "Air in a long tube isn't at the bath's temperature, so the reading is wrong."]],
    why: "The air in the flask must reach the same temperature as the water before the pressure is read",
    whyWrongs: [["It lets the pressure gauge warm up", "The aim is for the gas, not the gauge, to reach the water's temperature."], ["Waiting reduces the mass of air", "The flask is sealed: the mass of air is fixed."]],
    num: (u) => {
      const th = on(u.u1, 20, 90, 1);
      const p = on(u.u2, 95, 140, 1);
      const ratio = p / (th + 273);
      return calc("b", "(b)", `At ${th} °C the pressure is ${p} kPa. Calculate pressure ÷ absolute temperature.`, { label: "p/T (kPa K⁻¹):", answer: plain(ratio, 3), errors: [{ match: plain(p / th, 3), feedback: "Use the absolute temperature: add 273." }] }, 2, ["M1 T = θ + 273", `A1 ${pr(ratio, 3)} kPa K⁻¹`], `T = ${th + 273} K; p/T = ${p} ÷ ${th + 273} = ${pr(ratio, 3)} kPa K⁻¹.`);
    }
  }
]);

export const ms2u6 = ms2([
  { name: "a digital thermometer", res: "0.1 °C", use: "the temperature rise of a metal block, about 10 °C" },
  { name: "a liquid-in-glass thermometer", res: "1 °C", use: "the temperature of a water bath from 20 °C to 90 °C" },
  { name: "a digital voltmeter", res: "0.01 V", use: "the p.d. across a discharging capacitor" },
  { name: "a Bourdon pressure gauge", res: "1 kPa", use: "the pressure of air in a flask, about 100 kPa" },
  { name: "a digital stopwatch", res: "0.01 s", use: "the time for 20 oscillations of a mass on a spring" },
  { name: "a top-pan balance", res: "0.1 g", use: "the mass hung on a spring, about 200 g" }
]);

export const ms3u6 = ms3([
  { ind: "time", indSym: "t", indUnit: "s", dep: "p.d. across a discharging capacitor", depSym: "V", depUnit: "V", x: [10, 20, 10], y: (x) => 9 * Math.exp(-x / 60), ydp: 2 },
  { ind: "mass on a spring", indSym: "m", indUnit: "g", dep: "time for 10 oscillations", depSym: "t", depUnit: "s", x: [100, 200, 50], y: (x) => 10 * 2 * Math.PI * Math.sqrt(x / 1000 / 25), ydp: 2 },
  { ind: "distance from a gamma source", indSym: "d", indUnit: "cm", dep: "corrected count rate", depSym: "C", depUnit: "s⁻¹", x: [10, 20, 5], y: (x) => 8000 / x ** 2, ydp: 1 },
  { ind: "temperature of the water bath", indSym: "θ", indUnit: "°C", dep: "pressure of the trapped air", depSym: "p", depUnit: "kPa", x: [10, 30, 10], y: (x) => (101 * (x + 273)) / 293, ydp: 1 },
  { ind: "frequency of rotation of a generator", indSym: "f", indUnit: "Hz", dep: "peak e.m.f.", depSym: "E", depUnit: "V", x: [5, 10, 5], y: (x) => 0.124 * x, ydp: 2 }
]);

/** MI3 · Precision and accuracy: two students' repeat readings of a quantity with a known value. */
const KNOWN = [
  { what: "acceleration of free fall, found with a pendulum", unit: "m s⁻²", value: 9.81, dp: 2 },
  { what: "specific heat capacity of water", unit: "J kg⁻¹ K⁻¹", value: 4180, dp: 0 },
  { what: "speed of sound in air", unit: "m s⁻¹", value: 340, dp: 0 },
  { what: "time constant of a capacitor-resistor circuit (calculated from R and C)", unit: "s", value: 22.0, dp: 1 }
];

export const mi3: Pattern<U & { k: number; s: number }> = {
  pick(rng) {
    return { k: rng.int(0, KNOWN.length - 1), s: rng.int(0, 1), ...uu(rng) };
  },
  build(p, difficulty): QuestionContent {
    const K = KNOWN[p.k];
    const step = 10 ** -K.dp * (K.dp === 0 ? Math.max(1, Math.round(K.value / 400)) : 1);
    // precise but inaccurate (systematic error) and spread but accurate
    const shift = (p.u1 < 0.5 ? 1 : -1) * Math.max(4 * step, K.value * on(p.u2, 0.05, 0.1, 0.01));
    const tight = [0, 1, -1, 0].map((o) => Number(raw(K.value + shift + o * step, K.dp)));
    const spreadSize = Math.max(3 * step, K.value * on(p.u3, 0.04, 0.07, 0.01));
    const wide = [1, -1, 0.5, -0.5].map((o) => Number(raw(K.value + o * spreadSize, K.dp)));
    const [nameT, nameW] = p.s === 0 ? ["A", "B"] : ["B", "A"];
    const sets = p.s === 0 ? [tight, wide] : [wide, tight];
    const show = (vals: number[]) => vals.map((v) => f(v, K.dp)).join(", ");
    const stem = `Two students measure the ${K.what}. The accepted value is ${fmt(K.value)} ${K.unit}.\nStudent A: ${show(sets[0])} ${K.unit}\nStudent B: ${show(sets[1])} ${K.unit}`;
    const precise = pickOne("a", "(a)", "Whose readings are more precise?", `Student ${nameT}'s, because they are closer together`, [[`Student ${nameW}'s, because their mean is closer to the accepted value`, "That is accuracy. Precision is about how close the readings are to each other."], ["Both are equally precise", "One set is spread much more widely than the other."]], `Student ${nameT}'s readings have the smaller spread, so they are more precise.`);
    const accurate = pickOne("b", "(b)", "Whose mean is more accurate?", `Student ${nameW}'s, because it is closer to the accepted value`, [[`Student ${nameT}'s, because the readings are closer together`, "Close-together readings are precise, but can all be off by a systematic error."], ["Neither, because both sets have a spread", "Accuracy is how close the mean is to the true value."]], `Student ${nameW}'s mean is closer to ${fmt(K.value)} ${K.unit}.`);
    const meanT = tight.reduce((a, b) => a + b, 0) / 4;
    const meanPart = calc("c", "(c)", `Calculate the mean of student ${nameT}'s readings.`, { label: "Mean:", answer: { ...qty(Number(raw(meanT, K.dp)), [K.unit]), accuracy: { kind: "range", min: meanT - 0.6 * 10 ** -K.dp, max: meanT + 0.6 * 10 ** -K.dp } } }, 1, [`B1 ${f(meanT, K.dp)} ${K.unit}`], `Mean = (${tight.map((v) => f(v, K.dp)).join(" + ")}) ÷ 4 = ${f(meanT, K.dp)} ${K.unit}.`);
    if (difficulty === "easy") return { stem, parts: lettered([precise, meanPart]) };
    if (difficulty === "medium") return { stem, parts: lettered([precise, accurate, meanPart]) };
    return {
      stem,
      parts: lettered([
        precise,
        accurate,
        meanPart,
        pickOne("d", "(d)", `What is the most likely reason student ${nameT}'s readings are precise but not accurate?`, "A systematic error, such as a zero error or a consistent mistake in method", [["A random error, such as reaction time", "Random errors spread readings out; these readings are close together but all shifted."], ["Too few readings", "More readings wouldn't move a shifted set closer to the true value."]], "Readings that agree with each other but are all shifted point to a systematic error.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// Planning
// ---------------------------------------------------------------------------

export const ms4u6 = ms4([
  { setup: "measuring the count rate from a sealed gamma source", hazard: "Ionising radiation from the source can damage body cells", prec: "Handle the source with long tongs, keep it pointing away from people and return it to its lead box straight after use", wrongHaz: [["The source may become very hot", "Lab sources don't heat up noticeably."], ["The GM tube may give an electric shock", "The GM tube's supply is enclosed; the radiation is the main hazard."]], wrongPrec: [["Wear safety goggles", "Goggles don't stop gamma radiation; distance and short exposure do."], ["Hold the source close so the count is larger", "That increases the dose."]], reading: "time for the counter to record 500 counts", unit: "s", range: [40, 90], dp: 1 },
  { setup: "charging a large capacitor to 50 V and discharging it through a resistor", hazard: "A charged capacitor can give an electric shock", prec: "Discharge the capacitor through a resistor before touching its terminals", wrongHaz: [["The capacitor gets very cold", "Capacitors don't cool when charged."], ["The resistor gives off ionising radiation", "Resistors don't emit radiation."]], wrongPrec: [["Wear safety goggles", "Goggles don't protect against a shock."], ["Touch the terminals to check it is charged", "That is how a shock happens."]], reading: "time for the p.d. to halve", unit: "s", range: [10, 40], dp: 1 },
  { setup: "heating a flask of air in a beaker of water to find how its pressure depends on temperature", hazard: "Hot water can scald", prec: "Stand the beaker on a heatproof mat, clamp it, and let the water cool before moving it", wrongHaz: [["The air in the flask may become poisonous", "Heating air doesn't make it toxic."], ["The thermometer may give an electric shock", "A thermometer isn't connected to a supply."]], wrongPrec: [["Use boiling water from the start", "That makes the scald risk worse."], ["Hold the beaker while heating to steady it", "Clamp it; don't hold it."]], reading: "pressure at 60 °C", unit: "kPa", range: [110, 125], dp: 0 },
  { setup: "timing the oscillations of a 500 g mass on a spring", hazard: "The mass may fly off or the stand may topple", prec: "Clamp the stand to the bench and keep the amplitude small", wrongHaz: [["The spring may get hot", "An oscillating spring doesn't heat up noticeably."], ["The stopwatch may be inaccurate", "That is a source of error, not a hazard."]], wrongPrec: [["Use a larger amplitude so it is easier to see", "A larger amplitude makes the mass more likely to fly off."], ["Wear ear defenders", "Noise isn't the hazard."]], reading: "time for 10 oscillations", unit: "s", range: [6, 12], dp: 2 },
  { setup: "moving a strong magnet in and out of a coil connected to a voltage sensor", hazard: "Strong magnets can snap together and trap fingers", prec: "Keep magnets apart with spacers and slide them apart rather than pulling", wrongHaz: [["The coil gives off ionising radiation", "Coils don't emit radiation."], ["The induced e.m.f. can give a dangerous shock", "The induced e.m.f. is only a fraction of a volt."]], wrongPrec: [["Wear safety goggles", "Goggles don't protect fingers from being trapped."], ["Use a stronger magnet", "That makes the pinch hazard worse."]], reading: "peak induced e.m.f.", unit: "V", range: [0.2, 0.8], dp: 2 }
]);

const PLANS: Plan[] = [
  {
    aim: "find the capacitance of a capacitor by discharging it through a known resistor",
    a: "p.d. across the capacitor as it discharges", aInst: "a voltage sensor connected to a data logger", b: "time", bInst: "the data logger's clock",
    wrongInst: [["An analogue voltmeter read by eye every 10 seconds", "The p.d. falls quickly at first; a data logger records many readings at exactly known times."], ["An ammeter connected across the capacitor", "An ammeter across the capacitor would short-circuit it."]],
    method: "Use a large resistance so the discharge is slow enough to record well",
    wrongMethod: [["Use a very small resistance so the experiment is quick", "A quick discharge is hard to record accurately."], ["Recharge the capacitor to a different p.d. for each repeat", "Repeats should start from the same p.d."]],
    num: (u) => {
      const R = on(u.u1, 20, 100, 1);
      const t = on(u.u2, 10, 80, 0.5);
      const C = t / (R * 1000);
      return calc("c", "(c)", `The p.d. falls to 37% of its starting value in ${f(t, 1)} s. The resistance is ${R} kΩ. Calculate the capacitance in μF.`, { label: "Capacitance:", answer: qty(C * 1e6, ["μF"], { sf: 2 }), errors: errors(C * 1e6, ["μF"], [[(t / R) * 1e6, "Change kΩ to Ω."]]) }, 2, ["M1 RC = time to 37%", `A1 ${pr(C * 1e6, 2)} μF`], `C = ${f(t, 1)} ÷ ${R * 1000} = ${sf(C, 3)} F = ${pr(C * 1e6, 3)} μF.`);
    }
  },
  {
    aim: "find the stiffness of a spring from the oscillations of a mass on it",
    a: "period", aInst: "a stopwatch timing 20 oscillations past a fiducial marker", b: "mass", bInst: "a top-pan balance",
    wrongInst: [["A stopwatch timing one oscillation", "One oscillation is short, so reaction time is a large fraction of it."], ["A metre rule measuring the amplitude", "The period of SHM doesn't depend on the amplitude."]],
    method: "Keep the amplitude small and the oscillations vertical",
    wrongMethod: [["Pull the mass down as far as possible before release", "A large amplitude can overstretch the spring or make the mass bounce off."], ["Change the amplitude for each repeat", "Repeats should be the same experiment."]],
    num: (u) => {
      const m = on(u.u1, 100, 500, 10);
      const T = on(u.u2, 0.4, 1.2, 0.01);
      const k = (4 * Math.PI ** 2 * (m / 1000)) / T ** 2;
      return calc("c", "(c)", `${An(m)} ${m} g mass oscillates with a period of ${f(T, 2)} s. Calculate the stiffness of the spring.`, { label: "Stiffness:", answer: qty(k, ["N m⁻¹", "N/m"], { sf: 2 }), errors: errors(k, ["N m⁻¹", "N/m"], [[(4 * Math.PI ** 2 * m) / T ** 2, "Use the mass in kg."], [(4 * Math.PI ** 2 * (m / 1000)) / T, "Square the period."]]) }, 2, ["M1 T = 2π√(m/k)", `A1 ${pr(k, 2)} N m⁻¹`], `k = 4π²m/T² = 4π² × ${m / 1000} ÷ ${f(T, 2)}² = ${pr(k, 3)} N m⁻¹.`);
    }
  },
  {
    aim: "test whether the intensity of gamma radiation follows an inverse square law with distance",
    a: "count rate", aInst: "a GM tube and counter, counting for several minutes at each distance", b: "distance from the source to the GM tube", bInst: "a metre rule",
    wrongInst: [["A GM tube counting for 10 seconds at each distance", "Decay is random, so a short count has a large percentage uncertainty."], ["A light meter", "A light meter doesn't detect gamma radiation."]],
    method: "Measure the background count rate first and subtract it from every reading",
    wrongMethod: [["Ignore the background, as it is the same at every distance", "Background is a larger fraction of the small count rates far from the source, so it distorts the law."], ["Move the source closer to the GM tube between repeats", "The distance must be the same for repeats."]],
    num: (u) => {
      const d = on(u.u1, 10, 30, 1);
      const C = on(u.u2, 200, 900, 1);
      const C2 = C / 4;
      return calc("c", "(c)", `The corrected count rate is ${C} counts per minute at ${d} cm. Predict the corrected count rate at ${2 * d} cm if the inverse square law holds.`, { label: "Count rate (counts per minute):", answer: plain(C2, 3), errors: pctErr(C2, [[C / 2, "Inverse square: twice the distance gives a quarter of the count rate."]]) }, 1, [`B1 ${pr(C2, 3)} counts per minute`], `Twice the distance: (½)² = ¼, so ${C} ÷ 4 = ${fmt(C2)} counts per minute.`);
    }
  },
  {
    aim: "find the specific heat capacity of an aluminium block",
    a: "energy supplied by the heater", aInst: "a joulemeter connected to the heater", b: "temperature rise", bInst: "a thermometer in a hole in the block, with a drop of oil",
    wrongInst: [["A top-pan balance", "That measures the mass, not the energy."], ["A stopwatch alone", "Time alone doesn't give the energy; the heater's p.d. and current are needed too (or a joulemeter)."]],
    method: "Insulate the block so less energy is lost to the surroundings",
    wrongMethod: [["Start with the block much hotter than the room", "A hot block loses energy faster, so c comes out too high."], ["Remove the thermometer between readings", "It should stay in good thermal contact throughout."]],
    num: (u) => {
      const E = on(u.u1, 10000, 40000, 100);
      const m = on(u.u2, 0.8, 1.2, 0.01);
      const dT = on(u.u3, 10, 40, 0.1);
      const c = E / (m * dT);
      return calc("c", "(c)", `The joulemeter records ${fmt(E)} J. The ${f(m, 2)} kg block warms by ${f(dT, 1)} °C. Calculate the specific heat capacity.`, { label: "Specific heat capacity:", answer: qty(c, JKGK, { sf: 3 }), errors: errors(c, JKGK, [[E * m / dT, "c = E ÷ (mΔθ)."]]) }, 2, ["M1 ΔE = mcΔθ", `A1 ${pr(c, 3)} J kg⁻¹ K⁻¹`], `c = ${fmt(E)} ÷ (${f(m, 2)} × ${f(dT, 1)}) = ${pr(c, 3)} J kg⁻¹ K⁻¹.`);
    }
  },
  {
    aim: "estimate absolute zero from the pressure of a fixed mass of air at different temperatures",
    a: "pressure", aInst: "a pressure gauge joined to the flask by a short tube", b: "temperature", bInst: "a thermometer in the stirred water bath",
    wrongInst: [["A pressure gauge joined to the flask by a long tube", "Air in a long tube isn't at the bath's temperature."], ["A top-pan balance", "That measures mass, not pressure."]],
    method: "Wait at each temperature until the air reaches the temperature of the water before reading",
    wrongMethod: [["Read the pressure while the water is still being heated quickly", "The air lags behind the water's temperature."], ["Let some air out between readings", "The mass of gas must stay fixed."]],
    num: (u) => {
      const t1 = on(u.u1, 10, 30, 1);
      const t2 = t1 + on(u.u2, 40, 60, 1);
      const c = on(u.u3, 0.33, 0.37, 0.001);
      const p1 = Math.round(c * (t1 + 273));
      const p2 = Math.round(c * (t2 + 273));
      const zero = t1 - (p1 * (t2 - t1)) / (p2 - p1);
      return calc("c", "(c)", `The pressure is ${p1} kPa at ${t1} °C and ${p2} kPa at ${t2} °C. Assuming pressure is proportional to absolute temperature, extend the straight line to zero pressure. At what temperature in °C does it reach zero?`, { label: "Temperature (°C):", answer: { ...plain(zero, 2), accuracy: { kind: "range", min: zero - Math.abs(zero) * 0.02, max: zero + Math.abs(zero) * 0.02 } }, errors: [] }, 3, ["M1 gradient = Δp/Δθ", "M1 θ at p = 0", `A1 ${pr(zero, 3)} °C`], `Gradient = (${p2} − ${p1}) ÷ ${t2 - t1} = ${pr((p2 - p1) / (t2 - t1), 3)} kPa °C⁻¹. Zero pressure at ${t1} − ${p1} ÷ gradient = ${pr(zero, 3)} °C (absolute zero is −273 °C).`);
    }
  }
];

export const pl1u6 = pl1(PLANS);

export const pl2u6 = pl2([
  { aim: "how the period of a mass on a spring depends on the mass", ind: "mass", dep: "period", controls: ["spring used", "amplitude of the oscillations"], other: "colour of the mass hanger", indUnit: "g", range: [100, 200, 50] },
  { aim: "how the count rate from a gamma source depends on the distance from it", ind: "distance from the source", dep: "count rate", controls: ["source used", "counting time"], other: "height of the bench", indUnit: "cm", range: [10, 20, 5] },
  { aim: "how the time for a capacitor's p.d. to halve depends on the resistance it discharges through", ind: "resistance", dep: "time for the p.d. to halve", controls: ["capacitor used", "starting p.d."], other: "length of the bench", indUnit: "kΩ", range: [10, 20, 10], circuit: true },
  { aim: "how the pressure of a fixed mass of air depends on its temperature", ind: "temperature", dep: "pressure", controls: ["mass of air", "volume of the flask"], other: "colour of the flask's stopper", indUnit: "°C", range: [10, 20, 10] },
  { aim: "how the peak e.m.f. of a simple generator depends on its frequency of rotation", ind: "frequency of rotation", dep: "peak e.m.f. of the generator", controls: ["number of turns on the coil", "magnet used"], other: "colour of the coil's wire", indUnit: "Hz", range: [5, 10, 5] },
  { aim: "how the temperature rise of a metal block depends on the energy supplied", ind: "energy supplied", dep: "temperature rise", controls: ["mass of the block", "insulation around the block"], other: "time of day", indUnit: "kJ", range: [5, 10, 5] }
]);

// ---------------------------------------------------------------------------
// Uncertainties
// ---------------------------------------------------------------------------

export const un1u6 = un1([
  { what: "time for 10 oscillations of a mass on a spring", unit: "s", range: [5, 12], dp: 2, instrument: "a stopwatch", res: 0.01 },
  { what: "temperature rise of a metal block", unit: "°C", range: [8, 25], dp: 1, instrument: "a digital thermometer", res: 0.1 },
  { what: "p.d. across a charged capacitor", unit: "V", range: [2, 9], dp: 2, instrument: "a digital voltmeter", res: 0.01 },
  { what: "pressure of a trapped gas", unit: "kPa", range: [95, 140], dp: 0, instrument: "a pressure gauge", res: 1 },
  { what: "diameter of a pendulum bob", unit: "mm", range: [15, 30], dp: 1, instrument: "vernier calipers", res: 0.1 }
]);

export const un3u6 = un3([
  { what: "specific heat capacity of a metal block", unit: "J kg⁻¹ K⁻¹", candidates: [["aluminium", 900], ["iron", 450], ["copper", 385], ["lead", 130]], sf: 3 },
  { what: "specific heat capacity of a liquid", unit: "J kg⁻¹ K⁻¹", candidates: [["water", 4180], ["ethanol", 2440], ["olive oil", 1970], ["mercury", 140]], sf: 3 }
]);

/** UC2 · Compounding uncertainties: the total percentage uncertainty in a quantity from a formula. */
type Term = { q: string; sym: string; lo: number; hi: number; dp: number; unit: string; abs: number; power: number };
type Formula = { result: string; eq: string; terms: Term[] };
const FORMULAS: Record<"easy" | "medium" | "hard", Formula[]> = {
  easy: [
    { result: "power of a heater", eq: "P = VI", terms: [{ q: "potential difference", sym: "V", lo: 6, hi: 12, dp: 1, unit: "V", abs: 0.1, power: 1 }, { q: "current", sym: "I", lo: 1.5, hi: 4, dp: 2, unit: "A", abs: 0.05, power: 1 }] },
    { result: "charge on a capacitor", eq: "Q = CV", terms: [{ q: "capacitance", sym: "C", lo: 100, hi: 470, dp: 0, unit: "μF", abs: 10, power: 1 }, { q: "potential difference", sym: "V", lo: 3, hi: 12, dp: 1, unit: "V", abs: 0.1, power: 1 }] },
    { result: "time constant", eq: "τ = RC", terms: [{ q: "resistance", sym: "R", lo: 10, hi: 100, dp: 0, unit: "kΩ", abs: 1, power: 1 }, { q: "capacitance", sym: "C", lo: 100, hi: 1000, dp: 0, unit: "μF", abs: 20, power: 1 }] }
  ],
  medium: [
    { result: "energy stored in a capacitor", eq: "W = ½CV²", terms: [{ q: "capacitance", sym: "C", lo: 100, hi: 470, dp: 0, unit: "μF", abs: 10, power: 1 }, { q: "potential difference", sym: "V", lo: 3, hi: 12, dp: 1, unit: "V", abs: 0.1, power: 2 }] },
    { result: "kinetic energy of a trolley", eq: "Eₖ = ½mv²", terms: [{ q: "mass", sym: "m", lo: 0.4, hi: 1.2, dp: 2, unit: "kg", abs: 0.01, power: 1 }, { q: "speed", sym: "v", lo: 0.5, hi: 2, dp: 2, unit: "m s⁻¹", abs: 0.03, power: 2 }] },
    { result: "spring stiffness", eq: "k = 4π²m/T²", terms: [{ q: "mass", sym: "m", lo: 100, hi: 500, dp: 0, unit: "g", abs: 1, power: 1 }, { q: "period", sym: "T", lo: 0.4, hi: 1.2, dp: 2, unit: "s", abs: 0.02, power: 2 }] }
  ],
  hard: [
    { result: "density of a steel ball", eq: "ρ = 6m/(πd³)", terms: [{ q: "mass", sym: "m", lo: 4, hi: 30, dp: 2, unit: "g", abs: 0.01, power: 1 }, { q: "diameter", sym: "d", lo: 10, hi: 20, dp: 2, unit: "mm", abs: 0.02, power: 3 }] },
    { result: "acceleration of free fall", eq: "g = 4π²l/T²", terms: [{ q: "length", sym: "l", lo: 0.5, hi: 1.5, dp: 3, unit: "m", abs: 0.002, power: 1 }, { q: "period", sym: "T", lo: 1.4, hi: 2.4, dp: 2, unit: "s", abs: 0.02, power: 2 }] },
    { result: "power radiated by a hot sphere", eq: "P = 4πr²σT⁴", terms: [{ q: "radius", sym: "r", lo: 1, hi: 3, dp: 2, unit: "mm", abs: 0.05, power: 2 }, { q: "temperature", sym: "T", lo: 2000, hi: 3000, dp: 0, unit: "K", abs: 20, power: 4 }] },
    { result: "resistivity of a wire", eq: "ρ = πd²R/(4L)", terms: [{ q: "diameter", sym: "d", lo: 0.2, hi: 0.5, dp: 2, unit: "mm", abs: 0.01, power: 2 }, { q: "resistance", sym: "R", lo: 2, hi: 10, dp: 1, unit: "Ω", abs: 0.1, power: 1 }, { q: "length", sym: "L", lo: 0.5, hi: 1, dp: 3, unit: "m", abs: 0.002, power: 1 }] }
  ]
};

export const uc2: Pattern<U & { k: number }> = {
  pick(rng) {
    return { k: rng.int(0, 3), ...uu(rng) };
  },
  build(p, difficulty): QuestionContent {
    const list = FORMULAS[difficulty];
    const F = list[p.k % list.length];
    const us = [p.u1, p.u2, p.u3];
    const vals = F.terms.map((t, i) => on(us[i], t.lo, t.hi, 10 ** -t.dp));
    const pcts = F.terms.map((t, i) => (t.abs / vals[i]) * 100);
    const total = F.terms.reduce((a, t, i) => a + t.power * pcts[i], 0);
    const noPowers = pcts.reduce((a, b) => a + b, 0);
    const given = F.terms.map((t, i) => `${t.q} ${t.sym} = ${f(vals[i], t.dp)} ± ${fmt(t.abs)} ${t.unit}`).join("; ");
    const stem = `A student finds the ${F.result} using ${F.eq}. The measurements are: ${given}.`;
    const first = F.terms.findIndex((t) => t.power > 1);
    const pi = first >= 0 ? first : 0;
    const T0 = F.terms[pi];
    const one = calc("a", "(a)", `Calculate the percentage uncertainty in the ${T0.q}.`, { label: "Percentage uncertainty (%):", answer: plain(pcts[pi], 2), errors: pctErr(pcts[pi], [[(T0.abs / 2 / vals[pi]) * 100, "The uncertainty is given: don't halve it."]]) }, 1, [`B1 ${pr(pcts[pi], 2)}%`], `${fmt(T0.abs)} ÷ ${f(vals[pi], T0.dp)} × 100 = ${pr(pcts[pi], 3)}%.`);
    const sum = calc("b", "(b)", `Calculate the percentage uncertainty in the ${F.result}.`, { label: "Percentage uncertainty (%):", answer: plain(total, 2), errors: Math.abs(noPowers - total) > 0.06 * total ? [{ match: plain(noPowers, 2), feedback: "Multiply each percentage uncertainty by the power its quantity is raised to." }] : [] }, 3, ["M1 each percentage uncertainty", ...(F.terms.some((t) => t.power > 1) ? ["M1 multiplied by its power"] : ["M1 percentages added"]), `A1 ${pr(total, 2)}%`], `${F.terms.map((t, i) => `${t.sym}: ${pr(pcts[i], 3)}%${t.power > 1 ? ` × ${t.power}` : ""}`).join("; ")}. Total = ${pr(total, 3)}% (constants such as π and ½ add no uncertainty).`);
    if (difficulty === "easy") return { stem, parts: lettered([one, sum]) };
    const why = pickOne("c", "(c)", `Why is the percentage uncertainty in ${T0.sym} multiplied by ${T0.power} in the total?`, `${T0.sym} is raised to the power ${T0.power} in the formula`, [[`${T0.sym} was measured ${T0.power} times`, "The number of readings doesn't multiply the uncertainty; the power in the formula does."], [`${T0.sym} has the largest absolute uncertainty`, "The factor comes from the power, whatever the size of the uncertainty."]], `Raising a quantity to a power n multiplies its percentage uncertainty by n.`);
    return { stem, parts: lettered(difficulty === "medium" ? [one, sum, why] : [sum, why, pickOne("c", "(c)", "Which measurement should be improved first to reduce the total uncertainty most?", `The ${F.terms.reduce((best, t, i) => (t.power * pcts[i] > F.terms[best].power * pcts[best] ? i : best), 0) === -1 ? "" : F.terms[F.terms.reduce((best, t, i) => (t.power * pcts[i] > F.terms[best].power * pcts[best] ? i : best), 0)].q}`, F.terms.filter((_, i) => i !== F.terms.reduce((best, t, j) => (t.power * pcts[j] > F.terms[best].power * pcts[best] ? j : best), 0)).map((t) => [`The ${t.q}`, "Its contribution (percentage × power) is smaller."] as [string, string]), "Improve the measurement with the largest contribution to the total (its percentage uncertainty times its power).")]) };
  }
};

// ---------------------------------------------------------------------------
// Graphs and results: logarithmic graphs and the oscilloscope
// ---------------------------------------------------------------------------

type LogLaw = {
  setup: string;
  kind: "exp" | "power";
  y: string;
  x: string;
  plot: string;
  wrongPlots: Array<[string, string]>;
  gradient: string;
  gsym: string;
  wrongGradients: Array<[string, string]>;
  intercept: string;
  interceptWords: [string, string];
  /** Sample reading: y value from u. */
  reading: (u: number) => { given: string; value: number };
  /** Two points on the line, from u and v. */
  line: (u: number, v: number) => { pts: [[number, number], [number, number]]; xLabel: string; yLabel: string };
  /** The constant from the gradient. */
  fromGradient: { label: string; units: string[]; of: (g: number) => number; how: string };
  /** The constant from the intercept. */
  fromIntercept: { label: string; units: string[]; of: (c: number) => number; how: string };
};

const LOG_LAWS: LogLaw[] = [
  {
    setup: "The p.d. V across a capacitor discharging through a resistor is recorded at times t. Theory: V = \\(V_0 e^{-t/RC}\\).",
    kind: "exp", y: "ln V", x: "t", plot: "ln V against t",
    wrongPlots: [["V against t", "That is a curve: V falls exponentially."], ["ln V against ln t", "A log–log graph suits a power law, not an exponential."]],
    gradient: "Minus one over the time constant (−1/RC)", gsym: "−1/RC", wrongGradients: [["The time constant (RC)", "ln V = ln V₀ − t/RC: the gradient is −1/RC."], ["Minus the time constant (−RC)", "The gradient is −1/RC: its reciprocal is −RC."]],
    intercept: "ln V₀", interceptWords: ["The natural log of the starting p.d. (ln V₀)", "The starting p.d. itself (V₀)"],
    reading: (u) => ({ given: `One reading is V = ${f(on(u, 0.5, 9.5, 0.01), 2)} V.`, value: on(u, 0.5, 9.5, 0.01) }),
    line: (u, v) => { const RC = on(u, 20, 80, 1); const V0 = on(v, 6, 12, 0.1); const t2 = Math.round(RC * 1.5); return { pts: [[0, Number(raw(Math.log(V0), 2))], [t2, Number(raw(Math.log(V0) - t2 / RC, 2))]], xLabel: "t / s", yLabel: "ln (V / V)" }; },
    fromGradient: { label: "time constant RC", units: ["s"], of: (g) => -1 / g, how: "The gradient is −1/RC." },
    fromIntercept: { label: "starting p.d. V₀", units: ["V"], of: (c) => Math.exp(c), how: "The intercept is ln V₀." }
  },
  {
    setup: "The corrected count rate A from a radioactive sample is measured at times t. Theory: A = \\(A_0 e^{-\\lambda t}\\).",
    kind: "exp", y: "ln A", x: "t", plot: "ln A against t",
    wrongPlots: [["A against t", "That is an exponential curve."], ["log A against log t", "A log–log graph suits a power law."]],
    gradient: "Minus the decay constant (−λ)", gsym: "−λ", wrongGradients: [["The decay constant (λ)", "The count rate falls, so the gradient is negative: −λ."], ["The half-life", "The gradient is −λ; the half-life is ln 2 ÷ λ."]],
    intercept: "ln A₀", interceptWords: ["The natural log of the starting count rate (ln A₀)", "The starting count rate itself (A₀)"],
    reading: (u) => ({ given: `One reading is A = ${Math.round(on(u, 40, 900, 1))} counts per minute.`, value: Math.round(on(u, 40, 900, 1)) }),
    line: (u, v) => { const lam = on(u, 0.02, 0.12, 0.001); const A0 = on(v, 300, 900, 1); const t2 = Math.round(1.6 / lam); return { pts: [[0, Number(raw(Math.log(A0), 2))], [t2, Number(raw(Math.log(A0) - lam * t2, 2))]], xLabel: "t / min", yLabel: "ln (A / min⁻¹)" }; },
    fromGradient: { label: "decay constant λ", units: ["min⁻¹", "min^-1"], of: (g) => -g, how: "The gradient is −λ." },
    fromIntercept: { label: "starting count rate A₀ (counts per minute)", units: [], of: (c) => Math.exp(c), how: "The intercept is ln A₀." }
  },
  {
    setup: "The intensity I of radiation from a small source is measured at distances d. Theory: I = kdⁿ, where n is to be found.",
    kind: "power", y: "log I", x: "log d", plot: "log I against log d",
    wrongPlots: [["I against d", "A power law gives a curve on ordinary axes."], ["ln I against d", "ln I against d suits an exponential, not a power law."]],
    gradient: "The power n", gsym: "n", wrongGradients: [["The constant k", "log I = log k + n log d: k comes from the intercept."], ["The log of the power, log n", "The gradient is n itself."]],
    intercept: "log k", interceptWords: ["The log of the constant (log k)", "The constant itself (k)"],
    reading: (u) => ({ given: `One reading is d = ${f(on(u, 0.12, 0.9, 0.01), 2)} m.`, value: on(u, 0.12, 0.9, 0.01) }),
    line: (u, v) => { const n = on((u * 7) % 1, -2.1, -1.9, 0.01); const k = on(v, 2, 9, 0.1); const x1 = Number(raw(-1 + on(u, 0, 0.2, 0.01), 2)); const x2 = Number(raw(x1 + 0.8, 2)); return { pts: [[x1, Number(raw(Math.log10(k) + n * x1, 2))], [x2, Number(raw(Math.log10(k) + n * x2, 2))]], xLabel: "log (d / m)", yLabel: "log (I / W m⁻²)" }; },
    fromGradient: { label: "power n", units: [], of: (g) => g, how: "The gradient is n." },
    fromIntercept: { label: "constant k (W m⁻² at 1 m)", units: [], of: (c) => 10 ** c, how: "The intercept is log k." }
  },
  {
    setup: "The period T of a mass m oscillating on a spring is measured. Theory: T = kmⁿ, where n is to be found.",
    kind: "power", y: "log T", x: "log m", plot: "log T against log m",
    wrongPlots: [["T against m", "A power law gives a curve on ordinary axes."], ["ln T against m", "That suits an exponential, not a power law."]],
    gradient: "The power n", gsym: "n", wrongGradients: [["The constant k", "k comes from the intercept."], ["One over the power, 1/n", "The gradient is n itself."]],
    intercept: "log k", interceptWords: ["The log of the constant (log k)", "The constant itself (k)"],
    reading: (u) => ({ given: `One reading is m = ${f(on(u, 0.1, 0.9, 0.01), 2)} kg.`, value: on(u, 0.1, 0.9, 0.01) }),
    line: (u, v) => { const n = on((u * 7) % 1, 0.46, 0.54, 0.01); const k = on(v, 0.6, 1.6, 0.01); const x1 = Number(raw(-1 + on(u, 0, 0.1, 0.01), 2)); const x2 = Number(raw(x1 + 0.9, 2)); return { pts: [[x1, Number(raw(Math.log10(k) + n * x1, 3))], [x2, Number(raw(Math.log10(k) + n * x2, 3))]], xLabel: "log (m / kg)", yLabel: "log (T / s)" }; },
    fromGradient: { label: "power n", units: [], of: (g) => g, how: "The gradient is n." },
    fromIntercept: { label: "value of k when m is in kg and T is in s", units: [], of: (c) => 10 ** c, how: "The intercept is log k." }
  }
];

const spec = (v: number, units: string[], sfig: number) => (units.length ? qty(v, units, { sf: sfig }) : plain(v, sfig));

export const gl1: Pattern<U & { k: number }> = {
  pick(rng) {
    return { k: rng.int(0, LOG_LAWS.length - 1), ...uu(rng) };
  },
  build(p, difficulty): QuestionContent {
    const L = LOG_LAWS[p.k];
    const plot = pickOne("a", "(a)", "Which graph should be plotted to give a straight line?", cap(L.plot), L.wrongPlots, `Taking logs gives ${L.y} = ${L.intercept} ${L.kind === "exp" ? `+ (${L.gsym})t` : `+ n ${L.x}`}: a straight line of ${L.plot}.`);
    const r = L.reading(p.u1);
    const lnv = L.kind === "exp" ? Math.log(r.value) : Math.log10(r.value);
    const word = L.kind === "exp" ? "ln" : "log";
    const proc = calc("b", "(b)", `${r.given} Calculate the value to plot (${L.kind === "exp" ? L.y : L.kind === "power" && L.reading(p.u1).given.includes("d =") ? "log d" : "log m"}).`, { label: "Value to plot:", answer: plain(lnv, 3), errors: L.kind === "exp" ? [{ match: plain(Math.log10(r.value), 3), feedback: "Use the natural log (ln), not log₁₀." }] : [{ match: plain(Math.log(r.value), 3), feedback: "Use log₁₀ for this graph, as in the axis label." }] }, 1, [`B1 ${pr(lnv, 3)}`], `${word} ${fmt(r.value)} = ${pr(lnv, 3)}.`);
    const grad = pickOne("c", "(c)", "What does the gradient of the graph equal?", L.gradient, L.wrongGradients, `${L.y} = ${L.intercept} ${L.kind === "exp" ? `+ (${L.gsym})t` : `+ n ${L.x}`}, so the gradient is ${L.gsym}.`);
    if (difficulty === "easy") return { stem: L.setup, parts: lettered([plot, proc]) };
    if (difficulty === "medium") return { stem: L.setup, parts: lettered([proc, grad]) };
    return {
      stem: L.setup,
      parts: lettered([
        plot,
        proc,
        grad,
        pickOne("d", "(d)", "What does the intercept on the vertical axis equal?", L.interceptWords[0], [[L.gradient, "That is the gradient."], [L.interceptWords[1], `The intercept is ${L.intercept}: take the antilog to get the constant.`]], `At ${L.kind === "exp" ? "t = 0" : `${L.x} = 0`}, ${L.y} = ${L.intercept}.`)
      ])
    };
  }
};

export const gl2: Pattern<U & { k: number }> = {
  pick(rng) {
    return { k: rng.int(0, LOG_LAWS.length - 1), ...uu(rng) };
  },
  build(p, difficulty): QuestionContent {
    const L = LOG_LAWS[p.k];
    const ln = L.line(p.u1, p.u2);
    const [[x1, y1], [x2, y2]] = ln.pts;
    const g = (y2 - y1) / (x2 - x1);
    const c = y1 - g * x1;
    const stem = `${L.setup} A graph of ${L.plot} is a straight line through (${fmt(x1)}, ${f(y1, p.k === 3 ? 3 : 2)}) and (${fmt(x2)}, ${f(y2, p.k === 3 ? 3 : 2)}), with ${ln.xLabel} on the horizontal axis and ${ln.yLabel} on the vertical axis.`;
    const gradPart = calc("a", "(a)", "Calculate the gradient of the line.", { label: "Gradient:", answer: plain(g, 3), errors: [{ match: plain(-g, 3), feedback: "Keep the sign: the line slopes downwards." }, { match: plain(1 / g, 3), feedback: "Gradient = change in y ÷ change in x." }].filter((e) => Math.abs(e.match.value - g) > 0.03 * Math.abs(g)) }, 2, ["M1 Δy/Δx", `A1 ${pr(g, 3)}`], `Gradient = (${fmt(y2)} − ${y1 < 0 ? `(${fmt(y1)})` : fmt(y1)}) ÷ (${fmt(x2)} − ${x1 < 0 ? `(${fmt(x1)})` : fmt(x1)}) = ${pr(g, 4)}.`);
    const G = L.fromGradient;
    const gv = G.of(g);
    const constG = calc("b", "(b)", `${G.how} Calculate the ${G.label}.`, { label: `${cap(G.label)}:`, answer: spec(gv, G.units, 3), errors: [{ match: spec(-gv, G.units, 3), feedback: "Watch the sign of the gradient." }, { match: spec(1 / gv, G.units, 3), feedback: "Rearrange the gradient expression carefully." }].filter((e) => Math.abs(e.match.value - gv) > 0.03 * Math.abs(gv)) }, 2, [`M1 ${G.how.replace("The gradient is ", "gradient = ").replace(".", "")}`, `A1 ${pr(gv, 3)}${G.units.length ? ` ${G.units[0]}` : ""}`], `${G.how} ${cap(G.label)} = ${pr(gv, 3)}${G.units.length ? ` ${G.units[0]}` : ""}.`);
    if (difficulty === "easy") return { stem, parts: lettered([gradPart]) };
    if (difficulty === "medium") return { stem, parts: lettered([gradPart, constG]) };
    const I = L.fromIntercept;
    const iv = I.of(c);
    const wrongAnti = L.kind === "exp" ? 10 ** c : Math.exp(c);
    return {
      stem,
      parts: lettered([
        gradPart,
        constG,
        calc("c", "(c)", `${I.how} Find the intercept from the line and calculate the ${I.label}.`, { label: `${cap(I.label.replace(/ \(.*\)$/, ""))}:`, answer: spec(iv, I.units, 2), errors: Math.abs(wrongAnti - iv) > 0.12 * iv ? [{ match: spec(wrongAnti, I.units, 2), feedback: L.kind === "exp" ? "The axis is ln, so raise e (not 10) to the power of the intercept." : "The axis is log₁₀, so raise 10 (not e) to the power of the intercept." }] : [] }, 2, ["M1 intercept from the line", `A1 ${pr(iv, 2)}${I.units.length ? ` ${I.units[0]}` : ""}`], `Intercept = ${pr(c, 3)}. ${cap(I.label.replace(/ \(.*\)$/, ""))} = \\(${L.kind === "exp" ? "e" : "10"}^{${pr(c, 3).replace("−", "-")}}\\) = ${pr(iv, 3)}${I.units.length ? ` ${I.units[0]}` : ""}.`)
      ])
    };
  }
};

/** GL3 · Oscilloscope readings. */
type GL3 = U & { k: number };
export const gl3: Pattern<GL3> = {
  pick(rng) {
    return { k: rng.int(0, 2), ...uu(rng) };
  },
  build(p, difficulty): QuestionContent {
    const tb = [0.5, 1, 2, 5][Math.floor(p.u1 * 4)]; // ms per division
    const div = on(p.u2, 2, 8, 0.2);
    const T = (tb * div) / 1000;
    const fq = 1 / T;
    const yg = [0.5, 1, 2, 5][Math.floor(p.u3 * 4)]; // V per division
    const h = on(p.u4, 1.2, 3.8, 0.2);
    // Part (c) of the hard question turns the generator faster, so a signal generator is left out there.
    const source = (difficulty === "hard" ? ["an a.c. generator", "a coil with a magnet spinning inside it"] : ["an a.c. generator", "a coil with a magnet spinning inside it", "a signal generator"])[p.k % (difficulty === "hard" ? 2 : 3)];
    const stem = `An oscilloscope displays the output of ${source}. The time base is ${fmt(tb)} ms div⁻¹ and the Y-gain is ${fmt(yg)} V div⁻¹. One complete cycle covers ${fmt(div)} divisions horizontally.`;
    const per = calc("a", "(a)", "Calculate the period of the signal.", { label: "Period:", answer: qty(T, ["s"], { sf: 2 }), errors: errors(T, ["s"], [[tb * div, "Change ms to s."], [tb / div, "Multiply the divisions by the time base."]]) }, 2, ["M1 divisions × time base", `A1 ${sf(T, 2)} s`], `T = ${fmt(div)} × ${fmt(tb)} ms = ${pr(tb * div, 3)} ms = ${sf(T, 3)} s.`);
    const freq = calc("b", "(b)", "Calculate the frequency.", { label: "Frequency:", answer: qty(fq, ["Hz"], { sf: 2 }), errors: errors(fq, ["Hz"], [[1000 * fq, "Use the period in seconds."]]) }, 1, [`B1 ${pr(fq, 2)} Hz`], `f = 1/T = ${pr(fq, 3)} Hz.`);
    if (difficulty === "easy") return { stem, parts: lettered([per, freq]) };
    const pk = calc("c", "(c)", `The trace measures ${fmt(2 * h)} divisions from the bottom of a trough to the top of a crest. Calculate the peak voltage.`, { label: "Peak voltage:", answer: qty(h * yg, ["V"], { sf: 2 }), errors: errors(h * yg, ["V"], [[2 * h * yg, "Crest to trough is twice the peak: halve it."], [(2 * h) / yg, "Multiply the divisions by the Y-gain."]]) }, 2, ["M1 half of peak-to-peak", `A1 ${pr(h * yg, 2)} V`], `Peak = ½ × ${fmt(2 * h)} × ${fmt(yg)} = ${pr(h * yg, 3)} V.`);
    if (difficulty === "medium") return { stem, parts: lettered([freq, pk]) };
    return {
      stem,
      parts: lettered([
        per,
        pk,
        pickOne("c", "(c)", "The generator is turned twice as fast. What does the trace show?", "Twice as many cycles on the screen, each with twice the peak voltage", [["Twice as many cycles, with the same peak voltage", "The rate of change of flux linkage doubles, so the peak e.m.f. doubles too."], ["The same number of cycles, with twice the peak voltage", "Turning faster also doubles the frequency."]], "Doubling the speed doubles the frequency and, by Faraday's law, the peak e.m.f.")
      ])
    };
  }
};

