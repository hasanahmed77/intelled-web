// Electrode potentials, feasibility and fuel cells (pattern catalogue: content/ial-chemistry/analysis/patterns/electrode-potentials.md).
// Spec 5A, Unit 5. E° values in V, Data Booklet-style. Cell diagrams and apparatus are chosen or selected (M-9 for drawing).
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec, SelectSpec } from "@/features/marking/types";
import { calc, fmt, hashChoice, perr, pickOne, plain, type Pattern, sgf } from "./common";
import { equationPart, type Rx } from "./equations";

const volts = (v: number): NumberSpec => ({ ...plain(Number(v.toFixed(2))), accuracy: { kind: "range", min: v - 0.006, max: v + 0.006 } });
const sgx = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
const sv = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
const tex = (v: number, sf = 3) => {
  const e = Math.floor(Math.log10(Math.abs(v)));
  return e >= -2 && e <= 3 ? fmt(v, sf) : `${(v / 10 ** e).toFixed(sf - 1)} \\(\\times 10^{${e}}\\)`;
};

type Metal = { m: string; ion: string; e: number; n: number; name: string };
const METALS: Metal[] = [
  { m: "Zn", ion: "Zn²⁺", e: -0.76, n: 2, name: "zinc" }, { m: "Fe", ion: "Fe²⁺", e: -0.44, n: 2, name: "iron" }, { m: "Cu", ion: "Cu²⁺", e: 0.34, n: 2, name: "copper" },
  { m: "Ag", ion: "Ag⁺", e: 0.8, n: 1, name: "silver" }, { m: "Mg", ion: "Mg²⁺", e: -2.37, n: 2, name: "magnesium" }, { m: "Ni", ion: "Ni²⁺", e: -0.25, n: 2, name: "nickel" },
  { m: "Pb", ion: "Pb²⁺", e: -0.13, n: 2, name: "lead" }
];

// ---------------------------------------------------------------------------
// EP1 · Measuring E°
// ---------------------------------------------------------------------------

const HALF: Array<{ hc: string; feats: string[]; bad: string[] }> = [
  { hc: "Fe³⁺(aq), Fe²⁺(aq) | Pt", feats: ["a platinum electrode in the iron solution", "Fe²⁺ and Fe³⁺ each at 1.00 mol dm⁻³", "a salt bridge of filter paper soaked in saturated potassium nitrate", "a high-resistance voltmeter"], bad: ["an iron electrode", "an ammeter", "Fe³⁺ at 1.00 mol dm⁻³ with no Fe²⁺"] },
  { hc: "Ag⁺(aq) | Ag(s)", feats: ["a silver electrode", "Ag⁺ at 1.00 mol dm⁻³", "a salt bridge of filter paper soaked in saturated potassium nitrate", "a high-resistance voltmeter"], bad: ["a salt bridge soaked in potassium chloride", "a platinum electrode in the silver solution", "an ammeter"] },
  { hc: "Cl₂(g), Cl⁻(aq) | Pt", feats: ["a platinum electrode", "chlorine gas at 100 kPa", "Cl⁻ at 1.00 mol dm⁻³", "a high-resistance voltmeter"], bad: ["a chlorine electrode made of solid chlorine", "an ammeter", "chlorine at 1.00 mol dm⁻³ in the gas"] },
  { hc: "Cu²⁺(aq) | Cu(s)", feats: ["a copper electrode", "Cu²⁺ at 1.00 mol dm⁻³", "a salt bridge of filter paper soaked in saturated potassium nitrate", "a high-resistance voltmeter"], bad: ["a platinum electrode in the copper solution", "an ammeter", "Cu²⁺ at 0.100 mol dm⁻³"] },
  { hc: "MnO₄⁻(aq), H⁺(aq), Mn²⁺(aq) | Pt", feats: ["a platinum electrode", "MnO₄⁻, Mn²⁺ and H⁺ each at 1.00 mol dm⁻³", "a salt bridge of filter paper soaked in saturated potassium nitrate", "a high-resistance voltmeter"], bad: ["a manganese electrode", "an ammeter", "no acid in the solution"] }
];
const SALTS: Array<[string, number, number, string]> = [["copper(II) sulfate-5-water, CuSO₄·5H₂O", 249.6, 1, "Cu²⁺"], ["iron(III) sulfate, Fe₂(SO₄)₃", 399.9, 2, "Fe³⁺"], ["silver nitrate, AgNO₃", 169.9, 1, "Ag⁺"], ["zinc sulfate-7-water, ZnSO₄·7H₂O", 287.6, 1, "Zn²⁺"], ["iron(II) sulfate-7-water, FeSO₄·7H₂O", 278.0, 1, "Fe²⁺"]];
const SHE = ["hydrogen gas at 100 kPa", "a platinum electrode coated in platinum black", "H⁺(aq) at 1.00 mol dm⁻³", "a temperature of 298 K"];
const SHE_BAD = ["hydrogen gas at 1.00 mol dm⁻³", "an electrode made of hydrogen", "a temperature of 273 K", "H₂SO₄ at 1.00 mol dm⁻³"];

