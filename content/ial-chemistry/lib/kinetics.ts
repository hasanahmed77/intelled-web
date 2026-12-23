// Kinetics I (pattern catalogue: content/ial-chemistry/analysis/patterns/kinetics-introduction.md).
// Spec 2H, Unit 2. Sketches are asked as a choice of descriptions (drawing answers: M-9).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { calc, explain, fmt, perr, pickOne, plain, type Pattern, type Point, sgf } from "./common";

const near = (v: number, rel: number) => ({ ...plain(v), accuracy: { kind: "range" as const, min: Math.min(v * (1 - rel), v * (1 + rel)), max: Math.max(v * (1 - rel), v * (1 + rel)) } });
const CONTEXTS = [
  { what: "magnesium ribbon reacts with excess hydrochloric acid", gas: "hydrogen" },
  { what: "marble chips react with excess hydrochloric acid", gas: "carbon dioxide" },
  { what: "hydrogen peroxide decomposes with a manganese(IV) oxide catalyst", gas: "oxygen" },
  { what: "zinc granules react with excess sulfuric acid", gas: "hydrogen" }
];

// ---------------------------------------------------------------------------
// KI1 · Rates from graphs
// ---------------------------------------------------------------------------

type Change = { change: string; right: string; why: string; whyWrong: Array<[string, string]> };
const CHANGES: Change[] = [
  { change: "the same mass of magnesium is used as powder instead of ribbon", right: "steeper at the start, same final volume", why: "the powder has a larger surface area, so more frequent collisions; the amount of magnesium is the same", whyWrong: [["the powder has more energy", "Surface area changes the collision frequency, not the energy."], ["the powder makes more gas", "The same amount of magnesium gives the same volume."]] },
  { change: "the acid is half as concentrated (still in excess)", right: "less steep at the start, same final volume", why: "fewer acid particles per unit volume, so fewer collisions per second; the magnesium still all reacts", whyWrong: [["less magnesium reacts", "The acid is still in excess, so all the magnesium reacts."], ["the activation energy is higher", "Concentration doesn't change Ea."]] },
  { change: "the reaction is done at a higher temperature", right: "steeper at the start, same final volume", why: "more particles have energy at least Ea and collide more often; the amount of magnesium is the same", whyWrong: [["the activation energy is lower", "Temperature doesn't change Ea."], ["more gas is made at a higher temperature", "The same amount of magnesium gives the same amount of gas (volumes measured at the same temperature)."]] },
  { change: "twice the mass of magnesium ribbon is used (acid still in excess)", right: "steeper at the start, twice the final volume", why: "more magnesium surface to collide with, and twice the amount of magnesium gives twice the gas", whyWrong: [["the acid is used up sooner", "The acid is still in excess."], ["the concentration of the acid is higher", "The acid is unchanged."]] },
  { change: "a larger volume of the same acid is used (acid still in excess)", right: "the same curve", why: "the concentration and the amount of magnesium are unchanged", whyWrong: [["there are more acid particles in total", "Rate depends on concentration, not total volume."], ["the acid is diluted", "The same acid is used, so its concentration is the same."]] }
];
const SHAPES = ["steeper at the start, same final volume", "less steep at the start, same final volume", "steeper at the start, twice the final volume", "the same curve", "less steep at the start, smaller final volume"];

type KI1 = { c: number; v: number; t: number; x1: number; slope: number; conc: number; ch: number };

