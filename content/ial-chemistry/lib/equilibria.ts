// Equilibria I (pattern catalogue: content/ial-chemistry/analysis/patterns/equilibria-introduction.md).
// Spec 2I, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { explain, pickOne, type Pattern, type Point } from "./common";

type Eq = { eq: string; dH: number; gl: number; gr: number; left?: string; right?: string; aq?: boolean };
const EQS: Eq[] = [
  { eq: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", dH: -92, gl: 4, gr: 2 },
  { eq: "2SO₂(g) + O₂(g) ⇌ 2SO₃(g)", dH: -197, gl: 3, gr: 2 },
  { eq: "N₂O₄(g) ⇌ 2NO₂(g)", dH: 58, gl: 1, gr: 2, left: "pale yellow (almost colourless)", right: "brown" },
  { eq: "H₂(g) + I₂(g) ⇌ 2HI(g)", dH: -10, gl: 2, gr: 2, left: "purple", right: "colourless" },
  { eq: "CO(g) + 2H₂(g) ⇌ CH₃OH(g)", dH: -91, gl: 3, gr: 1 },
  { eq: "CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g)", dH: 206, gl: 2, gr: 4 },
  { eq: "CO₂(g) + H₂(g) ⇌ CO(g) + H₂O(g)", dH: 41, gl: 2, gr: 2 },
  { eq: "[Co(H₂O)₆]²⁺(aq) + 4Cl⁻(aq) ⇌ [CoCl₄]²⁻(aq) + 6H₂O(l)", dH: 50, gl: 0, gr: 0, left: "pink", right: "blue", aq: true },
  { eq: "2NO₂(g) ⇌ N₂O₄(g)", dH: -58, gl: 2, gr: 1, left: "brown", right: "pale yellow (almost colourless)" }
];
const SHIFTS = ["to the right", "to the left", "it doesn't move"];
const sgnH = (h: number) => `${h > 0 ? "+" : "−"}${Math.abs(h)}`;
const DYN: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "What is meant by a dynamic equilibrium?", "the forward and backward reactions happen at the same rate, so concentrations stay constant", [["the reactions have stopped", "Both reactions continue: that's why it's dynamic."], ["the concentrations of reactants and products are equal", "They are constant, not necessarily equal."], ["the forward reaction is faster than the backward reaction", "At equilibrium the rates are equal."]], "Both reactions continue at equal rates, so the concentrations don't change."),
  () => pickOne("b", "(b)", "Why can equilibrium only be reached in a closed system?", "no substances can enter or leave, so the backward reaction can happen", [["the temperature must be kept low", "Equilibria exist at any temperature."], ["a closed system keeps the pressure at 1 atm", "It is about substances not escaping."], ["catalysts only work in closed systems", "Catalysts work in open or closed systems."]], "If products escaped, the backward reaction couldn't keep pace and equilibrium would never be reached."),
  () => pickOne("b", "(b)", "At equilibrium, which is true?", "the concentrations of reactants and products don't change", [["the amounts of reactants and products are always equal", "They are constant, not necessarily equal."], ["no reactions are happening", "Both directions continue."], ["only products are present", "Reactants and products are both present."]], "At equilibrium, concentrations are constant (forward rate = backward rate).")
];
const heatPoints = (fwdEndo: boolean, heating: boolean): Point[] => {
  const dir = fwdEndo === heating ? "forward" : "backward";
  const kind = heating ? "endothermic" : "exothermic";
  const other = dir === "forward" ? "backward|reverse" : "forward";
  const otherKind = heating ? "exothermic" : "endothermic";
  return [
    { id: "kind", text: `The ${dir} reaction is ${kind}`, accept: [[dir === "forward" ? "forward|to the right|delta h|δh|enthalpy change" : "backward|reverse|to the left", kind], [other, otherKind]], reject: [[`forward reaction is ${fwdEndo ? "exothermic" : "endothermic"}|forward is ${fwdEndo ? "exothermic" : "endothermic"}|backward reaction is ${fwdEndo ? "endothermic" : "exothermic"}|reverse reaction is ${fwdEndo ? "endothermic" : "exothermic"}`]] },
    { id: "oppose", text: `So the equilibrium shifts to ${heating ? "absorb" : "release"} heat, opposing the change`, accept: [["oppose*|counteract*|minimi*|counter*|undo|reduce the effect|cancel"], [heating ? "absorb*|take* in|use* up|remove*" : "releas*|give* out|produce*|generat*", "heat|energy|thermal"]] }
  ];
};

