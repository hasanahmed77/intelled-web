// Questions built on drawings of apparatus and measuring scales (backlog C-7).
// Written answers reuse the topics' own mark points.
import { copperAndAir, describeCopperAndAir, describeFlaskAndSyringe, describeNailTubes, distillation, electrolysisCell, evaporation, filtration, chromatographyTank, flaskAndSyringe, fractionatingColumn, labelWords, nailTubes, renderApparatus, smallDistillation, type Tube } from "@/features/content/diagrams/apparatus";
import { describeChromatogram, renderChromatogram, type Chromatogram } from "@/features/content/diagrams/chromatogram";
import { describeScales, renderScales, type Scale } from "@/features/content/diagrams/scales";
import { finish, panels, type Drawing } from "@/features/content/diagrams/svg";
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { calc, cap, explain, fmt, pickOne, plain, s3, type Pattern } from "./common";
import { DISTIL as COLUMN } from "./crude-oil-and-fuels";
import { count, drawn, letter, one, pickById, reading } from "./diagrams";
import { HALVES, halfSpec, halfText, type Half } from "./electrolysis";
import { BARRIER, BASELINE, COLLISION, COOL, DISTIL, MOLTEN_WHY } from "./diagrams-points";

// ---------------------------------------------------------------------------
// Separation apparatus (Paper 1)
// ---------------------------------------------------------------------------

type Method = "filtration" | "crystallisation" | "chromatography" | "distillation";
const METHODS: Method[] = ["filtration", "crystallisation", "chromatography", "distillation"];
const SET_UP: Record<Method, { draw: () => Drawing; words: string; why: string; jobs: string[] }> = {
  filtration: { draw: () => filtration(), words: "a folded cone in a funnel stands in a conical flask; solid pieces lie in the cone and a liquid has collected in the flask", why: "shows filtration, which separates an insoluble solid from a liquid", jobs: ["sand from a mixture of sand and water", "the solid copper(II) oxide left over after a reaction with dilute acid", "a precipitate of silver chloride from the solution around it"] },
  crystallisation: { draw: evaporation, words: "a liquid in a shallow basin on a gauze above a flame, with vapour rising from it", why: "shows evaporation, which leaves a dissolved solid behind", jobs: ["solid sodium chloride from sodium chloride solution", "copper(II) sulfate crystals from copper(II) sulfate solution", "solid potassium nitrate from its solution"] },
  chromatography: { draw: chromatographyTank, words: "a strip of paper hangs from a rod with its lower end in a little liquid; a row of spots lies on a line near the bottom, with more spots higher up", why: "shows chromatography, which separates dissolved substances such as dyes", jobs: ["the dyes in a black ink", "the colourings in a green food dye", "the coloured substances in a sweet coating"] },
  distillation: { draw: smallDistillation, words: "a heated flask of liquid with a thermometer in its neck; a side arm runs through a jacket down to a beaker", why: "shows simple distillation, which collects the liquid from a solution", jobs: ["pure water from sea water", "pure water from copper(II) sulfate solution", "pure water from potassium nitrate solution"] }
};
type SepQ = { order: Method[]; ask: Method[]; job: number; job2: number; letters: number[]; part: number };

export const separationDiagram: Pattern<SepQ> = {
  pick(rng) {
    return { order: rng.shuffle(METHODS), ask: rng.shuffle(METHODS), job: rng.int(0, 2), job2: rng.int(0, 2), letters: rng.shuffle([0, 1, 2]), part: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty !== "hard") {
      const names = ["A", "B", "C", "D"];
      const at = (m: Method) => names[p.order.indexOf(m)];
      const why = Object.fromEntries(p.order.map((m) => [at(m), `${at(m)} ${SET_UP[m].why}.`]));
      const find = (m: Method, j: number) => letter(`Which set-up is used to ${m === "chromatography" ? "separate" : "obtain"} ${SET_UP[m].jobs[j]}?`, at(m), names, why, `${at(m)} ${SET_UP[m].why}.`);
      const diagram = { svg: finish(panels(p.order.map((m) => ({ label: at(m), drawing: SET_UP[m].draw() })))), alt: p.order.map((m) => `Set-up ${at(m)}: ${SET_UP[m].words}.`).join(" ") };
      const stem = "The diagrams show four ways to separate mixtures.";
      if (difficulty === "easy") return drawn(stem, diagram, [find(p.ask[0], p.job), find(p.ask[1], p.job2)]);
      const [solid, salt] = ([["sand", "salt"], ["chalk", "sugar"], ["copper(II) oxide", "copper(II) sulfate"]] as const)[p.job2];
      const [F, E, C, D] = METHODS.map(at);
      return drawn(stem, diagram, [
        find(p.ask[0], p.job),
        pickOne("b", "(b)", `A student stirs a mixture of ${solid} and ${salt} with warm water. ${cap(solid)} is insoluble and ${salt} is soluble. Which two set-ups are used, in this order, to obtain solid ${salt}?`, `${F} then ${E}`, [[`${E} then ${F}`, `Heating first would leave both solids mixed together again. Remove the ${solid} first.`], [`${F} then ${C}`, `Chromatography doesn't give a solid product. The ${salt} is dissolved in the liquid that runs through.`], [`${D} then ${F}`, `Distillation takes the water away and leaves both solids mixed together.`]], `The ${solid} stays in the filter paper (${F}). The ${salt} solution runs through, and heating it (${E}) leaves solid ${salt}.`)
      ]);
    }
    const L = p.letters.map((i) => "XYZ"[i]);
    const labels = { column: L[0], condenser: L[1], thermometer: L[2] };
    const names = { column: "the wide upright tube packed with glass beads above the flask", condenser: "the sloping tube with an outer jacket", thermometer: "the thin tube with a bulb at the top, level with the side arm", flask: "the flask", beaker: "the beaker", waterIn: "the lower jacket tube", waterOut: "the upper jacket tube", mixture: "the liquid in the flask" };
    const parts = ["fractionating column", "condenser", "thermometer"];
    const jobs = ["It lets vapour with a higher boiling point condense and run back.", "It cools the vapour to turn it back into a liquid.", "It shows the temperature of the vapour that is being collected."];
    const k = p.part;
    return drawn("The diagram shows apparatus used to separate a mixture of ethanol (boiling point 78 °C) and water (boiling point 100 °C).", { svg: renderApparatus(distillation(true, labels)), alt: `A heated flask of liquid with a packed upright tube above it, a side arm leading to a sloping jacketed tube, and a beaker.${labelWords(labels, names)}` }, [
      pickOne("a", "(a)", `What is the part labelled ${L[k]}?`, parts[k], [...parts.map((n, i) => [n, `The ${n} is ${L[i]}. ${jobs[i]}`] as [string, string]).filter((_, i) => i !== k), ["filter funnel", "Nothing is filtered here: both substances are liquids."]], `${L[k]} is the ${parts[k]}. ${jobs[k]}`),
      k !== 2 && p.job % 2
        ? count(`What temperature does ${L[2]} show while pure ethanol is being collected?`, "Temperature (°C):", 78, "The vapour passing the thermometer is ethanol, so the temperature stays at its boiling point, 78 °C.", [[100, "That is the boiling point of water, which is collected after the ethanol."]], "B1 78 °C")
        : pickOne("b", "(b)", "Which liquid collects in the beaker first?", "ethanol, because it has the lower boiling point", [["water, because it has the higher boiling point", "The liquid with the lower boiling point reaches the top first."], ["both together, because the flask is heated", "The column separates the vapours, so they come over at different temperatures."]], "Ethanol boils at 78 °C, below the boiling point of water, so its vapour reaches the top of the column first."),
      explain("c", "(c)", "Explain how this apparatus separates the ethanol from the water.", DISTIL, 3, "Ethanol has the lower boiling point, so it boils first. Water vapour condenses in the column and runs back into the flask. The ethanol vapour reaches the top, where the thermometer reads 78 °C, and the condenser cools it back to a liquid.")
    ]);
  }
};