export const ki1: Pattern<KI1> = {
  pick(rng) {
    return { c: rng.int(0, CONTEXTS.length - 1), v: rng.int(20, 90), t: rng.pick([20, 25, 30, 40, 50, 60]), x1: rng.pick([10, 20, 30, 40]), slope: rng.int(15, 90) / 100, conc: rng.int(0, 1), ch: rng.int(0, CHANGES.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const C = CONTEXTS[p.c];
    if (difficulty === "easy") {
      const rate = p.v / p.t;
      return {
        stem: `When ${C.what}, ${C.gas} is collected in a gas syringe. For the first ${p.t} s the volume rises steadily, reaching ${p.v} cm\\(^3\\).`,
        parts: [
          calc("a", "(a)", "Calculate the rate of reaction over this time, in cm\\(^3\\) s\\(^{-1}\\). Give your answer to three significant figures.", { label: "Rate / cm\\(^3\\) s\\(^{-1}\\):", answer: plain(rate, 3), errors: perr(rate, [[p.t / p.v, "Rate = volume ÷ time."]]) }, 1, [`B1 ${p.v} ÷ ${p.t} = ${sgf(rate, 3)}`], `Rate = change in volume ÷ time = ${p.v} ÷ ${p.t} = ${sgf(rate, 3)} cm³ s⁻¹.`),
          pickOne("b", "(b)", "Later, the rate slows down. Why?", "the reactant concentration falls, so there are fewer collisions per second", [["the activation energy increases", "Ea doesn't change during a reaction."], ["the product slows the reaction down", "It is the falling reactant concentration."], ["the particles lose energy", "The temperature is constant."]], "As reactant is used up its concentration falls, so collisions (and successful ones) happen less often.")
        ]
      };
    }
    if (difficulty === "medium") {
      const x2 = p.x1 + 40;
      if (p.conc === 0) {
        const y1 = Math.round(p.v * 0.3);
        const y2 = y1 + Math.round(p.slope * 40 * 10) / 10;
        const rate = (y2 - y1) / 40;
        return {
          stem: `When ${C.what}, the volume of ${C.gas} is plotted against time. A tangent to the curve at ${p.x1 + 20} s passes through (${p.x1} s, ${y1} cm\\(^3\\)) and (${x2} s, ${y2} cm\\(^3\\)).`,
          parts: [calc("a", "(a)", `Calculate the rate of reaction at ${p.x1 + 20} s, in cm\\(^3\\) s\\(^{-1}\\). Give your answer to three significant figures.`, { label: "Rate / cm\\(^3\\) s\\(^{-1}\\):", answer: near(rate, 0.01), errors: perr(rate, [[y2 / x2, "Use the gradient of the tangent, not volume ÷ time from the origin."]]) }, 2, [`M1 gradient = (${y2} − ${y1}) ÷ (${x2} − ${p.x1})`, `A1 ${sgf(rate, 3)} cm³ s⁻¹`], `Rate = gradient of the tangent = (${y2} − ${y1}) ÷ (${x2} − ${p.x1}) = ${sgf(rate, 3)} cm³ s⁻¹.`, [{ id: "w", label: "Change in volume / cm³:", answer: near(y2 - y1, 0.001), marks: 1 }]), pickOne("b", "(b)", "Why is a tangent used to find the rate at a particular time?", "the rate keeps changing, and the tangent's gradient gives the rate at that instant", [["the curve is a straight line", "The curve isn't straight; that's why a tangent is needed."], ["a tangent gives the average rate over the whole reaction", "That is total change ÷ total time."], ["it shows the final volume", "The final volume is where the curve levels off."]], "The gradient of the curve changes; the tangent gives its gradient at one instant.")]
        };
      }
      const y1 = Number((0.5 + p.slope).toFixed(2));
      const drop = Number((p.slope * 0.6).toFixed(3));
      const y2 = Number((y1 - drop).toFixed(3));
      const rate = drop / 40;
      return {
        stem: `The concentration of a reactant is plotted against time. A tangent at ${p.x1 + 20} s passes through (${p.x1} s, ${y1} mol dm\\(^{-3}\\)) and (${x2} s, ${y2} mol dm\\(^{-3}\\)).`,
        parts: [calc("a", "(a)", `Calculate the rate at which the reactant is used up at ${p.x1 + 20} s, in mol dm\\(^{-3}\\) s\\(^{-1}\\). Give your answer to three significant figures.`, { label: "Rate / mol dm\\(^{-3}\\) s\\(^{-1}\\):", answer: near(rate, 0.01), errors: perr(rate, [[-rate, "The rate of use is positive: the concentration falls."]]) }, 2, [`M1 gradient = (${y2} − ${y1}) ÷ (${x2} − ${p.x1})`, `A1 ${sgf(rate, 3)} mol dm⁻³ s⁻¹`], `Gradient = (${y2} − ${y1}) ÷ 40 = −${sgf(rate, 3)}, so the reactant is used at ${sgf(rate, 3)} mol dm⁻³ s⁻¹.`, [{ id: "w", label: "Change in concentration / mol dm\\(^{-3}\\):", answer: near(drop, 0.001), marks: 1 }]), pickOne("b", "(b)", "What are the units of rate here?", "mol dm⁻³ s⁻¹", [["mol dm⁻³", "That is concentration."], ["s⁻¹", "Rate is concentration per unit time."], ["mol s", "Rate is concentration change ÷ time."]], "Rate = change in concentration ÷ time: mol dm⁻³ s⁻¹.")]
      };
    }
    const X = CHANGES[p.ch];
    return {
      stem: "Magnesium ribbon reacts with excess hydrochloric acid and the volume of hydrogen is plotted against time. The experiment is repeated, but " + X.change + ".",
      parts: [
        pickOne("a", "(a)", "How does the new curve compare with the original?", X.right, SHAPES.filter((s) => s !== X.right).slice(0, 3).map((s) => [s, `${X.right[0].toUpperCase() + X.right.slice(1)}: ${X.why}.`] as [string, string]), `${X.right[0].toUpperCase() + X.right.slice(1)}: ${X.why}.`),
        pickOne("b", "(b)", "Which explains this?", X.why, X.whyWrong, `${X.why[0].toUpperCase() + X.why.slice(1)}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// KI2 · Maxwell–Boltzmann distributions and catalysts
// ---------------------------------------------------------------------------

const MB_FACTS: Array<[string, string, Array<[string, string]>, string]> = [
  ["What does the peak of a Maxwell–Boltzmann distribution show?", "the most probable energy of the molecules", [["the mean energy of the molecules", "The mean is a little to the right of the peak."], ["the activation energy", "Ea is marked separately, to the right."], ["the maximum energy any molecule can have", "The curve never meets the energy axis."]], "The peak is the most probable (most common) energy."],
  ["What does the total area under the curve represent?", "the total number of molecules", [["the total energy of the molecules", "The area counts molecules, not energy."], ["the number of molecules with energy above Ea", "That is only the area to the right of Ea."], ["the activation energy", "Ea is an energy, marked on the axis."]], "Area under the curve = total number of molecules."],
  ["Why does the curve start at the origin?", "no molecules have zero energy", [["all molecules start with zero energy", "Molecules are always moving."], ["the activation energy is zero", "Ea is not shown by the origin."], ["the temperature is zero", "The curve is for a fixed temperature above 0 K."]], "No molecules are stationary, so there are none with zero energy."],
  ["Why does the curve never touch the energy axis at high energy?", "there is no maximum energy a molecule can have", [["all molecules have the same high energy", "Energies are spread out."], ["molecules at high energy react immediately", "The curve shows energies, not reactions."], ["the activation energy is infinite", "Ea is a fixed value."]], "A few molecules have very high energies; there's no upper limit."],
  ["Which molecules can react when they collide?", "those with energy greater than or equal to the activation energy", [["only those at the most probable energy", "Any molecule with at least Ea can react."], ["all molecules", "Most collisions don't have enough energy."], ["those with less energy than the activation energy", "They don't have enough energy to react."]], "Only collisions with energy at least Ea (and the right orientation) lead to reaction."]
];
const TEMP_POINTS: Point[] = [
  { id: "ea", text: "A greater proportion of molecules have energy greater than or equal to the activation energy", accept: [["more molecules|more particles|more of the molecules|more of the particles|more collisions|greater proportion|higher proportion|larger proportion|bigger proportion|greater fraction|higher fraction|larger fraction|greater number|larger number|higher number|greater percentage|higher percentage|proportion of molecules increase*|proportion of particles increase*|number of molecules increase*|number of particles increase*|increase* the number of molecules|increase* the number of particles|increase* the proportion", "activation energy|ea|minimum energy|enough energy|energy needed|energy required|energy to react"]], reject: [["less than the activation energy|lower than the activation energy|below the activation energy|less energy than the activation energy|energy less than the activation|fewer molecules|fewer particles|smaller proportion|lower proportion|less than ea|below ea"]] },
  { id: "coll", text: "So there are more frequent successful collisions", accept: [["collision*|collide*", "successful|effective|frequent*|more often|per second|per unit time|frequency"]], reject: [["less frequent*|fewer collision*|less often|fewer successful|less successful|collisions decrease*|fewer frequent"]] }
];
const CAT_POINTS: Point[] = [
  { id: "route", text: "A catalyst provides an alternative reaction route with a lower activation energy", accept: [["route|pathway|mechanism|path", "lower|smaller|less|reduc*"], ["lower*|reduc*|decreas*", "activation energy|ea"]], reject: [["gives the molecules more energy|gives the particles more energy|gives molecules more energy|gives particles more energy|increases the energy of the|increases the kinetic energy"]] },
  { id: "more", text: "So more molecules have energy greater than or equal to the activation energy, giving more frequent successful collisions", accept: [["more molecules|more particles|more of the molecules|more of the particles|more collisions|greater proportion|higher proportion|larger proportion|bigger proportion|greater fraction|higher fraction|larger fraction|greater number|larger number|higher number|greater percentage|higher percentage|proportion of molecules increase*|proportion of particles increase*|number of molecules increase*|number of particles increase*|increase* the number of molecules|increase* the number of particles|increase* the proportion", "activation energy|ea|minimum energy|enough energy|energy needed|energy required|energy to react"], ["more successful|more effective|more frequent successful|more frequent effective|more of the collisions|more collisions are successful|more collisions succeed|greater proportion of collisions|higher proportion of collisions|larger proportion of collisions|successful collisions are more frequent|successful collisions more often|more often successful|successful collision* increase*|increase* the number of successful|increase* the frequency of successful|higher frequency of successful|greater frequency of successful"]], reject: [["less than the activation energy|lower than the activation energy|below the activation energy|less energy than the activation energy|energy less than the activation|fewer molecules|fewer particles|smaller proportion|lower proportion|less than ea|below ea"], ["less frequent*|fewer collision*|less often|fewer successful|less successful|collisions decrease*|fewer frequent"]] }
];
const HIGH_T = [
  pickOne("b", "(b)", "How does the curve at the higher temperature compare with the original?", "the peak is lower and moves to higher energy; the area is the same", [["the peak is higher and moves to higher energy", "The same number of molecules spread over more energies: the peak is lower."], ["the peak is lower and moves to lower energy", "The average energy rises: the peak moves right."], ["the curve is the same shape but the area is larger", "The number of molecules doesn't change, so the area is the same."]], "At a higher temperature the distribution flattens and shifts right; the area (number of molecules) is unchanged."),
  pickOne("b", "(b)", "Why does a small rise in temperature make a large difference to the rate?", "the proportion of molecules with energy at least Ea increases a lot, though the mean energy rises only a little", [["the activation energy falls a lot", "Temperature doesn't change Ea."], ["every collision becomes successful", "Only collisions with enough energy succeed."], ["the number of molecules increases", "The number of molecules is the same."]], "The area beyond Ea grows by a large factor even for a small temperature rise."),
  pickOne("b", "(b)", "Which quantity does NOT change when the temperature rises?", "the activation energy", [["the most probable energy", "It increases: the peak moves right."], ["the number of molecules with energy above Ea", "This increases."], ["the frequency of collisions", "Molecules move faster, so they collide more often."]], "Ea is a property of the reaction route; temperature doesn't change it.")
];
const CAT_EXTRA: QuestionPart[] = [
  pickOne("b", "(b)", "A catalysed reaction goes through an intermediate. What does its enthalpy profile look like?", "two humps, both lower than the single uncatalysed hump, with the intermediate in the dip between them", [["one higher hump than the uncatalysed reaction", "A catalyst lowers the activation energy."], ["two humps, with the products at a different level from the uncatalysed reaction", "A catalyst doesn't change ΔH: the products are at the same level."], ["a single hump with no activation energy", "There is always an activation energy."]], "A two-step catalysed route has two transition states (humps) and an intermediate between them; reactants and products are at the same levels as before."),
  pickOne("b", "(b)", "What effect does a catalyst have on ΔH for a reaction?", "none: ΔH is the same", [["it makes ΔH more negative", "Reactant and product enthalpies don't change."], ["it makes ΔH less negative", "ΔH depends only on reactants and products."], ["it makes ΔH zero", "ΔH is unchanged."]], "A catalyst changes the route, not the start and end points, so ΔH is unchanged."),
  pickOne("b", "(b)", "Why are catalysts important in industry?", "reactions can run at lower temperatures, saving energy and cost", [["they increase the yield at equilibrium", "Catalysts don't change the position of equilibrium."], ["they are used up, so they are cheap to replace", "Catalysts are not used up."], ["they make reactions more exothermic", "ΔH is unchanged."]], "A lower Ea lets reactions run fast enough at lower temperatures, cutting energy use and CO₂ emissions.")
];
const GASES = ["nitrogen", "argon", "a mixture of hydrogen and iodine", "oxygen", "a mixture of nitrogen and hydrogen"];

type KI2 = { f: number[]; h: number; g: number; t1: number; c: number };

export const ki2: Pattern<KI2> = {
  pick(rng) {
    return { f: rng.shuffle(MB_FACTS.map((_, i) => i)), h: rng.int(0, HIGH_T.length - 1), g: rng.int(0, GASES.length - 1), t1: rng.pick([300, 320, 350, 400, 450]), c: rng.int(0, CAT_EXTRA.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const one = (k: number, id: string, label: string) => pickOne(id, label, MB_FACTS[k][0], MB_FACTS[k][1], MB_FACTS[k][2], MB_FACTS[k][3]);
      return { stem: `Consider the Maxwell–Boltzmann distribution of molecular energies for a sample of ${GASES[p.g]} at constant temperature.`, parts: [one(p.f[0], "a", "(a)"), one(p.f[1], "b", "(b)")] };
    }
    if (difficulty === "medium") {
      return {
        stem: `A sample of ${GASES[p.g]} is heated from ${p.t1} K to ${p.t1 + 10} K.`,
        parts: [explain("a", "(a)", "Use ideas about the distribution of molecular energies to explain why the rate of reaction increases.", TEMP_POINTS, 2, "A greater proportion of molecules have energy greater than or equal to the activation energy. So there are more frequent successful collisions."), HIGH_T[p.h]]
      };
    }
    return {
      stem: `A catalyst is added to ${GASES[p.g]} at ${p.t1} K.`,
      parts: [explain("a", "(a)", "Explain how a catalyst increases the rate of reaction.", CAT_POINTS, 2, "A catalyst provides an alternative reaction route with a lower activation energy. So more molecules have energy greater than or equal to the activation energy, giving more frequent successful collisions."), CAT_EXTRA[p.c]]
    };
  }
};
