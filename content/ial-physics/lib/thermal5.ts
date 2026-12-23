// Thermal energy and ideal gases (pattern catalogues: content/ial-physics/analysis/patterns/thermal-energy.md, ideal-gases.md). Unit 5, spec 5A and 5B.
import type { QuestionContent } from "@/features/content/template";
import { An, K_BOLTZMANN, an, calc, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sf, sig, tied, type Pattern, type Point } from "./common";

const J = ["J"];
const JKG = ["J kg⁻¹", "J/kg"];
const JKGK = ["J kg⁻¹ K⁻¹", "J kg⁻¹ °C⁻¹", "J/(kg K)", "J/kg/K"];
const N_A = 6.02e23;

// ---------------------------------------------------------------------------
// TE1 · Specific heat capacity
// ---------------------------------------------------------------------------

const LIQUIDS = [
  { name: "water", c: 4180, rho: 1000 },
  { name: "cooking oil", c: 1970, rho: 920 },
  { name: "ethanol", c: 2440, rho: 790 },
  { name: "engine coolant", c: 3500, rho: 1070 }
];

type TE1 = { k: number; j: number; m: number; dT: number; V: number; flow: number };

export const te1: Pattern<TE1> = {
  pick(rng) {
    return { k: rng.int(0, LIQUIDS.length - 1), j: rng.int(0, LIQUIDS.length - 1), m: rng.int(15, 90) * 10, dT: rng.int(8, 65), V: rng.int(2, 20) * 50, flow: rng.int(2, 12) };
  },
  accept: (p) => p.j !== p.k,
  build(p, difficulty): QuestionContent {
    const L = LIQUIDS[p.k];
    if (difficulty === "easy") {
      const m = p.m / 1000;
      const E = m * L.c * p.dT;
      return {
        stem: `${fmt(p.m)} g of ${L.name} is heated from 20 °C to ${20 + p.dT} °C. Specific heat capacity of ${L.name} = ${fmt(L.c)} J kg⁻¹ K⁻¹.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the energy transferred to the liquid.", { label: "Energy:", answer: qty(E, J, { sf: 2 }), errors: errors(E, J, [[p.m * L.c * p.dT, "Change grams to kg."], [m * L.c * (20 + p.dT), "Use the temperature change, not the final temperature."]]) }, 2, ["M1 ΔE = mcΔθ", `A1 ${pr(E, 2)} J`], `ΔE = ${m} × ${fmt(L.c)} × ${p.dT} = ${pr(E, 3)} J.`),
          pickOne("b", "(b)", "Why is the temperature change the same in kelvin and in degrees Celsius?", "One kelvin is the same size as one degree Celsius", [["The two scales start at the same point", "0 K is −273 °C: the starting points differ, but the steps are the same size."], ["Water boils at 100 on both scales", "Water boils at 373 K."]], "The scales have the same size of degree, so a change of 1 K is a change of 1 °C.")
        ])
      };
    }
    if (difficulty === "medium") {
      const m = (p.V / 1e6) * L.rho;
      const E = m * L.c * p.dT;
      return {
        stem: `An immersion heater warms ${p.V} cm³ of ${L.name} (density ${L.rho} kg m⁻³, specific heat capacity ${fmt(L.c)} J kg⁻¹ K⁻¹) by ${p.dT} K.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the mass of the liquid.", { label: "Mass:", answer: qty(m, ["kg"], { sf: 2 }), errors: errors(m, ["kg"], [[p.V * L.rho, "Change cm³ to m³ (× 10⁻⁶)."], [p.V / 1e6 / L.rho, "m = ρV."]]) }, 1, [`B1 ${pr(m, 2)} kg`], `m = ρV = ${L.rho} × ${sf(p.V / 1e6, 2)} = ${pr(m, 3)} kg.`),
          calc("b", "(b)", "Calculate the energy needed.", { label: "Energy:", answer: qty(E, J, { sf: 2 }), errors: errors(E, J, [[p.V * L.c * p.dT, "Use the mass, not the volume."]]) }, 2, ["M1 ΔE = mcΔθ", `A1 ${pr(E, 2)} J`], `ΔE = ${pr(m, 4)} × ${fmt(L.c)} × ${p.dT} = ${pr(E, 3)} J.`)
        ])
      };
    }
    // hard: coolant flow rate gives power
    const flowKg = p.flow / 10; // kg s⁻¹
    const P = flowKg * L.c * p.dT;
    const L2 = LIQUIDS[p.j];
    const dT2 = (L.c * p.dT) / L2.c;
    return {
      stem: `In a cooling system, ${fmt(flowKg)} kg of ${L.name} flows through a hot engine every second and leaves ${p.dT} K hotter than it entered. Specific heat capacity of ${L.name} = ${fmt(L.c)} J kg⁻¹ K⁻¹.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the rate at which the liquid removes energy from the engine.", { label: "Power:", answer: qty(P, ["W"], { sf: 2 }), errors: errors(P, ["W"], [[L.c * p.dT, "Multiply by the mass flowing each second."]]) }, 2, ["M1 P = (Δm/Δt) c Δθ", `A1 ${pr(P, 2)} W`], `P = ${fmt(flowKg)} × ${fmt(L.c)} × ${p.dT} = ${pr(P, 3)} W.`),
        calc("b", "(b)", `The same mass of ${L2.name} (${fmt(L2.c)} J kg⁻¹ K⁻¹) flows instead, removing the same power. Calculate its temperature rise.`, { label: "Temperature rise:", answer: qty(dT2, ["K", "°C"], { sf: 2 }), errors: errors(dT2, ["K", "°C"], [[(L2.c * p.dT) / L.c, "Δθ = P ÷ ((Δm/Δt) c): a smaller c means a bigger rise."]]) }, 2, ["M1 Δθ ∝ 1/c", `A1 ${pr(dT2, 2)} K`], `Δθ = ${pr(P, 3)} ÷ (${fmt(flowKg)} × ${fmt(L2.c)}) = ${pr(dT2, 3)} K.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// TE2 · Specific latent heat
// ---------------------------------------------------------------------------

type TE2 = { m: number; P: number; t: number; mc: number; me: number; k: number };

export const te2: Pattern<TE2> = {
  pick(rng) {
    return { m: rng.int(5, 60) * 10, P: rng.int(3, 12) * 10, t: rng.int(20, 60) * 10, mc: rng.int(5, 20), me: rng.int(40, 90), k: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const Lf = 3.34e5;
    const Lv = 2.26e6;
    if (difficulty === "easy") {
      const L = p.k === 0 ? Lf : Lv;
      const m = p.m / 1000;
      const E = m * L;
      const what = p.k === 0 ? `melt ${fmt(p.m)} g of ice at 0 °C` : `boil away ${fmt(p.m)} g of water at 100 °C`;
      return {
        stem: `Specific latent heat of fusion of ice = ${sf(Lf, 3)} J kg⁻¹; specific latent heat of vaporisation of water = ${sf(Lv, 3)} J kg⁻¹.`,
        parts: lettered([
          calc("a", "(a)", `Calculate the energy needed to ${what}.`, { label: "Energy:", answer: qty(E, J, { sf: 2 }), errors: errors(E, J, [[p.m * L, "Change grams to kg."], [m * (p.k === 0 ? Lv : Lf), "Use the latent heat for this change of state."]]) }, 2, ["M1 ΔE = LΔm", `A1 ${pr(E, 2)} J`], `ΔE = ${m} × ${sf(L, 3)} = ${pr(E, 3)} J.`),
          pickOne("b", "(b)", "Why does the temperature stay constant while the substance changes state?", "The energy breaks bonds between molecules (raising their potential energy), not their kinetic energy", [["The energy is lost to the surroundings", "The energy goes into the substance, but into potential energy."], ["The molecules stop moving while the bonds break", "The molecules keep their kinetic energy; it just doesn't rise."]], "During a change of state the energy increases the molecules' potential energy, not their mean kinetic energy, so the temperature is constant.")
        ])
      };
    }
    if (difficulty === "medium") {
      const m = p.m / 1000;
      const c = 2100;
      const dT = p.mc;
      const E1 = m * c * dT;
      const E2 = m * Lf;
      return {
        stem: `${fmt(p.m)} g of ice at −${dT} °C is warmed to 0 °C and then melted. Specific heat capacity of ice = 2100 J kg⁻¹ K⁻¹; specific latent heat of fusion of ice = ${sf(Lf, 3)} J kg⁻¹.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the total energy needed.", { label: "Energy:", answer: qty(E1 + E2, J, { sf: 2 }), errors: errors(E1 + E2, J, [[E2, "Add the energy to warm the ice to 0 °C first."], [E1, "Add the energy to melt the ice."]]) }, 3, ["M1 mcΔθ", "M1 mL", `A1 ${pr(E1 + E2, 2)} J`], `Warming: ${m} × 2100 × ${dT} = ${pr(E1, 3)} J. Melting: ${m} × ${sf(Lf, 3)} = ${pr(E2, 3)} J. Total ${pr(E1 + E2, 3)} J.`)
        ])
      };
    }
    // heater in ice funnel with a control funnel
    const E = p.P * p.t;
    const dm = (p.me - p.mc) / 1000;
    const L = E / dm;
    return {
      stem: `To find the specific latent heat of fusion of ice, ${an(p.P)} ${p.P} W heater is placed in a funnel of crushed ice for ${p.t} s; ${p.me} g of water drips out. An identical funnel of ice with no heater (a control) drips ${p.mc} g in the same time.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the specific latent heat of fusion from these results.", { label: "Latent heat:", answer: qty(L, JKG, { sf: 2 }), errors: errors(L, JKG, [[E / (p.me / 1000), "Subtract the control: only the extra melting is due to the heater."], [E / (p.me - p.mc), "Change grams to kg."]]) }, 3, ["M1 E = Pt", "M1 Δm = heater − control", `A1 ${pr(L, 2)} J kg⁻¹`], `E = ${p.P} × ${p.t} = ${fmt(E)} J. Mass melted by the heater = ${p.me} − ${p.mc} = ${p.me - p.mc} g. L = ${fmt(E)} ÷ ${fmt(dm)} = ${pr(L, 3)} J kg⁻¹.`),
        pickOne("b", "(b)", "Why is the control funnel used?", "To find how much ice melts from the room's energy, so it can be subtracted", [["To check the heater's power", "The control has no heater."], ["To keep the ice at 0 °C", "Both funnels are at 0 °C; the control measures melting not caused by the heater."]], "Some ice melts anyway from the surroundings; the control measures that, so only the heater's melting is used."),
        pickOne("c", "(c)", "Why is the value found likely to be higher than the true value?", "Some of the heater's energy is lost to the surroundings rather than melting ice", [["The control funnel melts too much ice", "That is already subtracted."], ["The heater gives out more energy than its power rating", "Energy losses, not extra energy, are the usual problem."]], "Not all the heater's energy melts ice, so the energy used in the calculation is too large and L comes out high.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// TE3 · Internal energy, absolute zero and thermistors
// ---------------------------------------------------------------------------

type TE3 = { T: number; k: number };

export const te3: Pattern<TE3> = {
  pick(rng) {
    return { T: rng.int(-60, 120), k: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const internal = pickOne("a", "(a)", "What is the internal energy of a substance?", "The sum of the random kinetic and potential energies of its molecules", [["The total kinetic energy of the whole object as it moves", "That is the object's kinetic energy, not its internal energy."], ["The heat it contains, which depends only on its temperature", "Internal energy includes potential energy, which changes during a change of state."], ["The average kinetic energy of its molecules", "That is what temperature measures; internal energy is the total of kinetic and potential."]], "Internal energy = sum of the randomly distributed kinetic and potential energies of the molecules.");
    const toK = calc("b", "(b)", `Convert ${fmt(p.T)} °C to kelvin.`, { label: "Temperature:", answer: qty(p.T + 273, ["K"], { dp: 0 }), errors: [] }, 1, [`B1 ${p.T + 273} K`], `${fmt(p.T)} + 273 = ${p.T + 273} K.`);
    if (difficulty === "easy") return { stem: "Temperature and internal energy.", parts: lettered([internal, toK]) };
    const zero = pickOne("b", "(b)", "What is true of a substance at absolute zero (0 K)?", "Its molecules have the minimum possible kinetic energy", [["Its molecules have infinite potential energy", "At 0 K the molecules have the least energy they can have."], ["It has no mass", "Temperature has nothing to do with mass."], ["It is at −100 °C", "Absolute zero is −273 °C."]], "At absolute zero the molecules have minimum kinetic energy: no lower temperature is possible.");
    if (difficulty === "medium") return { stem: "Temperature and internal energy.", parts: lettered([internal, zero, { ...toK, id: "c", label: "(c)" }]) };
    return {
      stem: "A thermistor in a potential divider is used as a thermometer. Before use, it is calibrated.",
      parts: lettered([
        pickOne("a", "(a)", "How is the thermistor calibrated?", "Put it in water with an accurate thermometer, heat the water and record the output p.d. at each temperature, then plot a calibration graph", [["Measure its resistance once at room temperature", "One reading can't give the output at other temperatures."], ["Connect it to a known p.d. and read its temperature off the label", "Calibration means measuring the output against known temperatures."]], "Calibration: record the output against temperatures read from a reliable thermometer over the range needed, and draw a graph."),
        pickOne("b", "(b)", "The thermistor is an NTC type. As the temperature rises, what happens to the p.d. across it?", "It falls, because its resistance falls and it takes a smaller share of the p.d.", [["It rises, because its resistance rises", "An NTC thermistor's resistance falls as it gets hotter."], ["It stays the same", "Its resistance changes with temperature, so its share of the p.d. changes."]], "NTC: hotter means lower resistance, so a smaller share of the supply p.d."),
        { ...zero, id: "c", label: "(c)" }
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// IG1 · pV = NkT and the gas laws
// ---------------------------------------------------------------------------

type IG1 = { V: number; T: number; p: number; mass: number; k: number; T2: number };

export const ig1: Pattern<IG1> = {
  pick(rng) {
    return { V: rng.int(5, 60), T: rng.int(5, 35), p: rng.int(10, 30) * 10, mass: rng.int(2, 40), k: rng.int(0, 2), T2: rng.int(40, 300) };
  },
  build(p, difficulty): QuestionContent {
    const V = p.V / 1000;
    const T = p.T + 273;
    const P = p.p * 1000;
    if (difficulty === "easy") {
      const N = (P * V) / (K_BOLTZMANN * T);
      return {
        stem: `A cylinder of volume ${fmt(V)} m³ holds gas at ${p.p} kPa and ${p.T} °C. k = ${sf(K_BOLTZMANN, 3)} J K⁻¹.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the number of molecules in the cylinder.", { label: "Number of molecules:", answer: plain(N, 2) }, 3, ["M1 T in kelvin", "M1 N = pV/kT", `A1 ${sf(N, 2)}`], `T = ${T} K. N = ${fmt(P)} × ${fmt(V)} ÷ (${sf(K_BOLTZMANN, 3)} × ${T}) = ${sf(N, 3)}.`),
          pickOne("b", "(b)", "Why must the temperature be in kelvin?", "pV = NkT uses absolute temperature: pressure and volume are proportional to T only from absolute zero", [["Because kelvin numbers are larger", "The reason is that the equation needs T measured from absolute zero."], ["Because Celsius can't be used for gases", "Celsius is fine for differences, but this equation needs absolute temperature."]], "The gas laws give p ∝ T and V ∝ T only when T is measured from absolute zero.")
        ])
      };
    }
    if (difficulty === "medium") {
      const M = 0.032; // oxygen
      const n = p.mass / 1000 / M;
      const N = n * N_A;
      const Pn = (N * K_BOLTZMANN * T) / V;
      return {
        stem: `${An(fmt(V))} ${fmt(V)} m³ container holds ${p.mass} g of oxygen (molar mass 0.032 kg mol⁻¹) at ${p.T} °C. k = ${sf(K_BOLTZMANN, 3)} J K⁻¹; Avogadro constant = ${sf(N_A, 3)} mol⁻¹.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the number of molecules.", { label: "Number of molecules:", answer: plain(N, 2) }, 2, ["M1 n = m/M", `A1 ${sf(N, 2)}`], `n = ${p.mass / 1000} ÷ 0.032 = ${pr(n, 3)} mol; N = n × N_A = ${sf(N, 3)}.`),
          calc("b", "(b)", "Calculate the pressure of the gas.", { label: "Pressure:", answer: qty(Pn, ["Pa"], { sf: 2 }), errors: errors(Pn, ["Pa"], [[(N * K_BOLTZMANN * p.T) / V, "Use the temperature in kelvin."]]) }, 2, ["M1 p = NkT/V", `A1 ${pr(Pn, 2)} Pa`], `p = ${sf(N, 4)} × ${sf(K_BOLTZMANN, 3)} × ${T} ÷ ${fmt(V)} = ${pr(Pn, 3)} Pa.`)
        ])
      };
    }
    // aerosol can safety: fixed volume, p ∝ T
    const T2 = p.T2 + 273;
    const P2 = (P * T2) / T;
    const limit = sig(P * 1.8, 2);
    const safe = P2 < limit;
    return {
      stem: `An aerosol can contains gas at ${p.p} kPa at ${p.T} °C. The can bursts above ${fmt(limit / 1000)} kPa. It is left near a heater and reaches ${p.T2} °C. The volume of the can stays the same.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the pressure of the gas at the higher temperature.", { label: "Pressure:", answer: qty(P2 / 1000, ["kPa"], { sf: 2 }), errors: errors(P2 / 1000, ["kPa"], [[(P * p.T2) / p.T / 1000, "Use kelvin: p/T is constant only for absolute temperature."]]) }, 3, ["M1 p₁/T₁ = p₂/T₂", "M1 temperatures in K", `A1 ${pr(P2 / 1000, 2)} kPa`], `p₂ = ${p.p} × ${T2} ÷ ${T} = ${pr(P2 / 1000, 3)} kPa.`),
        pickOne("b", "(b)", "Does the can burst?", safe ? "No: the pressure stays below the bursting pressure" : "Yes: the pressure goes above the bursting pressure", [[safe ? "Yes: the pressure goes above the bursting pressure" : "No: the pressure stays below the bursting pressure", `Compare ${pr(P2 / 1000, 3)} kPa with ${fmt(limit / 1000)} kPa.`]], `${pr(P2 / 1000, 3)} kPa ${safe ? "<" : ">"} ${fmt(limit / 1000)} kPa.`),
        pickOne("c", "(c)", "A graph of p against 1/V is plotted for a gas at constant temperature. What shape is it?", "A straight line through the origin", [["A curve that levels off", "p ∝ 1/V, so p against 1/V is a straight line."], ["A straight line with a negative gradient", "p rises as 1/V rises."]], "Boyle's law: p ∝ 1/V, a straight line through the origin.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// IG2 · Kinetic theory
// ---------------------------------------------------------------------------

export const PRESSURE: Point[] = [
  { id: "momentum", text: "Each molecule that hits the wall changes momentum, so the wall exerts a force on it (and it on the wall)", accept: [["momentum", "chang*|reverse*|rebound*|bounce*"], ["collid*|collision*|hit*|strike*", "wall*|container|sides|surface", "rebound*|bounce back|bounces back|bounce off|bounces off|reverse*|change direction|changes direction|changing direction", "force"]], reject: [["molecules collide with each other to make the pressure|pressure is caused by molecules colliding with each other|collisions between molecules cause the pressure"]] },
  { id: "speed", text: "At a higher temperature the molecules move faster, so each collision has a bigger change of momentum", accept: [[`${tied(["speed", "speeds", "kinetic energy", "velocity", "average speed", "mean speed"], "up")}|move faster|moving faster|faster molecules|molecules are faster|go faster|travel faster|more kinetic energy`]], reject: [[`${tied(["speed", "speeds", "kinetic energy", "velocity"], "down")}|move slower|move more slowly|molecules expand|molecules get bigger|molecules get larger`]] },
  { id: "rate", text: "And they hit the walls more often, so the force per unit area (the pressure) is larger", accept: [["more often|more frequent*|more frequently|more collisions|more times every second|more times per second|more times a second|more times each second|more times in a second|collide more|hit more|greater rate|higher rate|faster rate|more per second|frequency of collisions increases|rate of collisions increases|collision rate increases|increased rate"]], reject: [["fewer collisions|less often|less frequent*|collide less|lower rate"]] }
];

type IG2 = { T: number; k: number };

const GASES = [
  { name: "helium", M: 4 },
  { name: "nitrogen", M: 28 },
  { name: "oxygen", M: 32 },
  { name: "carbon dioxide", M: 44 },
  { name: "hydrogen", M: 2 }
];

export const ig2: Pattern<IG2 & { j: number }> = {
  pick(rng) {
    return { T: rng.int(-50, 200), k: rng.int(0, GASES.length - 1), j: rng.int(0, GASES.length - 1) };
  },
  accept: (p) => p.j !== p.k,
  build(p, difficulty): QuestionContent {
    const T = p.T + 273;
    const KE = 1.5 * K_BOLTZMANN * T;
    const ke = calc("a", "(a)", `Calculate the mean kinetic energy of a gas molecule at ${fmt(p.T)} °C. k = ${sf(K_BOLTZMANN, 3)} J K⁻¹.`, { label: "Mean kinetic energy:", answer: qty(KE, ["J"], { sf: 2 }), errors: errors(KE, ["J"], [[1.5 * K_BOLTZMANN * p.T, "Use the temperature in kelvin."], [K_BOLTZMANN * T, "½m⟨c²⟩ = (3/2)kT."]]) }, 2, ["M1 ½m⟨c²⟩ = 3/2 kT", `A1 ${sf(KE, 2)} J`], `½m⟨c²⟩ = 1.5 × ${sf(K_BOLTZMANN, 3)} × ${T} = ${sf(KE, 3)} J.`);
    if (difficulty === "easy") {
      return { stem: "In an ideal gas, the mean kinetic energy of the molecules depends only on the temperature.", parts: lettered([ke, pickOne("b", "(b)", "The kelvin temperature of the gas is doubled. What happens to the mean kinetic energy of its molecules?", "It doubles", [["It quadruples", "½m⟨c²⟩ = (3/2)kT: proportional to T."], ["It stays the same", "The mean kinetic energy is proportional to the kelvin temperature."]], "½m⟨c²⟩ ∝ T.")]) };
    }
    const A = GASES[p.k];
    const B = GASES[p.j];
    const lighter = A.M < B.M ? A : B;
    const heavier = lighter === A ? B : A;
    const ratio = Math.sqrt(heavier.M / lighter.M);
    const compare = pickOne("b", "(b)", `A mixture of ${A.name} and ${B.name} is at a single temperature. Which molecules have the higher rms speed?`, `The ${lighter.name} molecules`, [[`The ${heavier.name} molecules`, "Both have the same mean kinetic energy, so the lighter molecules must move faster."], ["Neither: they have the same rms speed", "Same mean kinetic energy, different masses: different speeds."]], `Same T, so the same ½m⟨c²⟩: the lighter ${lighter.name} molecules are faster, by √(${heavier.M}/${lighter.M}) = ${pr(ratio, 3)} times.`);
    if (difficulty === "medium") return { stem: "In an ideal gas, the mean kinetic energy of the molecules depends only on the temperature.", parts: lettered([ke, compare]) };
    return {
      stem: "A sealed container of gas is heated. Its volume does not change.",
      parts: lettered([explain("a", "(a)", "Use kinetic theory to explain why the pressure of the gas increases.", PRESSURE, 3, "Each molecule that hits a wall changes momentum, so the wall exerts a force on it and it exerts a force on the wall. At a higher temperature the molecules move faster, so each collision has a bigger change of momentum. They also hit the walls more often, so the force per unit area, the pressure, is larger."), { ...ke, id: "b", label: "(b)" }])
    };
  }
};

