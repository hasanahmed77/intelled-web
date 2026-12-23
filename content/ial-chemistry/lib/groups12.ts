// Groups 1 and 2 (pattern catalogue: content/ial-chemistry/analysis/patterns/groups-1-and-2.md).
// Spec 2E, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { calc, explain, pickOne, plain, type Pattern, type Point } from "./common";
import { equationPart, equationText, pickEquation, type Rx } from "./equations";

const near = (v: number, tol: number) => ({ ...plain(v), accuracy: { kind: "range" as const, min: v - tol, max: v + tol } });

// ---------------------------------------------------------------------------
// G1 · Group 2 trends and reactions
// ---------------------------------------------------------------------------

const TRENDS: Array<[string, string, string]> = [
  ["the solubility of the hydroxides", "increases", "Mg(OH)₂ is almost insoluble; Ba(OH)₂ is quite soluble."],
  ["the solubility of the sulfates", "decreases", "MgSO₄ is soluble; BaSO₄ is insoluble."],
  ["the reactivity of the metals", "increases", "The outer electrons are further from the nucleus and more shielded, so they are lost more easily."],
  ["the first ionisation energy", "decreases", "The outer electron is further from the nucleus and more shielded."],
  ["the atomic radius", "increases", "Each element has an extra shell of electrons."],
  ["the thermal stability of the carbonates", "increases", "Larger cations with lower charge density polarise the carbonate ion less."],
  ["the pH of a saturated solution of the hydroxide", "increases", "The hydroxides become more soluble, so [OH⁻] is higher."]
];
const DIRS = ["increases", "decreases", "stays the same"];
const RX2: Rx[] = [
  { words: "Strontium reacts with water.", left: [[1, "Sr", "s"], [2, "H2O", "l"]], right: [[1, "Sr(OH)2", "aq"], [1, "H2", "g"]] },
  { words: "Barium reacts with water.", left: [[1, "Ba", "s"], [2, "H2O", "l"]], right: [[1, "Ba(OH)2", "aq"], [1, "H2", "g"]] },
  { words: "Magnesium reacts with steam.", left: [[1, "Mg", "s"], [1, "H2O", "g"]], right: [[1, "MgO", "s"], [1, "H2", "g"]] },
  { words: "Calcium burns in oxygen.", left: [[2, "Ca", "s"], [1, "O2", "g"]], right: [[2, "CaO", "s"]] },
  { words: "Magnesium burns in oxygen.", left: [[2, "Mg", "s"], [1, "O2", "g"]], right: [[2, "MgO", "s"]] },
  { words: "Magnesium reacts with dilute hydrochloric acid.", left: [[1, "Mg", "s"], [2, "HCl", "aq"]], right: [[1, "MgCl2", "aq"], [1, "H2", "g"]] },
  { words: "Magnesium oxide reacts with dilute hydrochloric acid.", left: [[1, "MgO", "s"], [2, "HCl", "aq"]], right: [[1, "MgCl2", "aq"], [1, "H2O", "l"]] },
  { words: "Barium oxide reacts with water.", left: [[1, "BaO", "s"], [1, "H2O", "l"]], right: [[1, "Ba(OH)2", "aq"]] },
  { words: "Strontium reacts with dilute hydrochloric acid.", left: [[1, "Sr", "s"], [2, "HCl", "aq"]], right: [[1, "SrCl2", "aq"], [1, "H2", "g"]] },
  { words: "Calcium oxide reacts with dilute nitric acid.", left: [[1, "CaO", "s"], [2, "HNO3", "aq"]], right: [[1, "Ca(NO3)2", "aq"], [1, "H2O", "l"]] }
];
const USES: Array<[string, string, Array<[string, string]>]> = [
  ["neutralise acid soils", "calcium hydroxide", [["barium hydroxide", "Ba(OH)₂ is toxic and costly; slaked lime is used."], ["magnesium sulfate", "A sulfate is not a base."], ["barium sulfate", "BaSO₄ is insoluble and not a base."]]],
  ["make a barium meal for X-rays of the gut", "barium sulfate", [["barium chloride", "Soluble barium compounds are toxic; BaSO₄ is insoluble, so safe."], ["calcium sulfate", "It is barium that absorbs X-rays."], ["barium hydroxide", "Soluble and toxic."]]],
  ["treat indigestion (an antacid)", "magnesium hydroxide", [["barium hydroxide", "Toxic and strongly alkaline."], ["magnesium sulfate", "A sulfate doesn't neutralise acid."], ["barium sulfate", "Insoluble and not a base."]]],
  ["test for sulfate ions (in acidified solution)", "barium chloride", [["barium sulfate", "That is the precipitate formed, not the reagent."], ["magnesium chloride", "MgSO₄ is soluble, so no precipitate."], ["calcium hydroxide", "Limewater tests for carbon dioxide."]]],
  ["test for carbon dioxide (limewater)", "calcium hydroxide", [["barium chloride", "That tests for sulfate ions."], ["magnesium hydroxide", "Mg(OH)₂ is almost insoluble."], ["calcium carbonate", "That is the precipitate formed."]]]
];
const STOPS = (m: string): Point[] => [
  { id: "insoluble", text: `${m} sulfate forms and it is insoluble`, accept: [["sulfate|baso4|caso4", "insoluble|not soluble|doesnt dissolve|does not dissolve|sparingly soluble|slightly soluble|precipitat*"]] },
  { id: "layer", text: `It forms a layer on the surface of the ${m.toLowerCase()}, which stops the acid reaching the metal`, accept: [["layer|coat*|covers|covering|cover the|film|crust|barrier|on the surface|on its surface|over the surface|on the outside|sticks to the|stays on the|remains on the", "metal|barium|calcium|strontium|magnesium|acid|contact|prevent*|stop*|block*|reaching|reach"]] }
];