// ---------------------------------------------------------------------------
// Chromatograms
// ---------------------------------------------------------------------------

type ChromQ = { front: number; d: number[]; missing: number; lanes: number[]; far: number; v: number };
/** An Rf from distances read to the nearest half centimetre. */
const rfSpec = (rf: number): NumberSpec => reading(Number(rf.toFixed(3)), 0.02);

export const chromatogramDiagram: Pattern<ChromQ> = {
  pick(rng) {
    const front = rng.int(12, 17) / 2;
    const steps = Array.from({ length: Math.floor(front * 2) - 3 }, (_, i) => (i + 2) / 2);
    const d: number[] = [];
    for (const s of rng.shuffle(steps)) if (d.length < 4 && d.every((x) => Math.abs(x - s) >= 1)) d.push(s);
    return { front, d, missing: rng.int(0, 2), lanes: rng.shuffle([0, 1, 2]), far: rng.int(4, 9) * 2, v: rng.int(0, 1) };
  },
  accept: (p) => p.d.length === 4,
  build(p, difficulty): QuestionContent {
    const [d0, d1, d2, extra] = p.d;
    const refs = [d0, d1, d2];
    // X holds two of the three reference dyes, and sometimes one that isn't a reference
    const inX = refs.filter((_, i) => i !== p.missing);
    const spots = [...inX, ...(p.v || difficulty === "hard" ? [extra] : [])].sort((a, b) => a - b);
    const lanes = [{ label: "X", spots }, ...p.lanes.map((i, k) => ({ label: "ABC"[k], spots: [refs[i]] }))];
    const chart: Chromatogram = { front: p.front, lanes, ...(difficulty === "easy" ? { ruler: false } : {}) };
    const diagram = { svg: renderChromatogram(chart), alt: describeChromatogram(chart) };
    const not = "ABC"[p.lanes.indexOf(p.missing)];
    const stem = "The diagram shows a chromatogram of a food colouring, X, and three dyes, A, B and C.";
    const dyes = count("How many dyes does X contain?", "Dyes:", spots.length, `X has separated into ${spots.length} spots, one for each dye.`, [[4, "That is the number of columns on the paper. Count the spots above X."]]);
    const missing = letter("Which dye is not in X?", not, ["A", "B", "C"], Object.fromEntries("ABC".split("").filter((l) => l !== not).map((l) => [l, `X has a spot at the same height as ${l}, so it contains ${l}.`])), `X has no spot at the height of ${not}. It has spots level with both of the others.`);
    if (difficulty === "easy") return drawn(stem, diagram, [dyes, missing]);
    const asked = "ABC"[p.lanes.indexOf(p.missing === 0 ? 1 : 0)];
    const dist = refs[p.missing === 0 ? 1 : 0];
    const rf = dist / p.front;
    const rfPart = calc("b", "(b)", `Use the ruler to calculate the \\(R_f\\) value of dye ${asked}.`, { label: "Rf:", answer: rfSpec(rf), errors: [{ match: rfSpec(p.front / dist), feedback: "Divide the distance moved by the dye by the distance moved by the solvent." }] }, 2, [`M1 distance moved by the dye = ${fmt(dist)} cm`, `A1 ${fmt(dist)} ÷ ${fmt(p.front)} = ${rf.toFixed(2)}`, "Allow answers within 0.02."], `Measure from the start line to the middle of the spot: ${fmt(dist)} cm. The solvent moved ${fmt(p.front)} cm. \\(R_f\\) = ${fmt(dist)} ÷ ${fmt(p.front)} = ${rf.toFixed(2)}.`, [{ id: "s", label: "Distance moved by the dye (cm):", answer: reading(dist, 0.1), marks: 1 }]);
    if (difficulty === "medium") return drawn(stem, diagram, [p.v ? dyes : missing, rfPart]);
    const moved = rf * p.far;
    return drawn(stem, diagram, [
      rfPart,
      calc("b", "(b)", `The experiment is repeated with the same solvent and paper. This time the solvent moves ${p.far} cm from the start line. Calculate how far dye ${asked} moves.`, { label: "Distance (cm):", answer: reading(Number(moved.toFixed(2)), Math.max(0.2, 0.021 * p.far)), errors: [] }, 2, [`M1 ${fmt(dist)} ÷ ${fmt(p.front)} × ${p.far}`, `A1 ${moved.toFixed(1)} cm`, "Allow a small difference from rounding the Rf value."], `The \\(R_f\\) value stays the same: distance = ${fmt(dist)} ÷ ${fmt(p.front)} × ${p.far} = ${moved.toFixed(1)} cm.`),
      explain("c", "(c)", "Explain why the start line is drawn in pencil, and why it must be above the level of the solvent in the beaker.", BASELINE, 2, "Pencil doesn't dissolve in the solvent, so the line stays in place, but ink would run. The line is above the solvent so that the spots don't dissolve into the solvent in the beaker.")
    ]);
  }
};