type EP1 = { h: number; s: number; v: number; m1: number; m2: number };

export const ep1: Pattern<EP1> = {
  pick(rng) {
    return { h: rng.int(0, HALF.length - 1), s: rng.int(0, SALTS.length - 1), v: rng.pick([100, 250, 500]), m1: rng.int(0, METALS.length - 1), m2: rng.int(0, METALS.length - 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "hard" || p.m1 !== p.m2;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const select: SelectSpec = { type: "select", options: [...SHE, ...SHE_BAD].map((t, i) => ({ id: `s${i}`, text: t })), answers: SHE.map((_, i) => `s${i}`) };
      return {
        stem: "Standard electrode potentials are measured against the standard hydrogen electrode.",
        parts: [{ id: "a", label: "(a)", stem: "Select every feature of a standard hydrogen electrode under standard conditions.", boxes: [{ id: "s", label: "Features:", answer: select }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: [`2 marks for: ${SHE.join("; ")} (score = right ticks − wrong ticks)`, "1 mark for a score of 3"], explanation: `The SHE: ${SHE.join(", ")}.` }]
      };
    }
    if (difficulty === "medium") {
      const H = HALF[p.h];
      const select: SelectSpec = { type: "select", options: [...H.feats, ...H.bad].map((t, i) => ({ id: `f${i}`, text: t })), answers: H.feats.map((_, i) => `f${i}`) };
      return {
        stem: `The standard electrode potential of the half-cell ${H.hc} is measured against a standard hydrogen electrode.`,
        parts: [{ id: "a", label: "(a)", stem: "Select every item needed for this half-cell and the measurement.", boxes: [{ id: "s", label: "Items:", answer: select }], rule: { kind: "regions", box: "s", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] }, markScheme: [`3 marks for: ${H.feats.join("; ")} (score = right ticks − wrong ticks)`, "2 marks for a score of 3, 1 mark for 2"], explanation: `${H.feats.join("; ")}. ${H.bad[0][0].toUpperCase() + H.bad[0].slice(1)} is wrong.` }]
      };
    }
    const [salt, M, k, ion] = SALTS[p.s];
    const mass = ((p.v / 1000) * 1.0 * M) / k;
    const A = METALS[p.m1];
    const B = METALS[p.m2];
    const [neg, pos] = A.e < B.e ? [A, B] : [B, A];
    const right = `${neg.m}(s) | ${neg.ion}(aq) ‖ ${pos.ion}(aq) | ${pos.m}(s)`;
    return {
      stem: `A student makes up ${p.v} cm\\(^3\\) of a solution containing 1.00 mol dm\\(^{-3}\\) ${ion} using ${salt} (\\(M_r\\) = ${M}).`,
      parts: [
        calc("a", "(a)", "Calculate the mass of the salt needed, in g. Give your answer to three significant figures.", { label: "Mass / g:", answer: { ...plain(mass), accuracy: { kind: "sf", sf: 3 } }, errors: perr(mass, k > 1 ? [[mass * k, `Each formula unit gives ${k} ${ion} ions: half as many moles of salt.`]] : []) }, 2, [`M1 moles of ${ion} = ${p.v / 1000} × 1.00 = ${p.v / 1000}${k > 1 ? `; moles of salt = ÷ ${k}` : ""}`, `A1 ${sgf(mass, 3)} g`], `Moles of ${ion} = ${p.v / 1000}; ${k > 1 ? `moles of salt = ${p.v / 1000} ÷ ${k} = ${p.v / 1000 / k}; ` : ""}mass = × ${M} = ${sgf(mass, 3)} g.`),
        hashChoice("b", "(b)", `A cell is made from ${A.name} and ${B.name} half-cells (E°: ${A.ion}/${A.m} ${sv(A.e)} V, ${B.ion}/${B.m} ${sv(B.e)} V). Which is the conventional cell diagram, with the positive electrode on the right?`, right, [[`${pos.m}(s) | ${pos.ion}(aq) ‖ ${neg.ion}(aq) | ${neg.m}(s)`, "The more negative electrode goes on the left."], [`${neg.ion}(aq) | ${neg.m}(s) ‖ ${pos.m}(s) | ${pos.ion}(aq)`, "Each half-cell is written in the order of the reaction there: oxidation on the left (metal | ion), reduction on the right (ion | metal)."], [`${neg.m}(s) ‖ ${neg.ion}(aq) | ${pos.ion}(aq) ‖ ${pos.m}(s)`, "The double line is the salt bridge, between the half-cells."]], `The ${neg.name} electrode (more negative E°) is the negative electrode, on the left: ${right}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EP2 · E°cell and feasibility
// ---------------------------------------------------------------------------

const COUPLES: Array<{ ox: string; red: string; e: number }> = [
  { ox: "Cl₂", red: "Cl⁻", e: 1.36 }, { ox: "Br₂", red: "Br⁻", e: 1.09 }, { ox: "I₂", red: "I⁻", e: 0.54 }, { ox: "Fe³⁺", red: "Fe²⁺", e: 0.77 },
  { ox: "MnO₄⁻/H⁺", red: "Mn²⁺", e: 1.51 }, { ox: "Cr₂O₇²⁻/H⁺", red: "Cr³⁺", e: 1.33 }, { ox: "Cu²⁺", red: "Cu", e: 0.34 }, { ox: "Zn²⁺", red: "Zn", e: -0.76 },
  { ox: "Ag⁺", red: "Ag", e: 0.8 }, { ox: "H₂O₂/H⁺", red: "H₂O", e: 1.77 }, { ox: "Sn⁴⁺", red: "Sn²⁺", e: 0.15 }
];
const VAN = [["VO₂⁺/VO²⁺", 1.0], ["VO²⁺/V³⁺", 0.34], ["V³⁺/V²⁺", -0.26]] as const;
const VRED: Array<[string, string, number]> = [["zinc", "Zn²⁺/Zn", -0.76], ["tin", "Sn²⁺/Sn", -0.14], ["iron(II) ions", "Fe³⁺/Fe²⁺", 0.77], ["iodide ions", "I₂/I⁻", 0.54], ["magnesium", "Mg²⁺/Mg", -2.37], ["sulfur dioxide", "SO₄²⁻/SO₂", 0.17]];

type EP2 = { a: number; b: number; v: number };

export const ep2: Pattern<EP2> = {
  pick(rng) {
    return { a: rng.int(0, METALS.length - 1), b: rng.int(0, COUPLES.length - 1), v: rng.int(0, VRED.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return p.a !== p.b && Math.abs(COUPLES[p.a % COUPLES.length].e - COUPLES[p.b].e) > 0.05;
    if (difficulty === "easy") return p.a !== (p.b % METALS.length);
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const A = METALS[p.a];
      const B = METALS[p.b % METALS.length];
      const [neg, pos] = A.e < B.e ? [A, B] : [B, A];
      const ec = pos.e - neg.e;
      return {
        stem: `A cell is made from the half-cells ${A.ion}(aq) | ${A.m}(s) (E° = ${sv(A.e)} V) and ${B.ion}(aq) | ${B.m}(s) (E° = ${sv(B.e)} V).`,
        parts: [
          calc("a", "(a)", "Calculate the standard cell potential, \\(E^\\circ_{cell}\\), in V.", { label: "\\(E^\\circ_{cell}\\) / V:", answer: volts(ec), errors: perr(ec, [[pos.e + neg.e, "E°cell = E°(positive) − E°(negative)."]]) }, 1, [`B1 ${sv(ec)} V`], `E°cell = ${sv(pos.e)} − (${sv(neg.e)}) = ${sv(ec)} V.`),
          pickOne("b", "(b)", "Which electrode is the negative electrode?", neg.name, [[pos.name, `${neg.name[0].toUpperCase() + neg.name.slice(1)} has the more negative E°, so it is oxidised and releases electrons.`]], `${neg.name[0].toUpperCase() + neg.name.slice(1)} (E° ${sv(neg.e)} V) is oxidised: electrons flow from it through the wire.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const X = COUPLES[p.a % COUPLES.length];
      const Y = COUPLES[p.b];
      const ec = X.e - Y.e;
      return {
        stem: `E° values: ${X.ox}/${X.red} ${sv(X.e)} V; ${Y.ox}/${Y.red} ${sv(Y.e)} V. A student asks whether ${X.ox.split("/")[0]} will oxidise ${Y.red} under standard conditions.`,
        parts: [
          calc("a", "(a)", "Calculate \\(E^\\circ_{cell}\\) for this reaction, in V (include the sign).", { label: "\\(E^\\circ_{cell}\\) / V:", answer: volts(ec), errors: perr(ec, [[-ec, "E°cell = E°(species reduced) − E°(species oxidised)."]]) }, 1, [`B1 ${sv(ec)} V`], `E°cell = E°(${X.ox}/${X.red}) − E°(${Y.ox}/${Y.red}) = ${sv(X.e)} − (${sv(Y.e)}) = ${sv(ec)} V.`),
          pickOne("b", "(b)", "Is the reaction feasible?", ec > 0 ? "yes, because E°cell is positive" : "no, because E°cell is negative", [[ec > 0 ? "no, because E°cell is positive" : "yes, because E°cell is negative", "A reaction is feasible when E°cell is positive."], ["it depends only on the rate", "Feasibility depends on E°cell; rate is separate."]], `E°cell = ${sv(ec)} V: ${ec > 0 ? "positive, so feasible" : "negative, so not feasible"}.`)
        ]
      };
    }
    const [name, couple, e] = VRED[p.v];
    const final = e < VAN[2][1] ? 2 : e < VAN[1][1] ? 3 : e < VAN[0][1] ? 4 : 5;
    return {
      stem: `E° values: ${VAN.map(([c, v]) => `${c} ${sv(v)} V`).join("; ")}; ${couple} ${sv(e)} V. An acidified solution of vanadium(V), VO₂⁺, is treated with excess ${name}.`,
      parts: [
        calc("a", "(a)", "What is the final oxidation state of vanadium?", { label: "Oxidation state:", answer: plain(final), errors: [] }, 2, ["M1 E°cell for each step: positive while the vanadium couple is more positive than " + couple, `A1 +${final}`], `Each reduction step is feasible while E°(vanadium couple) > E°(${couple}) = ${sv(e)} V: ${VAN.map(([c, v]) => `${c}: ${sv(v - e)} V`).join(", ")}. The last feasible step leaves vanadium in oxidation state +${final}.`),
        pickOne("b", "(b)", "Why might a predicted reaction not be seen even though E°cell is positive?", "the activation energy is high, so the reaction is very slow", [["E°cell must be above +1.00 V", "Any positive E°cell means feasible."], ["the concentrations are standard", "Standard conditions are what E° assumes."], ["the reaction is endothermic", "E°cell already accounts for feasibility."]], "E° says nothing about rate: a high activation energy can make a feasible reaction too slow to see.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EP3 · E°cell, ΔS total and K
// ---------------------------------------------------------------------------

const F = 96500;
const CELLS: Array<{ rx: string; n: number; e: number }> = [
  { rx: "Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)", n: 2, e: 1.1 }, { rx: "Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)", n: 2, e: 0.46 }, { rx: "2Fe³⁺(aq) + 2I⁻(aq) → 2Fe²⁺(aq) + I₂(aq)", n: 2, e: 0.23 },
  { rx: "Fe²⁺(aq) + Ag⁺(aq) → Fe³⁺(aq) + Ag(s)", n: 1, e: 0.03 }, { rx: "Cl₂(aq) + 2Br⁻(aq) → 2Cl⁻(aq) + Br₂(aq)", n: 2, e: 0.27 }, { rx: "Sn²⁺(aq) + 2Fe³⁺(aq) → Sn⁴⁺(aq) + 2Fe²⁺(aq)", n: 2, e: 0.62 }
];

type EP3 = { c: number; t: number };

export const ep3: Pattern<EP3> = {
  pick(rng) {
    return { c: rng.int(0, CELLS.length - 1), t: rng.pick([298, 310, 330, 350]) };
  },
  build(p, difficulty): QuestionContent {
    const C = CELLS[p.c];
    const T = p.t;
    if (difficulty === "easy") {
      return {
        stem: `For ${C.rx}, \\(E^\\circ_{cell}\\) = +${C.e.toFixed(2)} V.`,
        parts: [
          pickOne("a", "(a)", "What is the sign of \\(\\Delta S_{total}\\) for the reaction?", "positive", [["negative", "A positive E°cell means ΔS total is positive."], ["zero", "ΔS total ∝ E°cell, which isn't zero."]], "E°cell is proportional to ΔS total, so both are positive: the reaction is feasible."),
          pickOne("b", "(b)", "What can you say about the equilibrium constant K?", "K is greater than 1", [["K is less than 1", "A positive E°cell gives ln K > 0."], ["K equals 1", "That would need E°cell = 0."]], "ln K ∝ E°cell, so a positive E°cell means K > 1.")
        ]
      };
    }
    const lnK = (C.n * F * C.e) / (8.31 * T);
    const K = Math.exp(lnK);
    if (difficulty === "medium") {
      return {
        stem: `For ${C.rx}, \\(E^\\circ_{cell}\\) = +${C.e.toFixed(2)} V. Use ln K = nF\\(E^\\circ_{cell}\\)/RT, with F = 96 500 C mol\\(^{-1}\\), R = 8.31 J K\\(^{-1}\\) mol\\(^{-1}\\) and T = ${T} K.`,
        parts: [calc("a", "(a)", "Calculate the equilibrium constant K. Give your answer to two significant figures.", { label: "K =", answer: { ...plain(K), accuracy: { kind: "range", min: K * 0.94, max: K * 1.06 } }, errors: perr(K, [[Math.exp(lnK / C.n), `n = ${C.n}: the number of electrons transferred in the equation.`], [lnK, "That is ln K: take e to that power."]]) }, 2, [`M1 ln K = ${C.n} × 96 500 × ${C.e.toFixed(2)} ÷ (8.31 × ${T}) = ${lnK.toFixed(1)}`, `A1 K = ${tex(K, 2)}`], `n = ${C.n}. ln K = ${lnK.toFixed(2)}, so K = e^${lnK.toFixed(2)} = ${tex(K, 2)}.`, [{ id: "w", label: "ln K:", answer: { ...plain(lnK), accuracy: { kind: "range", min: lnK * 0.99, max: lnK * 1.01 } }, marks: 1 }])]
      };
    }
    const dS = (C.n * F * C.e) / T;
    return {
      stem: `For ${C.rx}, \\(E^\\circ_{cell}\\) = +${C.e.toFixed(2)} V. Use \\(\\Delta S_{total}\\) = nF\\(E_{cell}\\)/T with F = 96 500 C mol\\(^{-1}\\).`,
      parts: [
        calc("a", "(a)", `Calculate \\(\\Delta S_{total}\\) at ${T} K, in J K\\(^{-1}\\) mol\\(^{-1}\\). Give your answer to three significant figures.`, { label: "\\(\\Delta S_{total}\\):", answer: { ...plain(dS), accuracy: { kind: "sf", sf: 3 } }, errors: perr(dS, [[dS / C.n, `n = ${C.n} electrons are transferred.`]]) }, 2, [`M1 ${C.n} × 96 500 × ${C.e.toFixed(2)} ÷ ${T}`, `A1 +${sgf(dS, 3)} J K⁻¹ mol⁻¹`], `ΔS total = ${C.n} × 96 500 × ${C.e.toFixed(2)} ÷ ${T} = +${sgf(dS, 3)} J K⁻¹ mol⁻¹.`),
        pickOne("b", "(b)", "The concentration of the ion being reduced is lowered below 1.00 mol dm⁻³. What happens to \\(E_{cell}\\)?", "it becomes less positive", [["it becomes more positive", "Lowering the oxidised form's concentration shifts that half-equilibrium to the left: its E falls."], ["it stays the same", "E depends on concentration; only E° is fixed."]], "Less of the oxidised species makes that electrode potential less positive, so Ecell falls.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EP4 · Fuel cells
// ---------------------------------------------------------------------------

const FC: Array<{ name: string; side: "cathode" | "anode"; medium: string; rx: Rx; text: string }> = [
  { name: "hydrogen–oxygen fuel cell with an acidic electrolyte", side: "cathode", medium: "acid", rx: { words: "", left: [[1, "O2", "g"], [4, "H+", "aq"], [4, "e-", "aq"]], right: [[2, "H2O", "l"]] }, text: "O₂ + 4H⁺ + 4e⁻ → 2H₂O" },
  { name: "hydrogen–oxygen fuel cell with an acidic electrolyte", side: "anode", medium: "acid", rx: { words: "", left: [[1, "H2", "g"]], right: [[2, "H+", "aq"], [2, "e-", "aq"]] }, text: "H₂ → 2H⁺ + 2e⁻" },
  { name: "hydrogen–oxygen fuel cell with an alkaline electrolyte", side: "anode", medium: "alkali", rx: { words: "", left: [[1, "H2", "g"], [2, "OH-", "aq"]], right: [[2, "H2O", "l"], [2, "e-", "aq"]] }, text: "H₂ + 2OH⁻ → 2H₂O + 2e⁻" },
  { name: "hydrogen–oxygen fuel cell with an alkaline electrolyte", side: "cathode", medium: "alkali", rx: { words: "", left: [[1, "O2", "g"], [2, "H2O", "l"], [4, "e-", "aq"]], right: [[4, "OH-", "aq"]] }, text: "O₂ + 2H₂O + 4e⁻ → 4OH⁻" },
  { name: "methanol fuel cell with an acidic electrolyte", side: "anode", medium: "acid", rx: { words: "", left: [[1, "CH3OH", "l"], [1, "H2O", "l"]], right: [[1, "CO2", "g"], [6, "H+", "aq"], [6, "e-", "aq"]] }, text: "CH₃OH + H₂O → CO₂ + 6H⁺ + 6e⁻" }
];

type EP4 = { f: number; q: number; i: number; t: number };

const fcQ = (q: number) =>
  [
            pickOne("b", "(b)", "How do electrons travel between the electrodes?", "through the external circuit, from the negative to the positive electrode", [["through the electrolyte", "Ions move through the electrolyte; electrons through the wire."], ["from the positive to the negative electrode", "From where they are released (fuel) to where O₂ takes them."]], "Electrons flow through the wire from the fuel electrode to the oxygen electrode."),
            pickOne("b", "(b)", "Which is an advantage of a hydrogen fuel cell over a petrol engine?", "the only product is water, with no CO₂ at the point of use", [["hydrogen is easy to store", "Storage is a disadvantage: it is a gas needing high pressure."], ["it needs no catalyst", "Platinum catalysts are used."], ["hydrogen is mostly made from renewable sources", "Most hydrogen is still made from fossil fuels."]], "Water is the only product; there is no CO₂ or NOₓ where it is used."),
            pickOne("b", "(b)", "Which is a disadvantage of hydrogen fuel cells?", "hydrogen is hard to store and is often made using fossil fuels", [["they produce carbon dioxide at the point of use", "The only product is water."], ["they are less efficient than petrol engines", "They are more efficient."], ["they cannot be refuelled", "They can be refilled with hydrogen."]], "Storage and transport of H₂ are difficult, and its production often releases CO₂.")
  ][q];

export const ep4: Pattern<EP4> = {
  pick(rng) {
    return { f: rng.int(0, FC.length - 1), q: rng.int(0, 2), i: rng.int(5, 50) / 10, t: rng.pick([10, 15, 20, 30, 45, 60, 90]) };
  },
  build(p, difficulty): QuestionContent {
    const X = FC[p.f];
    const fuel = X.name.startsWith("methanol") ? "methanol" : "hydrogen";
    if (difficulty === "easy") {
      return {
        stem: `A ${X.name} produces electricity.`,
        parts: [
          pickOne("a", "(a)", `At which electrode is the ${fuel} oxidised?`, "the negative electrode (anode)", [["the positive electrode (cathode)", "Oxygen is reduced there."], ["in the electrolyte", "Oxidation happens at an electrode surface."]], `${fuel[0].toUpperCase() + fuel.slice(1)} loses electrons at the negative electrode.`),
          fcQ(p.q)
        ]
      };
    }
    const where = X.side === "anode" ? `the ${fuel} electrode (negative)` : "the oxygen electrode (positive)";
    const eq = equationPart("a", "(a)", `Give the half-equation at ${where}. State symbols are not required.`, X.rx, false, `${X.text}${X.medium === "alkali" ? " (OH⁻ ions balance the equation in alkali)" : " (H⁺ ions balance it in acid)"}.`);
    const stem = `Consider a ${X.name.replace("fuel cell with an acidic electrolyte", "fuel cell (acidic electrolyte)").replace("fuel cell with an alkaline electrolyte", "fuel cell (alkaline electrolyte)")}.`;
    if (difficulty === "medium") return { stem, parts: [eq, fcQ(p.q)] };
    const nE = (p.i * p.t * 60) / 96500;
    const per = fuel === "methanol" ? 6 : 2;
    const M = fuel === "methanol" ? 32.0 : 2.0;
    const m = (nE / per) * M;
    return {
      stem,
      parts: [
        eq,
        calc("b", "(b)", `The cell delivers a steady current of ${p.i.toFixed(1)} A for ${p.t} minutes. Calculate the mass of ${fuel} used, in g. [F = 96 500 C mol\\(^{-1}\\); \\(M_r\\): ${fuel} = ${M.toFixed(1)}] Give your answer to three significant figures.`, { label: "Mass / g:", answer: { ...plain(m), accuracy: { kind: "sf", sf: 3 } }, errors: [{ match: { ...plain(nE * M), accuracy: { kind: "sf", sf: 3 } }, feedback: `Each ${fuel} molecule releases ${per} electrons.` }, { match: { ...plain((p.i * p.t / 96500 / per) * M), accuracy: { kind: "sf", sf: 3 } }, feedback: "Convert minutes to seconds." }] }, 2, [`M1 moles of electrons = ${p.i.toFixed(1)} × ${p.t * 60} ÷ 96 500 = ${sgx(nE)}; moles of ${fuel} = ÷ ${per} = ${sgx(nE / per)}`, `A1 ${sgx(m)} g`], `Q = It = ${p.i.toFixed(1)} × ${p.t * 60} = ${Math.round(p.i * p.t * 60)} C; electrons = ${sgx(nE)} mol; ${fuel} = ÷ ${per} = ${sgx(nE / per)} mol; × ${M.toFixed(1)} = ${sgx(m)} g.`)
      ]
    };
  }
};