type G1 = { t: number[]; r: number; u: number; m: number; v: number };

export const g1: Pattern<G1> = {
  pick(rng) {
    return { t: rng.shuffle(TRENDS.map((_, i) => i)), r: rng.int(0, RX2.length - 1), u: rng.int(0, USES.length - 1), m: rng.int(0, 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const trend = (k: number, id: string, label: string) => {
      const [what, dir, why] = TRENDS[k];
      return pickOne(id, label, `How does ${what} change down Group 2?`, dir, DIRS.filter((d) => d !== dir).map((d) => [d, why] as [string, string]), `Down Group 2, ${what} ${dir}. ${why}`);
    };
    if (difficulty === "easy") return { stem: "This question is about the Group 2 elements and their compounds.", parts: [trend(p.t[0], "a", "(a)"), trend(p.t[1], "b", "(b)")] };
    if (difficulty === "medium") {
      const [use, right, wrong] = USES[p.u];
      const R = RX2[p.r];
      return { stem: "This question is about Group 2 compounds.", parts: [pickOne("a", "(a)", `Which compound is used to ${use}?`, right, wrong, `${right[0].toUpperCase() + right.slice(1)} is used to ${use}.`), equationPart("b", "(b)", `${R.words} Write the equation, with state symbols.`, R, true, `${equationText(R, true)}.`)] };
    }
    const m = p.m === 0 ? "Barium" : "Calcium";
    const sym = p.m === 0 ? "Ba" : "Ca";
    const R: Rx = { words: "", left: [[1, sym, "s"], [1, "H2SO4", "aq"]], right: [[1, `${sym}SO4`, "s"], [1, "H2", "g"]] };
    const extra: QuestionPart[] = [
      pickOne("c", "(c)", "Why does reactivity increase down Group 2?", "the outer electrons are further from the nucleus and more shielded, so less energy is needed to remove them", [["the nuclear charge decreases down the group", "Nuclear charge increases; distance and shielding outweigh it."], ["the atoms gain more electrons in reactions", "Group 2 metals lose two electrons."], ["the metallic bonding gets stronger", "Metallic bonding gets weaker, but that isn't why they react more."]], "The ionisation energies fall down the group, so the atoms form M²⁺ ions more easily."),
      pickOne("c", "(c)", "What is the approximate pH of the solution formed when barium oxide reacts with water?", "13", [["7", "Ba(OH)₂ is an alkali."], ["1", "That is strongly acidic."], ["9", "Ba(OH)₂ is quite soluble and strongly alkaline."]], "Barium hydroxide is soluble, giving a strongly alkaline solution, pH about 13."),
      pickOne("c", "(c)", "Which Group 2 hydroxide is least soluble in water?", "magnesium hydroxide", [["barium hydroxide", "Hydroxide solubility increases down the group, so Ba(OH)₂ is the most soluble."], ["calcium hydroxide", "Ca(OH)₂ is sparingly soluble, but Mg(OH)₂ is less soluble."], ["strontium hydroxide", "Sr(OH)₂ is more soluble than Mg(OH)₂."]], "Hydroxide solubility increases down the group, so Mg(OH)₂ is the least soluble.")
    ];
    return {
      stem: `${m} is added to dilute sulfuric acid. A few bubbles form, then the reaction stops although metal is left.`,
      parts: [
        equationPart("a", "(a)", "Write the equation for the reaction, with state symbols.", R, true, `${equationText(R, true)}. The sulfate is insoluble, so it is (s).`),
        explain("b", "(b)", "Explain why the reaction stops.", STOPS(m), 2, `${m} sulfate forms and it is insoluble. It forms a layer on the surface of the ${m.toLowerCase()}, which stops the acid reaching the metal.`),
        extra[p.v]
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// G2 · Thermal stability
// ---------------------------------------------------------------------------

const DECOMP: Array<{ what: string; right: string; wrong: Array<[string, string]> }> = [
  { what: "magnesium carbonate", right: "magnesium oxide and carbon dioxide", wrong: [["magnesium and carbon dioxide", "Carbonates lose CO₂ and leave the oxide, not the metal."], ["magnesium oxide, carbon dioxide and oxygen", "No oxygen is given off from a carbonate."], ["no reaction: it is stable to heat", "MgCO₃ decomposes easily."]] },
  { what: "calcium nitrate", right: "calcium oxide, nitrogen dioxide and oxygen", wrong: [["calcium nitrite and oxygen", "Only Group 1 nitrates (except Li) give the nitrite."], ["calcium oxide and nitrogen dioxide only", "Oxygen is also given off."], ["calcium, nitrogen and oxygen", "The oxide is left."]] },
  { what: "sodium nitrate", right: "sodium nitrite and oxygen", wrong: [["sodium oxide, nitrogen dioxide and oxygen", "Group 1 nitrates (except Li) only lose oxygen."], ["sodium oxide and nitrogen dioxide", "Sodium nitrate gives the nitrite and oxygen."], ["no reaction: it is stable to heat", "It decomposes, but only to the nitrite."]] },
  { what: "lithium nitrate", right: "lithium oxide, nitrogen dioxide and oxygen", wrong: [["lithium nitrite and oxygen", "Li⁺ is small and polarising, so LiNO₃ decomposes like a Group 2 nitrate."], ["lithium and nitrogen dioxide", "The oxide is left."], ["no reaction: it is stable to heat", "It decomposes."]] },
  { what: "lithium carbonate", right: "lithium oxide and carbon dioxide", wrong: [["no reaction: it is stable to heat", "Li⁺ is small and polarising, so Li₂CO₃ decomposes, unlike the other Group 1 carbonates."], ["lithium and carbon dioxide", "The oxide is left."], ["lithium oxide, carbon dioxide and oxygen", "No oxygen from a carbonate."]] },
  { what: "sodium carbonate (in a Bunsen flame)", right: "no reaction: it is stable to heat", wrong: [["sodium oxide and carbon dioxide", "Na⁺ is too weakly polarising: Na₂CO₃ doesn't decompose at Bunsen temperatures."], ["sodium and carbon dioxide", "No decomposition at Bunsen temperatures."], ["sodium oxide, carbon dioxide and oxygen", "No decomposition at Bunsen temperatures."]] },
  { what: "barium nitrate", right: "barium oxide, nitrogen dioxide and oxygen", wrong: [["barium nitrite and oxygen", "Group 2 nitrates give the oxide, NO₂ and O₂."], ["barium oxide and oxygen", "Brown nitrogen dioxide is also given off."], ["no reaction: it is stable to heat", "It decomposes on strong heating."]] },
  { what: "potassium nitrate", right: "potassium nitrite and oxygen", wrong: [["potassium oxide, nitrogen dioxide and oxygen", "Group 1 nitrates (except Li) only lose oxygen."], ["potassium oxide and nitrogen dioxide", "It gives the nitrite and oxygen."], ["potassium and oxygen", "The nitrite is left."]] }
];
const PAIRS: Array<[string, string, string, string]> = [["Mg", "magnesium", "Sr", "strontium"], ["Mg", "magnesium", "Ba", "barium"], ["Ca", "calcium", "Ba", "barium"], ["Mg", "magnesium", "Ca", "calcium"], ["Be", "beryllium", "Ca", "calcium"], ["Ca", "calcium", "Sr", "strontium"]];
/** The larger Group 2 ion (or any "bigger ion") named as the smaller, denser or more polarising one. */
const bigWrong = (big: string, bigSym: string) => [big, `${big} ion`, `${bigSym.toLowerCase()}2+`, "bigger ion", "larger ion", "bigger cation", "larger cation"].flatMap((b) => [`${b} is smaller|${b} has a higher charge density|${b} has a greater charge density|${b} has higher charge density|${b} has the higher charge density|${b} is more polarising|${b} polari* * more`]).join("|");
const stability = (small: string, anion: string, bond: string, big = "", bigSym = ""): Point[] => [
  { id: "size", text: `The ${small}²⁺ ion is smaller (same charge), so it has a higher charge density`, accept: [["smaller|small|radius|size", "ion|cation|charge|2+|²⁺"], ["charge density", "higher|greater|larger|more|high"]], reject: big ? [[bigWrong(big, bigSym)]] : [] },
  { id: "polarise", text: `It polarises the ${anion} ion (distorts its electron cloud) more`, accept: [[`polari* the ${anion} ion more|polari* the ${anion} more|polari* ${anion} ions more|polari* ${anion} more|polari* the ${anion} ion* more strongly|polari* the anion more|polari* anion* more|polari* the anion more strongly|polari* it more|polari* them more|polari* more|polari* * more|polari* * more strongly|polari* the ${anion} ion to a greater extent|more polarising|more polarizing|more strongly polari*|polari* more strongly|greater polarising|greater polarizing|higher polarising|higher polarizing|stronger polarising|stronger polarizing|polarising power is greater|polarising power is higher|polarizing power is greater|polarizing power is higher|distort* the ${anion} ion more|distort* the ${anion} more|distort* the anion more|distort* the electron cloud more|distort* the electron cloud of the ${anion} ion more|distort* its electron cloud more|distort* it more|distort* * more|distort* more|more distortion|greater distortion|more strongly distort*|distort* more strongly`]], reject: [["anion polarises|anion polarizes|polarises the cation|polarizes the cation|polarises the metal|polarizes the metal|polarises the positive|polarizes the positive|polari* the beryllium|polari* the magnesium|polari* the calcium|polari* the strontium|polari* the barium|polari* the lithium|polari* the sodium|polari* the potassium|polari* the group 2|polari* the be|polari* the mg|polari* the ca|polari* the sr|polari* the ba|polari* the m2|polari* the 2+"], ...(big ? [[bigWrong(big, bigSym)]] : [])] },
  { id: "weaken", text: `This weakens the ${bond} bonds, so it decomposes at a lower temperature`, accept: [["weak*", "bond*|c-o|c–o|c=o|n-o|n–o|n=o"], ["lower temperature|less energy|less heat|more easily|decomposes easily"]] }
];
const MET: Array<[string, number]> = [["magnesium", 24.3], ["calcium", 40.1], ["strontium", 87.6], ["barium", 137.3]];

type G2 = { d: number; pr: number; n: number; m: number; mass: number };

export const g2: Pattern<G2> = {
  pick(rng) {
    return { d: rng.int(0, DECOMP.length - 1), pr: rng.int(0, PAIRS.length - 1), n: rng.int(0, 1), m: rng.int(0, MET.length - 1), mass: rng.int(150, 400) / 100 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const D = DECOMP[p.d];
      const E = DECOMP[(p.d + 3) % DECOMP.length];
      return { stem: "Some Group 1 and Group 2 compounds break down when heated strongly.", parts: [pickOne("a", "(a)", `What forms when ${D.what} is heated strongly?`, D.right, D.wrong, `${D.what[0].toUpperCase() + D.what.slice(1)} → ${D.right}.`), pickOne("b", "(b)", `What forms when ${E.what} is heated strongly?`, E.right, E.wrong, `${E.what[0].toUpperCase() + E.what.slice(1)} → ${E.right}.`)] };
    }
    if (difficulty === "medium") {
      const [s, sName, l, lName] = PAIRS[p.pr];
      const nitrate = p.n === 1;
      const anion = nitrate ? "nitrate" : "carbonate";
      const bond = nitrate ? "N–O" : "C–O";
      return {
        stem: `When heated, ${sName} ${anion} breaks down more readily (at a lower temperature) than ${lName} ${anion} does.`,
        parts: [
          explain("a", "(a)", "Explain this difference.", stability(s, anion, bond, lName, l), 3, `The ${s}²⁺ ion is smaller (same charge), so it has a higher charge density. It polarises the ${anion} ion (distorts its electron cloud) more. This weakens the ${bond} bonds, so it decomposes at a lower temperature.`),
          pickOne("b", "(b)", `Which of these ${anion}s is the most thermally stable?`, `barium ${anion}`, [[`magnesium ${anion}`, "Mg²⁺ is the most polarising, so its compound is the least stable."], [`calcium ${anion}`, "Thermal stability increases down the group: Ba is lower."], [`beryllium ${anion}`, "Be²⁺ is tiny and very polarising: the least stable."]], `Thermal stability increases down the group as the cation gets larger and less polarising: barium ${anion} is the most stable.`)
        ]
      };
    }
    const [mname, ar] = MET[p.m];
    const m = p.mass;
    const residue = Number(((m * (ar + 16)) / (ar + 60)).toFixed(2));
    const loss = m - residue;
    const nCO2 = loss / 44.0;
    const Mr = m / nCO2;
    const arCalc = Mr - 60.0;
    return {
      stem: `${m.toFixed(2)} g of a Group 2 carbonate, MCO₃, is heated to constant mass. The solid left has a mass of ${residue.toFixed(2)} g. [\\(A_r\\): C = 12.0, O = 16.0]`,
      parts: [
        calc("a", "(a)", "Calculate the relative atomic mass of M.", { label: "\\(A_r\\) of M:", answer: near(arCalc, Math.max(1, arCalc * 0.03)), errors: [] }, 3, [`M1 amount of CO₂ = ${loss.toFixed(2)} ÷ 44.0 = ${nCO2.toPrecision(3)} mol`, `M1 \\(M_r\\)(MCO₃) = ${m.toFixed(2)} ÷ ${nCO2.toPrecision(3)} = ${Mr.toPrecision(3)}`, `A1 \\(A_r\\) = ${Mr.toPrecision(3)} − 60.0 ≈ ${arCalc.toFixed(0)}`], `Mass lost = CO₂ = ${loss.toFixed(2)} g, so ${nCO2.toPrecision(3)} mol. Amount of MCO₃ is the same, so \\(M_r\\) = ${m.toFixed(2)} ÷ ${nCO2.toPrecision(3)} = ${Mr.toPrecision(3)}, and \\(A_r\\)(M) = ${Mr.toPrecision(3)} − 60.0 ≈ ${arCalc.toFixed(0)}.`, [{ id: "w", label: "Amount of CO₂ / mol:", answer: near(nCO2, nCO2 * 0.02), marks: 1 }, { id: "x", label: "\\(M_r\\) of MCO₃:", answer: near(Mr, Math.max(1, Mr * 0.03)), marks: 1 }]),
        pickOne("b", "(b)", "Identify M.", mname, MET.filter(([n]) => n !== mname).map(([n, a]) => [n, `${n[0].toUpperCase() + n.slice(1)} has \\(A_r\\) ${a}.`] as [string, string]), `\\(A_r\\) ≈ ${arCalc.toFixed(0)}, closest to ${mname} (${ar}).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// G3 · Flame tests
// ---------------------------------------------------------------------------

const FLAME: Array<[string, string, string]> = [["lithium", "Li⁺", "red (crimson)"], ["sodium", "Na⁺", "yellow"], ["potassium", "K⁺", "lilac"], ["calcium", "Ca²⁺", "orange-red (brick red)"], ["barium", "Ba²⁺", "pale green"], ["strontium", "Sr²⁺", "red (crimson)"]];
const COLOURS = ["red (crimson)", "yellow", "lilac", "orange-red (brick red)", "pale green", "blue"];
const ANIONS: Array<[string, string, string]> = [
  ["carbonate", "Adding dilute hydrochloric acid gives a gas that turns limewater cloudy.", "carbonate"],
  ["sulfate", "Adding dilute hydrochloric acid and then barium chloride solution gives a white precipitate.", "sulfate"],
  ["chloride", "Adding dilute nitric acid and then silver nitrate solution gives a white precipitate.", "chloride"],
  ["bromide", "Adding dilute nitric acid and then silver nitrate solution gives a cream precipitate.", "bromide"],
  ["iodide", "Adding dilute nitric acid and then silver nitrate solution gives a yellow precipitate.", "iodide"]
];
const MED_CAT = [0, 1, 2, 3, 4];
const FLAME_POINTS: Point[] = [
  { id: "excite", text: "Heat excites electrons to higher energy levels", accept: [["excit*|promot*|jump*|move up|moves up|higher energy level*|higher level*|higher shell*|higher orbital*", "electron*"]] },
  { id: "fall", text: "The electrons then fall back to lower energy levels", accept: [["fall* back|drop* back|go* back down|come* back down|move* back down|fall* back down|drop* back down|return* to a lower|return* to the lower|return* to lower|return* to the ground|return* to their ground|return* to their original|return* to the original|relax* back|relax* to a lower|relax* to the ground|back to the ground state|back to a lower|back to lower|back to their original|back to the original|fall* to a lower energy level|fall* to lower energy levels|fall* to the lower energy level|drop* to a lower energy level|drop* to lower energy levels|fall* to the ground state|drop* to the ground state|then fall*|then drop*|then return*|then go* back|then move* down|later fall*"]], reject: [["fall* back to higher|fall* back to a higher|fall* to higher|fall* to a higher|drop* to higher|drop* to a higher|back to higher|back to a higher|fall* back up|fall* up|drop* up|return* to higher|return* to a higher"]] },
  { id: "light", text: "Energy is given out as light of a particular frequency (colour)", accept: [["light|photon*|radiation|visible", "emit*|give* out|given out|release*|produce*|energy|frequenc*|wavelength*|colour*"]], reject: [["light as they go up|light when they go up|light as they move up|light when they move up|light as they rise|light when they rise|light as they jump|light when they jump|light while moving up|light on the way up|light going up|light moving up"]] }
];
const WHY_LIGHT: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "Why does magnesium give no flame colour?", "the energy emitted is outside the visible region", [["magnesium has no electrons to excite", "Its electrons are excited, but the light emitted isn't visible."], ["magnesium doesn't melt in the flame", "Melting isn't involved."], ["the flame isn't hot enough to excite any electrons", "Electrons are excited; the emitted light is not visible."]], "Magnesium's electron transitions emit radiation outside the visible range (ultraviolet), so no colour is seen."),
  () => pickOne("b", "(b)", "Why do different metal ions give different flame colours?", "the energy gaps between their electron levels are different, so different frequencies of light are emitted", [["they have different numbers of protons, which glow differently", "It is the electron energy gaps that matter."], ["they burn with oxygen at different rates", "Flame colours come from electron transitions, not burning."], ["some ions absorb the flame's colour", "Colours are emitted, not absorbed, in a flame test."]], "Each element has its own pattern of energy levels, so the emitted light has characteristic frequencies."),
  () => pickOne("b", "(b)", "Which wire is used to hold a sample in a flame test?", "a clean nichrome or platinum wire, cleaned with concentrated hydrochloric acid", [["a copper wire", "Copper gives its own blue-green colour."], ["an iron nail", "Iron would contaminate the flame and isn't inert."], ["a sodium wire", "Sodium gives a strong yellow colour that masks others."]], "Nichrome or platinum is unreactive and gives no colour of its own; acid removes contamination.")
];

type G3 = { a: number; b: number; c: number; an: number; v: number; wrong: number[] };

export const g3: Pattern<G3> = {
  pick(rng) {
    return { a: rng.int(0, FLAME.length - 1), b: rng.int(0, FLAME.length - 1), c: rng.int(0, MED_CAT.length - 1), an: rng.int(0, ANIONS.length - 1), v: rng.int(0, WHY_LIGHT.length - 1), wrong: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) };
  },
  accept(p) {
    return FLAME[p.a][2] !== FLAME[p.b][2];
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const one = (k: number, id: string, label: string) => {
        const [name, ion, colour] = FLAME[k];
        return pickOne(id, label, `What colour does a compound containing ${ion} ions give in a flame test?`, colour, COLOURS.filter((c) => c !== colour).slice(0, 3).map((c) => [c, `${name[0].toUpperCase() + name.slice(1)} gives ${colour}.`] as [string, string]), `${ion}: ${colour}.`);
      };
      return { stem: "This question is about flame tests.", parts: [one(p.a, "a", "(a)"), one(p.b, "b", "(b)")] };
    }
    if (difficulty === "medium") {
      const [cname, , colour] = FLAME[MED_CAT[p.c]];
      const [aname, test] = ANIONS[p.an];
      const right = `${cname} ${aname}`;
      const combos: Array<[string, string]> = [];
      for (const k of p.wrong) {
        const ci = MED_CAT[k % 5];
        const ai = Math.floor(k / 2) % ANIONS.length;
        const opt = `${FLAME[ci][0]} ${ANIONS[ai][0]}`;
        if (opt !== right && !combos.some(([o]) => o === opt)) combos.push([opt, `${FLAME[ci][0][0].toUpperCase() + FLAME[ci][0].slice(1)} gives ${FLAME[ci][2]}; ${ANIONS[ai][0]} ions give: ${ANIONS[ai][1].toLowerCase()}`]);
        if (combos.length === 3) break;
      }
      return { stem: `A white solid gives a ${colour} flame. ${test}`, parts: [pickOne("a", "(a)", "Identify the solid.", right, combos, `The ${colour} flame shows ${cname}; the test shows ${aname} ions. The solid is ${right}.`)] };
    }
    return { stem: "Many metal ions give characteristic colours in a flame test.", parts: [explain("a", "(a)", "Explain how the colour is produced.", FLAME_POINTS, 3, "Heat excites electrons to higher energy levels. The electrons then fall back to lower energy levels. Energy is given out as light of a particular frequency (colour)."), WHY_LIGHT[p.v]()] };
  }
};