// ---------------------------------------------------------------------------
// Rate of reaction with a gas syringe
// ---------------------------------------------------------------------------

const GAS_MAKERS: Array<[solid: string, gas: string]> = [["marble chips", "carbon dioxide"], ["magnesium pieces", "hydrogen"], ["zinc granules", "hydrogen"], ["calcium carbonate lumps", "carbon dioxide"]];
type SyrQ = { g: number; V: number; t: number; v: number };

export const syringeDiagram: Pattern<SyrQ> = {
  pick(rng) {
    return { g: rng.int(0, GAS_MAKERS.length - 1), V: rng.int(5, 18) * 5, t: rng.pick([20, 25, 30, 40, 50, 60]), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [solid, gas] = GAS_MAKERS[p.g];
    const labels = { syringe: "S" };
    const diagram = { svg: renderApparatus(flaskAndSyringe(p.V, 100, labels)), alt: describeFlaskAndSyringe(p.V, 100, labels) };
    const stem = `A student adds ${solid} to dilute hydrochloric acid and collects the ${gas} that forms. ${difficulty === "easy" ? "" : "The reaction hasn't finished. "}The diagram shows the apparatus ${p.t} s after the start.`;
    const read = one(`What volume of ${gas} has been collected?`, "Volume (cm³):", reading(p.V, 1), `B1 ${p.V} cm³`, `The scale is numbered every 20 cm³, with 4 divisions between numbers, so each division is 5 cm³. The front of the plunger is at ${p.V} cm³.`);
    if (difficulty === "easy") {
      const name = pickOne("b", "(b)", "Name the piece of apparatus labelled S.", "gas syringe", [["measuring cylinder", "A measuring cylinder is open at the top. S has a plunger that the gas pushes out."], ["burette", "A burette measures out a liquid through a tap."], ["pipette", "A pipette moves a fixed volume of liquid."]], "The gas pushes the plunger out along the scale: S is a gas syringe.");
      const bung = pickOne("b", "(b)", "Why must the bung be put in the flask as soon as the solid is added?", "to stop gas escaping before it is measured", [["to stop the acid evaporating", "Very little acid evaporates in this time. Think about the gas that is being measured."], ["to keep the flask warm", "The bung doesn't change the temperature much."], ["to speed up the reaction", "The bung doesn't affect the rate."]], "Any gas that escapes before the bung is in place isn't measured, so the volume would be too small.");
      return drawn(stem, diagram, [read, p.v ? bung : name]);
    }
    const rate = p.V / p.t;
    const mean = calc("a", "(a)", `Calculate the mean rate of reaction over the first ${p.t} s, in cm³/s.`, { label: "Mean rate (cm³/s):", answer: reading(Number(rate.toFixed(3)), Math.max(0.01, 1 / p.t)), errors: Math.abs(p.t / p.V - rate) > 0.1 ? [{ match: plain(p.t / p.V, 3), feedback: "Divide the volume of gas by the time." }] : [] }, 2, [`M1 ${p.V} cm³ read from the syringe`, `A1 ${p.V} ÷ ${p.t} = ${s3(rate)} cm³/s`], `The syringe reads ${p.V} cm³. Mean rate = ${p.V} ÷ ${p.t} = ${s3(rate)} cm³/s.`, [{ id: "r", label: "Volume of gas (cm³):", answer: reading(p.V, 1), marks: 1 }]);
    if (difficulty === "medium") return drawn(stem, diagram, [mean, pickOne("b", "(b)", `The student repeats the experiment with the same mass of smaller pieces. How does the volume of ${gas} after ${p.t} s compare?`, "it is larger, because the reaction is faster", [["it is smaller, because the pieces are smaller", "The mass is the same, but smaller pieces have more surface for the acid to reach."], ["it is the same, because the mass is the same", "The final volume may be the same, but at this time the reaction hasn't finished."], ["it is zero, because small pieces don't react", "Smaller pieces react faster."]], "Smaller pieces have a larger surface area, so the reaction is faster and more gas forms in the same time. (The reaction hasn't finished at this time.)")]);
    const why = (["surface", "concentration", "temperature"] as const)[p.v];
    const change = { surface: "using the same mass of smaller pieces", concentration: "using the same volume of more concentrated acid", temperature: "using warmer acid" }[why];
    const words = { surface: "Smaller pieces have a larger surface area, so there are more frequent collisions between the acid particles and the solid.", concentration: "More concentrated acid has more acid particles in the same volume, so there are more frequent collisions.", temperature: "In warmer acid the particles have more kinetic energy, so they collide more often, and more of the collisions have at least the activation energy." }[why];
    return drawn(stem, diagram, [mean, explain("b", "(b)", `The student repeats the experiment, ${change}. The syringe fills more quickly. Explain why, in terms of particles.`, COLLISION[why], COLLISION[why].length, words)]);
  }
};

// ---------------------------------------------------------------------------
// Oxygen in the air: copper heated between two syringes
// ---------------------------------------------------------------------------

const AIR: Array<[number, number]> = [[100, 80], [95, 75], [75, 60], [70, 55], [50, 40], [80, 65]];
type AirQ = { a: number; right: number; v: number };

export const airDiagram: Pattern<AirQ> = {
  pick(rng) {
    return { a: rng.int(0, AIR.length - 1), right: rng.int(0, 3) * 5, v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [start, end] = AIR[p.a];
    const [left, right] = [end - p.right, p.right];
    const diagram = { svg: renderApparatus(copperAndAir(left, right, { copper: "copper" }, 100, false)), alt: describeCopperAndAir(left, right, 100, false) };
    const used = start - end;
    const stem = `A student finds the percentage of oxygen in air. At the start the two gas syringes contain a total of ${start} cm³ of air. The air is passed over hot copper until its volume stops changing. The diagram shows the syringes after the apparatus has cooled.`;
    const total = one("What is the total volume of gas in the two syringes in the diagram?", "Total volume (cm³):", reading(end, 1), `B1 ${end} cm³`, `Each small division is 5 cm³. The syringes read ${left} cm³ and ${right} cm³: ${left} + ${right} = ${end} cm³.`, right ? [{ match: reading(left, 1), feedback: "Add the gas in the right-hand syringe too." }] : []);
    if (difficulty === "easy") {
      const oxygen = pickOne("b", "(b)", "Which gas in the air reacts with the copper?", "oxygen", [["nitrogen", "Nitrogen is unreactive. It is left at the end."], ["argon", "Argon is a noble gas, so it doesn't react."], ["carbon dioxide", "There is very little carbon dioxide in air, and it doesn't react with copper."]], "Copper reacts with oxygen to form copper(II) oxide, so the volume of gas falls.");
      const colour = pickOne("b", "(b)", "What colour change is seen as the copper reacts?", "pink-brown to black", [["pink-brown to blue", "Copper(II) salts in solution are often blue. The solid formed here is copper(II) oxide."], ["black to pink-brown", "That is the reverse change, when copper(II) oxide is reduced."], ["silver to white", "That is what is seen when magnesium burns."]], "Pink-brown copper turns into black copper(II) oxide.");
      return drawn(stem, diagram, [total, [oxygen, colour, one("What volume of oxygen has reacted?", "Oxygen (cm³):", reading(used, 1), `B1 ${used} cm³`, `The volume fell from ${start} cm³ to ${end} cm³, so ${start} − ${end} = ${used} cm³ of oxygen reacted.`, [{ match: reading(end, 1), feedback: "That is the volume left at the end. Subtract it from the volume at the start." }])][p.v]]);
    }
    const pct = (used / start) * 100;
    const percent = calc("a", "(a)", "Use the diagram to calculate the percentage of oxygen in this sample of air.", { label: "Percentage:", answer: reading(Number(pct.toFixed(2)), 1.1), errors: [{ match: plain((end / start) * 100, 3), feedback: "That is the percentage of gas left. Use the volume of oxygen that reacted." }, { match: plain((used / end) * 100, 3), feedback: "Divide by the volume of air at the start." }].filter((e) => Math.abs(e.match.value - pct) > 1.6) }, 3, [`M1 ${left} + ${right} = ${end} cm³ left`, `M2 ${start} − ${end} = ${used} cm³ of oxygen`, `A1 ${used} ÷ ${start} × 100 = ${s3(pct)}%`], `The gas left is ${left} + ${right} = ${end} cm³, so ${start} − ${end} = ${used} cm³ of oxygen reacted. ${used} ÷ ${start} × 100 = ${s3(pct)}%.`, [{ id: "e", label: "Volume of gas left (cm³):", answer: reading(end, 1), marks: 1 }, { id: "u", label: "Volume of oxygen used (cm³):", answer: reading(used, 1), marks: 1 }]);
    const until = pickOne("b", "(b)", "How can the student be sure that all the oxygen has reacted?", "the total volume stays the same when the air is passed over the hot copper again", [["the copper has all turned black", "Then there might be oxygen left over. Copper must be left over at the end."], ["one of the syringes is empty", "The gas can be in either syringe. The total volume is what matters."], ["the apparatus has cooled down", "Cooling is needed for a fair reading, but it doesn't show that the reaction has finished."]], "When there is no oxygen left, passing the gas over the copper makes no more difference to the volume.");
    if (difficulty === "medium") return drawn(stem, diagram, [percent, until]);
    return drawn(stem, diagram, [percent, ...(p.v === 2 ? [until] : []), explain("b", "(b)", "Explain why the volume must be measured after the apparatus has cooled to room temperature.", COOL, 2, "Hot gas has a larger volume. If it was measured hot, the volume of oxygen used would seem too small and the percentage too low."), ...(p.v === 1 ? [pickOne("c", "(c)", "What is the main gas left in the syringes at the end?", "nitrogen", [["oxygen", "The oxygen has reacted with the copper."], ["carbon dioxide", "Air contains only about 0.04% carbon dioxide."], ["hydrogen", "There is almost no hydrogen in air."]], "Air is about 78% nitrogen, which doesn't react with copper.")] : [])]);
  }
};

// ---------------------------------------------------------------------------
// Rusting
// ---------------------------------------------------------------------------

type NailQ = { order: number[]; v: number; w: number; days: number };
const NAILS: Array<{ tube: Omit<Tube, "label">; what: string }> = [
  { tube: { water: true, stopper: false }, what: "water and air" },
  { tube: { water: true, oil: true, stopper: true }, what: "water but no air" },
  { tube: { water: false, drying: true, stopper: true }, what: "air but no water" }
];

export const nailDiagram: Pattern<NailQ> = {
  pick(rng) {
    return { order: rng.shuffle([0, 1, 2]), v: rng.int(0, 2), w: rng.int(0, 1), days: rng.int(4, 9) };
  },
  build(p, difficulty): QuestionContent {
    const names = ["A", "B", "C"];
    const at = (k: number) => names[p.order.indexOf(k)];
    const tubes = p.order.map((k, i) => ({ label: names[i], ...NAILS[k].tube }));
    const why = Object.fromEntries(p.order.map((k, i) => [names[i], `The nail in ${names[i]} has ${NAILS[k].what}.`]));
    const diagram = { svg: renderApparatus(nailTubes(tubes)), alt: describeNailTubes(tubes) };
    const stem = `A student leaves three iron nails in test tubes for ${p.days} days. The water in tube ${at(1)} was boiled to remove dissolved air and then covered with a layer of oil. Tube ${at(2)} contains lumps of a drying agent.`;
    const rusts = letter("In which tube does the nail rust?", at(0), names, why, `Iron needs both water and oxygen to rust. Only ${at(0)} has both.`);
    const oil = pickOne("b", "(b)", `What does the layer of oil in tube ${at(1)} do?`, "it stops oxygen from the air getting into the water", [["it stops the water reaching the nail", "The nail is standing in the water, under the oil."], ["it reacts with the nail", "Oil doesn't react with iron."], ["it dries the air in the tube", "That is the job of a drying agent."]], "The water was boiled to remove dissolved air. The oil keeps more air out.");
    const drying = pickOne("b", "(b)", `What does the drying agent in tube ${at(2)} do?`, "it removes water vapour from the air", [["it removes oxygen from the air", "A drying agent takes in water, not oxygen."], ["it speeds up rusting", "The nail in this tube doesn't rust."], ["it heats the nail", "It is there only to take in water."]], "The drying agent, such as calcium chloride, takes in water vapour, so the nail has air but no water.");
    if (difficulty === "easy") return drawn(stem, diagram, [rusts, p.w ? oil : drying]);
    const needs = p.v % 2
      ? letter("Which tube, compared with the tube where the nail rusts, shows that water is needed for rusting?", at(2), names, why, `${at(2)} has air but no water, and its nail doesn't rust. So water is needed.`)
      : letter("Which tube, compared with the tube where the nail rusts, shows that air is needed for rusting?", at(1), names, why, `${at(1)} has water but no air, and its nail doesn't rust. So air is needed.`);
    const rust = pickOne("c", "(c)", "What is the chemical name for rust?", "hydrated iron(III) oxide", [["iron(II) oxide", "Rust contains iron(III), and it contains water."], ["iron(III) chloride", "Rust forms from iron, oxygen and water. No chlorine is involved."], ["iron(III) sulfate", "Rust forms from iron, oxygen and water. No sulfur is involved."]], "Iron reacts with oxygen and water to form hydrated iron(III) oxide.");
    const third = p.w ? oil : drying;
    if (difficulty === "medium") return drawn(stem, diagram, p.v === 2 ? [rusts, needs, rust] : [rusts, needs, third]);
    const cover = ["painted", "covered with grease", "coated with plastic"][p.v];
    return drawn(stem, diagram, [needs, p.w ? rust : oil, explain("c", "(c)", `Another nail is ${cover} and put in a tube like ${at(0)}. It doesn't rust. Explain why.`, BARRIER, 2, "The coating forms a barrier, which stops water and oxygen reaching the iron.")]);
  }
};

// ---------------------------------------------------------------------------
// Energetics: thermometer readings
// ---------------------------------------------------------------------------

type HeatQ = { a: number; b: number; m: number; n: number; v: number };
const FUEL = ["methanol", "ethanol", "propanol", "butanol", "hexane", "pentanol"];

export const thermometerDiagram: Pattern<HeatQ> = {
  pick(rng) {
    return { a: rng.int(15, 26), b: rng.int(36, 57), m: rng.pick([50, 100, 150, 200]), n: rng.int(10, 30), v: rng.int(0, FUEL.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const scale = (from: number, r: number): Scale => ({ kind: "thermometer", from, to: from + 30, major: 10, minor: 10, reading: r });
    const pair = [{ label: "Start", scale: scale(10, p.a) }, { label: "End", scale: scale(30, p.b) }];
    const diagram = { svg: renderScales(pair), alt: describeScales(pair) };
    const rise = p.b - p.a;
    const fuel = FUEL[p.v];
    const stem = `A student burns ${fuel} under a metal can that holds ${p.m} g of water. The diagram shows part of the thermometer at the start and at the end.`;
    const risePart = calc("a", "(a)", "Calculate the temperature rise of the water.", { label: "Temperature rise (°C):", answer: reading(rise, 0.5), errors: [] }, 2, [`M1 end temperature ${p.b} °C`, `A1 ${p.b} − ${p.a} = ${rise} °C`], `Each small division is 1 °C. The readings are ${p.a} °C and ${p.b} °C, so the rise is ${p.b} − ${p.a} = ${rise} °C.`, [{ id: "e", label: "End temperature (°C):", answer: reading(p.b, 0.25), marks: 1 }]);
    if (difficulty === "easy") return drawn(stem, diagram, [
      one("What is the temperature of the water at the start?", "Temperature (°C):", reading(p.a, 0.25), `B1 ${p.a} °C`, `Each small division is 1 °C, so the reading is ${p.a} °C.`),
      risePart,
      pickOne("c", "(c)", `What does the diagram show about the reaction when ${fuel} burns?`, "it is exothermic", [["it is endothermic", "The water got hotter, so the reaction gave out heat."], ["it neither gives out nor takes in heat", "Compare the two readings."]], "The temperature of the water rises, so the reaction gives out heat: it is exothermic.")
    ]);
    const Q = p.m * 4.2 * rise;
    const heat = calc("a", "(a)", "Use the diagram to work out how much heat energy the water gained, in J. (Q = mcΔT; c for water = 4.2 J/g/°C)", { label: "Q (J):", answer: reading(Number(Q.toFixed(1)), p.m * 4.2 * 0.5), errors: [{ match: plain(Number((p.m * 4.2 * p.b).toFixed(1))), feedback: "ΔT is the temperature rise. Subtract the start temperature." }, { match: plain(Number((4.2 * rise).toFixed(1))), feedback: "Multiply by the mass of the water, in grams." }] }, 3, [`M1 ΔT = ${p.b} − ${p.a} = ${rise} °C`, `M2 ${p.m} × 4.2 × ${rise}`, `A1 ${fmt(Q)} J`], `The rise is ${p.b} − ${p.a} = ${rise} °C. Q = ${p.m} × 4.2 × ${rise} = ${fmt(Q)} J.`, [{ id: "t", label: "Temperature rise (°C):", answer: reading(rise, 0.5), marks: 1 }]);
    const lost = pickOne("b", "(b)", "The heat gained by the water is less than the heat given out by the burning fuel. Why?", "some heat is lost to the surroundings", [["the water boils", `The water only reaches ${p.b} °C.`], ["the thermometer takes in most of the heat", "A thermometer takes in very little heat."], ["burning is endothermic", "Burning gives out heat."]], "Some of the heat warms the air and the can instead of the water.");
    if (difficulty === "medium") return drawn(stem, diagram, [heat, lost]);
    const n = p.n / 1000;
    const kj = Q / 1000;
    const dH = kj / n;
    const tol = (p.m * 4.2 * 0.5) / 1000 / n;
    return drawn(stem, diagram, [heat, calc("b", "(b)", `${fmt(n)} mol of ${fuel} was burned. Calculate the molar enthalpy change, ΔH, in kJ/mol. Include the sign.`, { label: "ΔH (kJ/mol):", answer: reading(-Number(dH.toFixed(1)), Math.max(tol, 0.006 * dH)), errors: [{ match: plain(Number(dH.toFixed(1)), 3), feedback: "Burning gives out heat, so ΔH is negative." }, { match: plain(-Number((Q / n).toFixed(0)), 3), feedback: "Change Q from J to kJ first: divide by 1000." }] }, 3, [`M1 ${fmt(Q)} ÷ 1000 = ${fmt(kj)} kJ`, `M2 ${fmt(kj)} ÷ ${fmt(n)} = ${s3(dH)}`, `A1 −${s3(dH)} kJ/mol (negative sign needed)`], `Q = ${fmt(kj)} kJ. ${fmt(kj)} ÷ ${fmt(n)} = ${s3(dH)}. Heat is given out, so ΔH = −${s3(dH)} kJ/mol.`, [{ id: "k", label: "Q in kJ:", answer: reading(kj, (p.m * 4.2 * 0.5) / 1000), marks: 1 }, { id: "d", label: "Energy per mole without the sign (kJ):", answer: reading(Number(dH.toFixed(1)), Math.max(tol, 0.006 * dH)), marks: 1 }]), lost]);
  }
};

// ---------------------------------------------------------------------------
// Electrolysis (Paper 2)
// ---------------------------------------------------------------------------

const MELTS: Array<[name: string, cation: string, anion: string]> = [["lead(II) bromide", "Pb 2+", "Br-"], ["zinc chloride", "Zn 2+", "Cl-"], ["sodium chloride", "Na+", "Cl-"], ["zinc iodide", "Zn 2+", "I-"], ["sodium bromide", "Na+", "Br-"], ["lead(II) iodide", "Pb 2+", "I-"], ["silver bromide", "Ag+", "Br-"], ["sodium iodide", "Na+", "I-"]];
const half = (ion: string) => HALVES.find((h) => h.ion === ion)!;
const ELEMENT: Record<string, string> = { "Pb 2+": "lead", "Zn 2+": "zinc", "Na+": "sodium", "Ag+": "silver", "Cl-": "chlorine", "Br-": "bromine", "I-": "iodine" };
type CellQ = { m: number; left: number; swap: number; v: number };

export const cellDiagram: Pattern<CellQ> = {
  pick(rng) {
    return { m: rng.int(0, MELTS.length - 1), left: rng.int(0, 1), swap: rng.int(0, 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [name, cat, an] = MELTS[p.m];
    const [pos, neg] = p.swap ? ["X", "Y"] : ["Y", "X"];
    const plusLeft = p.left === 1;
    const [C, A] = [prettyFormula(cat), prettyFormula(an)];
    const diagram = {
      svg: renderApparatus(electrolysisCell({ positive: pos, negative: neg }, { ions: [{ text: C }, { text: A }], positiveOnLeft: plusLeft, heated: true })),
      alt: `Two rods, X and Y, dip into a heated liquid containing ${C} and ${A} ions. ${pos} is joined to the + side of the supply and ${neg} to the − side.`
    };
    const stem = `The diagram shows the electrolysis of molten ${name}. X and Y are the electrodes, made of graphite.`;
    const metal = ELEMENT[cat], non = ELEMENT[an];
    const ion = p.v ? an : cat;
    const to = p.v ? pos : neg;
    const moves = letter(`Which electrode do the ${prettyFormula(ion)} ions move to?`, to, ["X", "Y"], { [p.v ? neg : pos]: "Ions move to the electrode with the opposite charge. Follow the wires to see which electrode is joined to + and which to −." }, `${prettyFormula(ion)} ions are ${p.v ? "negative" : "positive"}, so they move to the ${p.v ? "positive" : "negative"} electrode, ${to}.`);
    const which = p.v ? neg : pos;
    const named = pickById(`What is the name for electrode ${which}?`, p.v ? [["cathode", "cathode"], ["anode", "anode", "The anode is the positive electrode."], ["cation", "cation", "A cation is a positive ion, not an electrode."]] : [["anode", "anode"], ["cathode", "cathode", "The cathode is the negative electrode."], ["anion", "anion", "An anion is a negative ion, not an electrode."]], `${which} is joined to the ${p.v ? "− side, so it is the negative electrode: the cathode" : "+ side, so it is the positive electrode: the anode"}.`);
    if (difficulty === "easy") return drawn(stem, diagram, [named, moves]);
    const product = (l: string) => pickOne("a", "(a)", `What forms at electrode ${l}?`, l === neg ? metal : non, [[l === neg ? non : metal, `${l} is the ${l === neg ? "negative" : "positive"} electrode, so ${l === neg ? "positive" : "negative"} ions go there.`], ["hydrogen", "There is no water here: the compound is molten."], ["oxygen", "There is no water here: the compound is molten."]], `${l} is the ${l === neg ? "negative electrode, so the positive" : "positive electrode, so the negative"} ions go there and form ${l === neg ? metal : non}.`);
    const equation = (h: Half, l: string): QuestionPart => ({
      id: "b", label: "(b)",
      stem: `Write the half-equation for the reaction at electrode ${l}. Use e⁻ for an electron.`,
      boxes: [{ id: "eq", label: "Half-equation:", answer: halfSpec(h) }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["M1 correct species, electrons on the correct side", "M2 balanced (atoms and charge)", halfText(h)],
      explanation: `${l} is the ${h.at}. ${h.at === "cathode" ? "Positive ions gain electrons there" : "Negative ions lose electrons there"}: ${halfText(h)}.`
    });
    if (difficulty === "medium") return drawn(stem, diagram, p.v ? [product(pos), equation(half(cat), neg)] : [product(neg), equation(half(an), pos)]);
    return drawn(stem, diagram, [...(p.v ? [moves, p.m % 2 ? equation(half(cat), neg) : equation(half(an), pos)] : [equation(half(cat), neg), equation(half(an), pos)]), explain("c", "(c)", `No current flows until the ${name} melts. Explain why.`, MOLTEN_WHY, 2, "In the solid the ions are held in fixed positions. When it melts the ions are free to move and carry charge to the electrodes.")]);
  }
};

// ---------------------------------------------------------------------------
// Titration: burette readings (Paper 2)
// ---------------------------------------------------------------------------

type BurQ = { s: number; t: number; c: number; pair: number; v: number };
const PAIRS: Array<[acid: string, alkali: string, acidPer: number, eq: string]> = [
  ["hydrochloric acid", "sodium hydroxide", 1, "HCl + NaOH → NaCl + H₂O"], ["nitric acid", "potassium hydroxide", 1, "HNO₃ + KOH → KNO₃ + H₂O"], ["sulfuric acid", "sodium hydroxide", 0.5, "H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O"], ["sulfuric acid", "potassium hydroxide", 0.5, "H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O"]
];

export const buretteDiagram: Pattern<BurQ> = {
  pick(rng) {
    return { s: rng.int(4, 60) * 5, t: rng.int(370, 560) * 5, c: rng.pick([50, 80, 100, 120, 150, 200]), pair: rng.int(0, PAIRS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const start = p.s / 100, end = (p.s + p.t) / 100, titre = p.t / 100;
    const [acid, alkali, per, eq] = PAIRS[p.pair];
    const window = (r: number): Scale => {
      const from = Math.max(0, Math.floor(r - 0.5));
      return { kind: "burette", from, to: from + 3, major: 1, minor: 10, reading: r };
    };
    const pair = [{ label: "Start", scale: window(start) }, { label: "End", scale: window(end) }];
    const diagram = { svg: renderScales(pair), alt: describeScales(pair) };
    const two = (v: number) => v.toFixed(2);
    const stem = `A student uses ${acid} in a burette to neutralise 25.0 cm³ of ${alkali} solution. The diagram shows part of the burette at the start and at the end.`;
    const how = "The numbers increase downwards and each small division is 0.1 cm³, so a level half way between two divisions ends in 5.";
    const read = (stem2: string, v: number) => one(stem2, "Reading (cm³):", reading(v, 0.03), `B1 ${two(v)} cm³`, `${how} The reading is ${two(v)} cm³.`);
    const titrePart = calc("a", "(a)", "Use the diagram to work out the volume of acid added.", { label: "Volume (cm³):", answer: reading(titre, 0.06), errors: [{ match: reading(end, 0.001), feedback: "That is the end reading. Subtract the start reading." }] }, 2, [`M1 end reading ${two(end)} cm³`, `A1 ${two(titre)} cm³`], `${how} ${two(end)} − ${two(start)} = ${two(titre)} cm³.`, [{ id: "e", label: "End reading (cm³):", answer: reading(end, 0.03), marks: 1 }]);
    if (difficulty === "easy") return drawn(stem, diagram, [read("What is the burette reading at the start?", start), titrePart]);
    const conc = p.c / 1000;
    const nAcid = (conc * titre) / 1000;
    // written in full, so that every line of the working adds up as shown
    const sci = (v: number) => fmt(Number(v.toPrecision(7)));
    const near = (v: number, by = 0.012): NumberSpec => ({ type: "number", value: Number(v.toPrecision(4)), accuracy: { kind: "range", min: v * (1 - by), max: v * (1 + by) } });
    const moles = calc("b", "(b)", `The concentration of the acid is ${fmt(conc)} mol/dm³. Calculate the amount, in moles, of ${acid} added.`, { label: "Amount (mol):", answer: near(nAcid), errors: [{ match: near(nAcid * 1000), feedback: "Change cm³ to dm³ first: divide by 1000." }] }, 2, [`M1 ${fmt(conc)} × ${two(titre)} ÷ 1000`, `A1 ${sci(nAcid)} mol`], `${two(titre)} cm³ = ${two(titre)} ÷ 1000 dm³. Amount = ${fmt(conc)} × ${two(titre)} ÷ 1000 = ${sci(nAcid)} mol.`);
    if (difficulty === "medium") return drawn(stem, diagram, [titrePart, moles]);
    const nAlk = nAcid / per;
    const cAlk = nAlk / 0.025;
    return drawn(`${stem} The equation for the reaction is ${eq}.`, diagram, [
      titrePart,
      moles,
      calc("c", "(c)", `Calculate the concentration of the ${alkali} solution in mol/dm³.`, { label: "Concentration (mol/dm³):", answer: near(cAlk), errors: per === 0.5 ? [{ match: near(nAcid / 0.025), feedback: `Use the equation: 1 mol of ${acid} reacts with 2 mol of ${alkali}.` }] : [] }, 2, [`M1 moles of ${alkali} = ${sci(nAlk)}`, `A1 ${sci(nAlk)} ÷ 0.025 = ${s3(cAlk)} mol/dm³`], `${per === 0.5 ? `1 mol of the acid reacts with 2 mol of ${alkali}: 2 × ${sci(nAcid)} = ${sci(nAlk)} mol.` : `The acid and alkali react one to one, so there are ${sci(nAlk)} mol of ${alkali}.`} In 25.0 cm³ (0.025 dm³): ${sci(nAlk)} ÷ 0.025 = ${s3(cAlk)} mol/dm³.`, [{ id: "n", label: `Moles of ${alkali}:`, answer: near(nAlk), marks: 1 }])
    ]);
  }
};

// ---------------------------------------------------------------------------
// Crude oil: the fractionating column
// ---------------------------------------------------------------------------

const FRACTIONS: Array<[name: string, use: string]> = [["refinery gases", "bottled gas for heating and cooking"], ["gasoline", "petrol for cars"], ["kerosene", "fuel for aircraft"], ["diesel", "fuel for lorries and buses"], ["fuel oil", "fuel for ships"], ["bitumen", "surfacing roads"]];
type ColQ = { letters: number[]; k: number; j: number; v: number };

export const columnDiagram: Pattern<ColQ> = {
  pick(rng) {
    const [k, j] = rng.shuffle([1, 2, 3, 4]);
    return { letters: rng.shuffle([0, 1, 2, 3, 4, 5]), k, j, v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const L = p.letters.map((i) => "PQRSTU"[i]);
    const names = [...L].sort();
    const where = ["the top of the column", "the second outlet from the top", "the third outlet from the top", "the fourth outlet from the top", "the fifth outlet from the top", "the bottom of the column"];
    const why = Object.fromEntries(L.map((l, i) => [l, `${l} is ${where[i]}, where ${FRACTIONS[i][0]} ${i === 0 ? "are" : "is"} collected.`]));
    const diagram = { svg: renderApparatus(fractionatingColumn(L, "hot crude oil")), alt: `A tall column with hot crude oil entering near the bottom and six outlets. From top to bottom they are ${L.join(", ")}.` };
    const stem = "The diagram shows a fractionating column used to separate crude oil. The six fractions collected are refinery gases, gasoline, kerosene, diesel, fuel oil and bitumen.";
    const order = "From top to bottom the fractions are refinery gases, gasoline, kerosene, diesel, fuel oil and bitumen.";
    const find = (k: number) => letter(`From which outlet ${k === 0 ? "are" : "is"} ${FRACTIONS[k][0]} collected?`, L[k], names, why, order);
    const ends: Array<[string, number, string]> = [["Which outlet is at the hottest part of the column?", 5, "The column is hottest at the bottom, where the crude oil is heated."], ["Which outlet gives the fraction with the smallest molecules?", 0, "Small molecules have low boiling points, so they stay as gases right to the top."], ["Which outlet gives the most viscous fraction?", 5, "Bitumen has the longest molecules, so it is the most viscous. It is collected at the bottom."]];
    const extreme = (i: number) => letter(ends[i][0], L[ends[i][1]], names, Object.fromEntries(L.map((l, n) => [l, `${l} is ${where[n]}.`])), ends[i][2]);
    if (difficulty === "easy") return drawn(stem, diagram, [find(p.k), extreme(p.v)]);
    const use = pickOne("b", "(b)", `What is the fraction from ${L[p.j]} used for?`, FRACTIONS[p.j][1], [p.k, p.j === 1 ? 5 : p.j - 1, 5, 0].filter((n, i, all) => n !== p.j && all.indexOf(n) === i).slice(0, 3).map((n) => [FRACTIONS[n][1], `That is a use of ${FRACTIONS[n][0]}, from ${L[n]}.`] as [string, string]), `${L[p.j]} gives ${FRACTIONS[p.j][0]}: ${FRACTIONS[p.j][1]}.`);
    const [hi, lo] = [Math.min(p.k, p.j), Math.max(p.k, p.j)];
    const compare = pickOne("c", "(c)", `How does the fraction from ${L[lo]} compare with the fraction from ${L[hi]}?`, "it has a higher boiling point and is darker", [["it has a lower boiling point and is darker", "Boiling points increase down the column."], ["it has a higher boiling point and is lighter in colour", "Fractions get darker down the column."], ["it has a lower boiling point and is lighter in colour", "Both change the other way: boiling points increase and colours get darker down the column."]], `${L[lo]} is lower down the column than ${L[hi]}. Lower fractions have longer molecules, higher boiling points and darker colours.`);
    if (difficulty === "medium") return drawn(stem, diagram, p.v === 0 ? [find(p.k), use] : p.v === 1 ? [use, compare] : [find(p.k), compare]);
    return drawn(stem, diagram, [p.v === 0 ? use : compare, explain("b", "(b)", "Explain how the column separates crude oil into fractions.", COLUMN, 3, "The crude oil is heated until it vaporises. The column is hot at the bottom and cooler at the top. The vapours rise and condense at different heights depending on their boiling points, so fractions with low boiling points are collected near the top.")]);
  }
};