type EI1 = { e: number; d: number; heat: number; ch: number };

export const ei1: Pattern<EI1> = {
  pick(rng) {
    return { e: rng.int(0, EQS.length - 1), d: rng.int(0, DYN.length - 1), heat: rng.int(0, 1), ch: rng.int(0, 3) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return !EQS[p.e].aq;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const E = EQS[p.e];
    const stem = `Consider the equilibrium: ${E.eq}  ΔH = ${sgnH(E.dH)} kJ mol\\(^{-1}\\)`;
    if (difficulty === "easy") {
      return { stem, parts: [pickOne("a", "(a)", "A catalyst is added. What happens to the position of equilibrium?", "it doesn't move, but equilibrium is reached faster", [["it moves to the right", "A catalyst speeds up both reactions equally."], ["it moves to the left", "A catalyst speeds up both reactions equally."], ["it moves in the exothermic direction", "Catalysts don't favour either direction."]], "A catalyst increases the rates of the forward and backward reactions equally: equilibrium is reached sooner but its position is unchanged."), DYN[p.d]()] };
    }
    const fwdEndo = E.dH > 0;
    const heating = p.heat === 0;
    const right = fwdEndo === heating;
    if (difficulty === "medium") {
      const parts: QuestionPart[] = [
        pickOne("a", "(a)", `The mixture is ${heating ? "heated" : "cooled"}. Which way does the equilibrium move?`, right ? SHIFTS[0] : SHIFTS[1], [[right ? SHIFTS[1] : SHIFTS[0], `The ${right ? "forward" : "backward"} reaction is ${heating ? "endothermic" : "exothermic"}.`], [SHIFTS[2], "A temperature change always shifts an equilibrium with ΔH ≠ 0."]], `The forward reaction is ${fwdEndo ? "endothermic" : "exothermic"}, so ${heating ? "heating" : "cooling"} favours the ${right ? "forward" : "backward"} reaction.`),
        explain("b", "(b)", "Explain your answer.", heatPoints(fwdEndo, heating), 2, `The ${right ? "forward" : "backward"} reaction is ${heating ? "endothermic" : "exothermic"}. So the equilibrium shifts to ${heating ? "absorb" : "release"} heat, opposing the change.`)
      ];
      if (E.left && E.right) parts.push(pickOne("c", "(c)", "What colour change is seen?", `the mixture becomes more ${right ? E.right : E.left}`, [[`the mixture becomes more ${right ? E.left : E.right}`, `The equilibrium moves ${right ? "right" : "left"}, towards the ${right ? E.right : E.left} species.`], ["no change", "The position of equilibrium moves, so the colour changes."]], `Moving ${right ? "right" : "left"} makes more of the ${right ? E.right : E.left} species.`));
      return { stem, parts };
    }
    // Hard: pressure and concentration.
    const morePressure = p.ch % 2 === 0;
    const pr = E.gl === E.gr ? 2 : (E.gl > E.gr) === morePressure ? 0 : 1;
    const reason = E.gl === E.gr ? `there are the same number of moles of gas on each side (${E.gl})` : morePressure ? `there are fewer moles of gas on the ${E.gl > E.gr ? "right" : "left"} (${Math.min(E.gl, E.gr)} against ${Math.max(E.gl, E.gr)})` : `there are more moles of gas on the ${E.gl > E.gr ? "left" : "right"} (${Math.max(E.gl, E.gr)} against ${Math.min(E.gl, E.gr)})`;
    const reasons = [
      "there are the same number of moles of gas on each side",
      `there are fewer moles of gas on the ${E.gl > E.gr ? "right" : "left"}`,
      `there are more moles of gas on the ${E.gl > E.gr ? "left" : "right"}`,
      "the forward reaction is exothermic"
    ];
    const rightReason = E.gl === E.gr ? reasons[0] : morePressure ? reasons[1] : reasons[2];
    return {
      stem,
      parts: [
        pickOne("a", "(a)", morePressure ? "The mixture is compressed to a higher pressure, keeping the temperature the same. Which way does the equilibrium move?" : "The mixture is allowed to expand into a larger vessel, keeping the temperature the same. Which way does the equilibrium move?", SHIFTS[pr], SHIFTS.filter((_, i) => i !== pr).map((s) => [s, `The equilibrium moves to oppose the change: ${reason}.`] as [string, string]), `${SHIFTS[pr][0].toUpperCase() + SHIFTS[pr].slice(1)}, because ${reason}. ${morePressure ? "Higher pressure favours fewer gas molecules." : "A larger volume lowers the pressure, which favours more gas molecules."}`),
        pickOne("b", "(b)", "Which gives the reason?", rightReason, reasons.filter((r) => r !== rightReason).slice(0, 3).map((r) => [r, r.includes("exothermic") ? "Pressure changes depend on moles of gas, not ΔH." : `Count the gas moles: ${E.gl} on the left and ${E.gr} on the right.`] as [string, string]), `Gas moles: ${E.gl} on the left, ${E.gr} on the right.`),
        pickOne("c", "(c)", "Some of the first product is removed as it forms. Which way does the equilibrium move?", SHIFTS[0], [[SHIFTS[1], "Removing a product makes the system replace it: to the right."], [SHIFTS[2], "Changing a concentration shifts the equilibrium."]], "Removing product lowers its concentration; the equilibrium shifts right to oppose the change, making more product.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EI2 · Industrial conditions
// ---------------------------------------------------------------------------

type Proc = { name: string; eq: string; dH: number; T: string; P: string; cat: string; morePressureHelps: boolean; extra: Array<() => QuestionPart> };
const PROCS: Proc[] = [
  { name: "the Haber process", eq: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", dH: -92, T: "450 °C", P: "200 atm", cat: "iron", morePressureHelps: true, extra: [
    () => pickOne("b", "(b)", "How is ammonia removed from the equilibrium mixture?", "it is cooled, so the ammonia condenses to a liquid", [["it is dissolved in hydrochloric acid", "That would destroy the product."], ["it is filtered off", "All three are gases at the reactor temperature."], ["it is absorbed by the iron catalyst", "The catalyst isn't used to separate products."]], "Ammonia has the highest boiling temperature (it hydrogen bonds), so cooling liquefies it while N₂ and H₂ are recycled."),
    () => pickOne("b", "(b)", "What is the job of the iron catalyst?", "it increases the rate, so equilibrium is reached faster at a lower temperature", [["it increases the equilibrium yield of ammonia", "Catalysts don't change the position of equilibrium."], ["it makes the reaction more exothermic", "ΔH is unchanged."], ["it removes ammonia from the mixture", "It speeds up both reactions."]], "The catalyst lowers the activation energy for both directions.")
  ] },
  { name: "the Contact process", eq: "2SO₂(g) + O₂(g) ⇌ 2SO₃(g)", dH: -197, T: "450 °C", P: "1–2 atm", cat: "vanadium(V) oxide", morePressureHelps: true, extra: [
    () => pickOne("b", "(b)", "Why is only a low pressure (1–2 atm) used?", "the yield is already very high, so the extra cost of high pressure isn't worth it", [["high pressure would lower the yield", "Fewer gas moles on the right: high pressure would raise the yield."], ["the catalyst only works at low pressure", "Pressure is chosen on cost grounds."], ["SO₃ is a liquid at high pressure", "That isn't the reason."]], "At 1–2 atm the conversion is already about 99%, so expensive high-pressure equipment isn't needed."),
    () => pickOne("b", "(b)", "What is the catalyst in the Contact process?", "vanadium(V) oxide, V₂O₅", [["iron", "Iron is the Haber process catalyst."], ["platinum", "Platinum is too expensive and easily poisoned."], ["nickel", "Nickel is used to hydrogenate alkenes."]], "Vanadium(V) oxide.")
  ] },
  { name: "methanol manufacture", eq: "CO(g) + 2H₂(g) ⇌ CH₃OH(g)", dH: -91, T: "250 °C", P: "50–100 atm", cat: "copper/zinc oxide", morePressureHelps: true, extra: [
    () => pickOne("b", "(b)", "Why does high pressure increase the yield of methanol?", "there are fewer moles of gas on the right (1) than on the left (3)", [["the forward reaction is exothermic", "That is why low temperature helps."], ["high pressure increases the rate", "True, but that isn't about yield."], ["the catalyst works better at high pressure", "Catalysts don't change the yield."]], "Three moles of gas become one, so higher pressure shifts the equilibrium right."),
    () => pickOne("b", "(b)", "Methanol is made from 'synthesis gas'. What is it?", "a mixture of carbon monoxide and hydrogen", [["a mixture of nitrogen and hydrogen", "That is for ammonia."], ["pure methane", "Methane is used to make synthesis gas."], ["carbon dioxide and water", "Synthesis gas is CO + H₂."]], "Synthesis gas is CO + H₂, made from methane and steam.")
  ] }
];
const DISCUSS: Point[] = [
  { id: "yield", text: "A lower temperature would give a higher equilibrium yield, because the forward reaction is exothermic", accept: [["low*|lower|decreas*|cool*", "temperature|temp", "higher yield|high yield|higher equilibrium yield|high equilibrium yield|greater equilibrium yield|larger equilibrium yield|better equilibrium yield|greater yield|larger yield|better yield|more yield|increase* the yield|yield increase*|yield would increase|yield would be higher|yield is higher|more product*|more ammonia|more methanol|more sulfur trioxide|more so3|shift* right|shift* to the right|shift* the equilibrium right|shift* the equilibrium to the right|shift* the position right|shift* the position to the right|moves right|moves to the right|move* the equilibrium to the right|favour* the forward|favor* the forward|favour* the exothermic|favor* the exothermic|forward reaction is favoured|forward reaction is favored"]], reject: [["higher temperature* give* a higher yield|high temperature increases the yield|increasing the temperature increases the yield|higher temperature increases the yield|lower temperature gives a lower yield|low temperature gives a low yield|lower temperature decreases the yield|lower temperature reduces the yield|lower temperature* * lower yield|lower temperature* * a lower yield|lower temperature* * * a lower yield|lower temperature* * * lower yield|low temperature* * a low yield|low temperature* * * a low yield|low temperature* * low yield|lower temperature* * decreas* the yield|lower temperature* * reduc* the yield|lower temperature* * lower the yield|cooling * lower* the yield|cooling * decreas* the yield"]] },
  { id: "rate", text: "But at a low temperature the rate would be too slow, so a compromise temperature is used", accept: [["rate|slow*|fast*|quick*|speed", "low* temperature|lower temp*|too low|cool*|cold*"], ["compromise", "rate|slow*|fast*|quick*|speed"]], reject: [["high temperature* * rate * * too slow|high temperature* * rate * too slow|high temperature* * rate is slow|high temperature* * rate * slow|higher temperature* * rate * * too slow|higher temperature* * rate * too slow|higher temperature* * slower|high temperature* * * slower|high temperature* make* * slow*|high temperature* * too slow|higher temperature* * too slow|low temperature* * rate * * too fast|low temperature* * rate * faster|lower temperature* * faster rate|lower temperature* * rate * faster|low temperature* * faster"]] },
  { id: "catalyst", text: "A catalyst increases the rate, and the yield stays the same", accept: [["catalyst", "rate|faster|quicker|speed* up|sooner|more quickly|reach* equilibrium|equilibrium is reached|lower* the activation|lower activation|alternative route|alternative pathway|compensate*|at a lower temperature|at lower temperature"]], reject: [["catalyst increase* the yield|catalyst improve* the yield|catalyst give* a higher yield|catalyst give* more|catalyst gives more product|catalyst shift* the equilibrium|catalyst shift* the position|catalyst move* the equilibrium|catalyst move* the position|catalyst change* the yield|catalyst change* the position|catalyst increase* the equilibrium yield|catalyst favour*|catalyst favor*|catalyst push* the equilibrium"]] },
  { id: "recycle", text: "Unreacted gases are recycled, so most of the reactants are eventually converted", accept: [["recycl*|return*|fed back|reuse*|re-use*|passed back|put back|sent back"]] }
];
const PRESSURE: Point[] = [
  { id: "cost", text: "Very high pressure needs expensive equipment and a lot of energy to compress the gases", accept: [["expensive|cost*|costly|energy|money|thick*|strong*", "pressure|equipment|pipe*|vessel*|plant|compress*|pump*|container*"]] },
  { id: "safety", text: "And it is a safety risk", accept: [["danger*|safety|unsafe|hazard*|risk*|explo*|leak*|burst"]] }
];

type EI2 = { pr: number; x: number };

export const ei2: Pattern<EI2> = {
  pick(rng) {
    return { pr: rng.int(0, PROCS.length - 1), x: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const P = PROCS[p.pr];
    const stem = `In ${P.name}, ${P.eq}  ΔH = ${sgnH(P.dH)} kJ mol\\(^{-1}\\), the conditions are about ${P.T} and ${P.P}, with a ${P.cat} catalyst.`;
    if (difficulty === "easy") {
      return { stem, parts: [pickOne("a", "(a)", `Why isn't a temperature much lower than ${P.T} used?`, "the yield would be higher, but the rate would be too slow", [["the yield would be lower", "The forward reaction is exothermic: lower temperature raises the yield."], ["the catalyst would be poisoned", "The problem at low temperature is the slow rate."], ["the reaction would become endothermic", "ΔH doesn't change sign."]], `A lower temperature favours the exothermic forward reaction (higher yield) but the rate would be too slow: ${P.T} is a compromise.`), P.extra[p.x]()] };
    }
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          pickOne("a", "(a)", "What is the effect of increasing the pressure on the equilibrium yield?", "the yield increases", [["the yield decreases", "There are fewer moles of gas on the right, so higher pressure shifts the equilibrium right."], ["no effect on the yield", "The moles of gas differ on the two sides."]], "Fewer gas moles on the right, so higher pressure shifts the equilibrium right: more product."),
          explain("b", "(b)", "Give two reasons why a much higher pressure isn't used.", PRESSURE, 2, "Very high pressure needs expensive equipment and a lot of energy to compress the gases. And it is a safety risk."),
          P.extra[p.x]()
        ].map((x, i) => ({ ...x, id: ["a", "b", "c"][i], label: ["(a)", "(b)", "(c)"][i] }))
      };
    }
    return {
      stem,
      parts: [
        explain("a", "(a)", "Discuss the choice of temperature and how the process gets a good output despite a modest yield per pass.", DISCUSS, 4, "A lower temperature would give a higher equilibrium yield, because the forward reaction is exothermic. But at a low temperature the rate would be too slow, so a compromise temperature is used. A catalyst increases the rate, and the yield stays the same. Unreacted gases are recycled, so most of the reactants are eventually converted."),
        P.extra[p.x]()
      ]
    };
  }
};
