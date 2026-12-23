// Group 7 (pattern catalogue: content/ial-chemistry/analysis/patterns/group-7.md). Spec 2G, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { calc, explain, pickOne, plain, slug, type Pattern, type Point } from "./common";
import { equationPart, equationText, type Rx } from "./equations";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------------------
// GS1 · Trends and displacement
// ---------------------------------------------------------------------------

const COLOUR_QS: Array<[string, string, Array<[string, string]>]> = [
  ["iodine dissolved in hexane", "purple", [["brown", "Iodine is brown in water but purple in hexane."], ["orange", "Orange is bromine."], ["pale green", "Pale green is chlorine."]]],
  ["iodine dissolved in water (with iodide ions)", "brown", [["purple", "Purple is iodine in a hydrocarbon."], ["colourless", "Iodine solutions are coloured."], ["pale green", "Pale green is chlorine."]]],
  ["bromine dissolved in hexane", "orange (red-brown)", [["purple", "Purple is iodine in hexane, not bromine."], ["colourless", "Bromine solutions are coloured."], ["pale green", "Pale green is chlorine."]]],
  ["bromine water", "orange (yellow-orange)", [["purple", "Purple is iodine in hexane."], ["brown, with a black solid", "That describes iodine."], ["colourless", "Bromine water is orange."]]],
  ["chlorine water", "pale green (almost colourless)", [["orange", "Orange is bromine."], ["purple", "Purple is iodine in hexane."], ["brown", "Brown is iodine solution."]]],
  ["solid iodine", "grey-black (shiny)", [["purple", "Iodine vapour is purple; the solid is grey-black."], ["orange", "Orange is bromine."], ["white", "Iodine is a dark solid."]]]
];
const TRENDS7: Array<[string, string, string]> = [
  ["the boiling temperature", "increases", "More electrons, so stronger London forces between the molecules."],
  ["the electronegativity", "decreases", "Atoms get larger, so the bonding pair is further from the nucleus and more shielded."],
  ["the oxidising power", "decreases", "Larger atoms attract an extra electron less strongly."],
  ["the reducing power of the halide ions", "increases", "The outer electrons of larger halide ions are lost more easily."],
  ["the thermal stability of the hydrogen halides", "decreases", "The H–X bond gets longer and weaker."]
];
type Disp = { add: string; addF: string; to: string; ion: string; prod: string; prodF: string; hex: string; rx: Rx };
const DISP: Disp[] = [
  { add: "chlorine water", addF: "Cl2", to: "potassium bromide", ion: "Br-", prod: "bromine", prodF: "Br2", hex: "orange", rx: { words: "", left: [[1, "Cl2", "aq"], [2, "Br-", "aq"]], right: [[2, "Cl-", "aq"], [1, "Br2", "aq"]] } },
  { add: "chlorine water", addF: "Cl2", to: "potassium iodide", ion: "I-", prod: "iodine", prodF: "I2", hex: "purple", rx: { words: "", left: [[1, "Cl2", "aq"], [2, "I-", "aq"]], right: [[2, "Cl-", "aq"], [1, "I2", "aq"]] } },
  { add: "bromine water", addF: "Br2", to: "sodium iodide", ion: "I-", prod: "iodine", prodF: "I2", hex: "purple", rx: { words: "", left: [[1, "Br2", "aq"], [2, "I-", "aq"]], right: [[2, "Br-", "aq"], [1, "I2", "aq"]] } },
  { add: "chlorine water", addF: "Cl2", to: "sodium bromide", ion: "Br-", prod: "bromine", prodF: "Br2", hex: "orange", rx: { words: "", left: [[1, "Cl2", "aq"], [2, "Br-", "aq"]], right: [[2, "Cl-", "aq"], [1, "Br2", "aq"]] } },
  { add: "bromine water", addF: "Br2", to: "potassium iodide", ion: "I-", prod: "iodine", prodF: "I2", hex: "purple", rx: { words: "", left: [[1, "Br2", "aq"], [2, "I-", "aq"]], right: [[2, "Br-", "aq"], [1, "I2", "aq"]] } }
];
const NO_RX: Array<[string, string]> = [["iodine solution and potassium bromide", "Iodine is a weaker oxidising agent than bromine, so no reaction."], ["bromine water and sodium chloride", "Bromine can't oxidise chloride ions."], ["iodine solution and sodium chloride", "Iodine can't oxidise chloride ions."]];
const EN_PAIRS: Array<[string, string, string, string]> = [["chlorine", "bromine", "Cl", "Br"], ["bromine", "iodine", "Br", "I"], ["fluorine", "chlorine", "F", "Cl"], ["chlorine", "iodine", "Cl", "I"]];
const enPoints = (small: string, big: string): Point[] => [
  { id: "size", text: `A ${small} atom is smaller, with fewer shells`, accept: [[small, "smaller|fewer shells|fewer electron shells|fewer energy levels|less shells|one less shell|one fewer shell|smaller atomic radius|smaller radius|fewer occupied shells"]], reject: [[`${big} atom is smaller|${big} atoms are smaller|${big} is smaller|${big} is a smaller|${big} has fewer|${big} atom has fewer|${big} has a smaller|${big} has less shells|smaller ${big} atom`]] },
  { id: "closer", text: "So the bonding pair of electrons is closer to the nucleus and less shielded", accept: [["bonding pair|bonding electrons|shared pair|shared electrons|bond pair|electron pair|electrons|bonding pair of electrons", "closer|nearer|less shield*|less shielding|fewer shielding|shorter distance"]] },
  { id: "attract", text: "So the bonding pair is more strongly attracted to the nucleus", accept: [["more strongly attract*|attract* more strongly|attract* more|more attract*|stronger attraction|greater attraction|more attraction|attraction is stronger|attraction is greater|attraction increase*|more strongly pull*|pull* more strongly|pull* more|stronger pull|greater pull|pull is stronger|held more strongly|held more tightly|more tightly held|attract* * more strongly|attract* the bonding pair more|attract* the bonding electrons more|attract* the shared pair more|attract* the electrons more|attract* them more|pull* the bonding pair more|pull* the electrons more|pull* them more"]], reject: [[`${big} attracts more|${big} has a stronger attraction|${big} is more electronegative|${big} attracts the bonding pair more`]] }
];

type GS1 = { c: number[]; t: number; d: number; n: number; e: number; v: number };

export const gs1: Pattern<GS1> = {
  pick(rng) {
    return { c: rng.shuffle(COLOUR_QS.map((_, i) => i)), t: rng.int(0, TRENDS7.length - 1), d: rng.int(0, DISP.length - 1), n: rng.int(0, NO_RX.length - 1), e: rng.int(0, EN_PAIRS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const trend = (id: string, label: string) => {
      const [what, dir, why] = TRENDS7[p.t];
      return pickOne(id, label, `How does ${what} change down Group 7?`, dir, ["increases", "decreases", "stays the same"].filter((d) => d !== dir).map((d) => [d, why] as [string, string]), `Down Group 7, ${what} ${dir}. ${why}`);
    };
    if (difficulty === "easy") {
      const [what, right, wrong] = COLOUR_QS[p.c[0]];
      return { stem: "This question is about the halogens.", parts: [pickOne("a", "(a)", `What is the colour of ${what}?`, right, wrong, `${cap(what)} is ${right}.`), trend("b", "(b)")] };
    }
    if (difficulty === "medium") {
      const D = DISP[p.d];
      return {
        stem: `${cap(D.add)} is added to ${D.to} solution. Hexane is added and the mixture is shaken.`,
        parts: [
          pickOne("a", "(a)", "What colour is the hexane layer?", D.hex, [[D.hex === "purple" ? "orange" : "purple", D.hex === "purple" ? "Iodine forms, which is purple in hexane." : "Bromine forms, which is orange in hexane."], ["colourless", `${cap(D.prod)} forms and dissolves in the hexane.`], ["pale green", "Chlorine is used up; the product colours the hexane."]], `${cap(D.add.split(" ")[0])} oxidises the ${D.ion === "Br-" ? "bromide" : "iodide"} ions to ${D.prod}, which is ${D.hex} in hexane.`),
          equationPart("b", "(b)", "Write the ionic equation for the reaction. State symbols are not required.", D.rx, false, `${equationText(D.rx, false)}.`),
          pickOne("c", "(c)", "Which of these mixtures would show NO reaction?", NO_RX[p.n][0], [["chlorine water and potassium iodide", "Chlorine oxidises iodide to iodine."], ["bromine water and potassium iodide", "Bromine oxidises iodide to iodine."], ["chlorine water and sodium bromide", "Chlorine oxidises bromide to bromine."]], NO_RX[p.n][1])
        ]
      };
    }
    const [small, big, s, b] = EN_PAIRS[p.e];
    return {
      stem: `${cap(small)} is more electronegative than ${big}.`,
      parts: [
        explain("a", "(a)", "Explain why.", enPoints(small, big), 3, `A ${small} atom is smaller, with fewer shells. So the bonding pair of electrons is closer to the nucleus and less shielded. So the bonding pair is more strongly attracted to the nucleus, despite the smaller nuclear charge.`),
        p.v === 0
          ? pickOne("b", "(b)", `Which is the stronger oxidising agent, ${s}₂ or ${b}₂?`, `${s}₂`, [[`${b}₂`, `${cap(big)} is lower in the group: a weaker oxidising agent.`], ["they are equally strong", "Oxidising power decreases down the group."]], `${cap(small)} gains an electron more readily: ${s}₂ is the stronger oxidising agent.`)
          : trend("b", "(b)")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GS2 · Halides with concentrated sulfuric acid
// ---------------------------------------------------------------------------

const OBS: Array<[string, string, Array<[string, string]>]> = [
  ["sodium chloride", "steamy white fumes (of HCl)", [["orange-brown fumes", "Only bromide gives bromine fumes."], ["purple fumes and a smell of bad eggs", "That is iodide."], ["a pale green gas (chlorine)", "Chloride isn't oxidised: the fumes are HCl, not Cl₂."]]],
  ["sodium bromide", "steamy fumes and orange-brown fumes", [["steamy white fumes only", "Some HBr is oxidised to bromine, so orange-brown fumes also form."], ["purple fumes and a smell of bad eggs", "That is iodide."], ["no visible change", "HBr and Br₂ form."]]],
  ["sodium iodide", "purple fumes, a black solid, a yellow solid and a smell of bad eggs", [["steamy white fumes only", "Iodide is a strong reducing agent: I₂, S and H₂S also form."], ["orange-brown fumes", "That is bromine."], ["a pale green gas", "That is chlorine."]]],
  ["potassium bromide", "steamy fumes and orange-brown fumes", [["steamy white fumes only", "Some HBr is oxidised to bromine."], ["purple fumes and a smell of bad eggs", "That is iodide."], ["a pale green gas", "That is chlorine."]]],
  ["potassium iodide", "purple fumes, a black solid, a yellow solid and a smell of bad eggs", [["steamy white fumes only", "Iodide also gives I₂, S and H₂S."], ["orange-brown fumes", "That is bromine."], ["a pale green gas", "That is chlorine."]]]
];
const PRODUCTS = ["HCl", "HBr", "HI", "Br₂", "I₂", "SO₂", "H₂S", "S"];
const PROD_OF: Record<string, string[]> = { bromide: ["HBr", "Br₂", "SO₂"], iodide: ["HI", "I₂", "SO₂", "H₂S", "S"] };
const S_ON: Array<[string, number]> = [["SO₂", 4], ["H₂S", -2], ["S", 0], ["H₂SO₄", 6]];
const REDUCE: Point[] = [
  { id: "iodide", text: "Iodide ions are the strongest reducing agent", accept: [["iodide|i-|i⁻|hi|iodine ions", "strong*|best|most|greatest|more powerful|better", "reduc*"]], reject: [["chloride is the strongest|chloride ions are the strongest|chloride is stronger|bromide is the strongest|bromide ions are the strongest"]] },
  { id: "h2s", text: "Iodide reduces sulfur from +6 as far as −2, in H₂S", accept: [["h2s|h₂s|hydrogen sulfide|-2|−2"]], reject: [["bromide is the strongest|chloride is the strongest|bromide reduc* * to hydrogen sulfide|bromide reduc* * to h2s|bromide reduc* * * to hydrogen sulfide|bromide reduc* * * to h2s|reduc* sulfur to hydrogen sulfide and iodide|bromide gives hydrogen sulfide|bromide makes hydrogen sulfide|bromide forms hydrogen sulfide|bromide gives h2s|bromide makes h2s|bromide forms h2s|chloride reduc*|chloride ions reduc*|chloride * reduc*|chloride can reduc*|iodide only makes sulfur dioxide|iodide only gives sulfur dioxide|iodide only forms sulfur dioxide|iodide only makes so2|iodide only gives so2|iodide only forms so2|iodide only makes hi|iodide only gives hi|iodide only forms hi|iodide only reduc* * to so2|iodide only reduc* * to sulfur dioxide"]] },
  { id: "so2", text: "Bromide reduces sulfur only to +4, in SO₂", accept: [["so2|so₂|sulfur dioxide|sulphur dioxide"]], reject: [["bromide is the strongest|chloride is the strongest|bromide reduc* * to hydrogen sulfide|bromide reduc* * to h2s|bromide reduc* * * to hydrogen sulfide|bromide reduc* * * to h2s|reduc* sulfur to hydrogen sulfide and iodide|bromide gives hydrogen sulfide|bromide makes hydrogen sulfide|bromide forms hydrogen sulfide|bromide gives h2s|bromide makes h2s|bromide forms h2s|chloride reduc*|chloride ions reduc*|chloride * reduc*|chloride can reduc*|iodide only makes sulfur dioxide|iodide only gives sulfur dioxide|iodide only forms sulfur dioxide|iodide only makes so2|iodide only gives so2|iodide only forms so2|iodide only makes hi|iodide only gives hi|iodide only forms hi|iodide only reduc* * to so2|iodide only reduc* * to sulfur dioxide"]] },
  { id: "chloride", text: "Chloride ions don't reduce the sulfuric acid, so only HCl forms", accept: [["chloride* do not|chloride* does not|chloride* dont|chloride* doesnt|chloride* cannot|chloride* cant|chloride* is not|chloride* isnt|chloride* are not|chloride* arent|chloride* are unable|chloride* is unable|chloride* is too weak|chloride* are too weak|chloride* is the weakest|chloride* are the weakest|chloride* is not strong enough|chloride* are not strong enough|chloride* not strong enough|cl do not|cl does not|cl cannot|cl is not|cl ions do not|cl ions cannot|cl ions are not|only hcl|only hydrogen chloride|only steamy fumes of hcl|just hcl|acid base reaction|acid base only|no redox with chloride|chloride* only give* hcl|chloride* only form* hcl|chloride* only produce* hcl|chloride* give* only hcl|chloride* form* only hcl|chloride* produce* only hcl|not reduced by chloride|not reduced by the chloride|isnt reduced by chloride|no reduction with chloride|chloride* does no reducing|chloride* doesnt reduce|chloride* does not reduce|chloride* dont reduce|chloride* do not reduce"]] }
];
const EXTRA2: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "What type of reaction forms HCl from NaCl and concentrated sulfuric acid?", "acid–base (proton transfer)", [["redox", "No oxidation numbers change."], ["thermal decomposition", "Two substances react."], ["displacement of chlorine", "No chlorine forms."]], "NaCl + H₂SO₄ → NaHSO₄ + HCl: sulfuric acid donates a proton; nothing is oxidised or reduced."),
  () => calc("b", "(b)", "Give the oxidation number of sulfur in hydrogen sulfide, H₂S.", { label: "Oxidation number:", answer: plain(-2), errors: [] }, 1, ["B1 −2"], "H is +1, so S is −2."),
  () => calc("b", "(b)", "Give the oxidation number of sulfur in sulfur dioxide, SO₂.", { label: "Oxidation number:", answer: plain(4), errors: [] }, 1, ["B1 +4"], "O is −2, so S is +4."),
  () => pickOne("b", "(b)", "Why is concentrated phosphoric acid used, rather than sulfuric acid, to make HBr from NaBr?", "phosphoric acid is not an oxidising agent, so the HBr isn't oxidised to bromine", [["phosphoric acid is a stronger acid", "It is a weaker acid; the point is it doesn't oxidise HBr."], ["sulfuric acid doesn't react with NaBr", "It does, but it oxidises some HBr to Br₂."], ["phosphoric acid is cheaper", "The reason is chemical: no oxidation."]], "Phosphoric acid doesn't oxidise bromide, so pure HBr forms."),
  () => pickOne("b", "(b)", "Which gas causes the smell of bad eggs when NaI reacts with concentrated sulfuric acid?", "hydrogen sulfide", [["sulfur dioxide", "SO₂ has a choking smell."], ["hydrogen iodide", "HI forms steamy fumes."], ["iodine", "Iodine gives purple fumes."]], "H₂S, where sulfur has been reduced to −2.")
];

type GS2 = { o: number[]; h: number; s: number; x: number };

export const gs2: Pattern<GS2> = {
  pick(rng) {
    return { o: rng.shuffle(OBS.map((_, i) => i)), h: rng.int(0, 1), s: rng.int(0, 2), x: rng.int(0, EXTRA2.length - 1) };
  },
  accept(p) {
    return OBS[p.o[0]][0].split(" ")[1] !== OBS[p.o[1]][0].split(" ")[1];
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const one = (k: number, id: string, label: string) => {
        const [salt, right, wrong] = OBS[k];
        return pickOne(id, label, `Solid ${salt} is treated with concentrated sulfuric acid. What would you observe?`, right, wrong, `With ${salt}: ${right}.`);
      };
      return { stem: "Concentrated sulfuric acid is added to solid halides.", parts: [one(p.o[0], "a", "(a)"), one(p.o[1], "b", "(b)")] };
    }
    if (difficulty === "medium") {
      const halide = p.h === 0 ? "bromide" : "iodide";
      const right = PROD_OF[halide];
      const select: SelectSpec = { type: "select", options: PRODUCTS.map((x) => ({ id: slug(x.replace(/₂/g, "2")), text: x })), answers: right.map((x) => slug(x.replace(/₂/g, "2"))) };
      const opts = halide === "bromide" ? S_ON.filter(([x]) => x === "SO₂") : S_ON.filter(([x]) => x === "H₂S" || x === "S");
      const [sp, on] = opts[p.s % opts.length];
      return {
        stem: `Solid sodium ${halide} is warmed with concentrated sulfuric acid.`,
        parts: [
          { id: "a", label: "(a)", stem: "Select every product that contains a halogen or sulfur and forms in this reaction.", boxes: [{ id: "s", label: "Products:", answer: select }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: right.length - 1, marks: 1 }] }, markScheme: [`2 marks for ${right.join(", ")} (score = right ticks − wrong ticks)`, "1 mark for a score one less"], explanation: halide === "bromide" ? "HBr forms first; bromide is a strong enough reducing agent to reduce some H₂SO₄ to SO₂, being oxidised to Br₂." : "HI forms first; iodide is a strong reducing agent and reduces H₂SO₄ to SO₂, S and H₂S, being oxidised to I₂." },
          calc("b", "(b)", `Give the oxidation number of sulfur in ${sp}.`, { label: "Oxidation number:", answer: plain(on), errors: [] }, 1, [`B1 ${on > 0 ? "+" : on < 0 ? "−" : ""}${Math.abs(on)}`], `Sulfur goes from +6 in H₂SO₄ to ${on > 0 ? "+" : on < 0 ? "−" : ""}${Math.abs(on)} in ${sp}.`)
        ]
      };
    }
    return {
      stem: "Concentrated sulfuric acid is added separately to solid sodium chloride, sodium bromide and sodium iodide.",
      parts: [
        explain("a", "(a)", "Use the products to compare the reducing power of the halide ions.", REDUCE, 4, "Iodide ions are the strongest reducing agent. Iodide reduces sulfur from +6 as far as −2, in H₂S. Bromide reduces sulfur only to +4, in SO₂. Chloride ions don't reduce the sulfuric acid, so only HCl forms."),
        EXTRA2[p.x]()
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GS3 · Silver nitrate tests, chlorine with alkali
// ---------------------------------------------------------------------------

const AG: Array<[string, string, string, string, string]> = [
  ["chloride", "Cl-", "white", "dissolves in dilute ammonia", "AgCl"],
  ["bromide", "Br-", "cream", "dissolves in concentrated ammonia but not dilute", "AgBr"],
  ["iodide", "I-", "yellow", "doesn't dissolve, even in concentrated ammonia", "AgI"]
];
const AGCOL = ["white", "cream", "yellow"];
const AMMONIA = ["dissolves in dilute ammonia", "dissolves in concentrated ammonia but not dilute", "doesn't dissolve, even in concentrated ammonia"];
const WHY_HNO3: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "Why is dilute nitric acid added before the silver nitrate?", "to remove carbonate (or hydroxide) ions, which would also give a precipitate", [["to make the precipitate dissolve", "The acid removes ions that would interfere."], ["to oxidise the halide ions", "Dilute nitric acid doesn't oxidise halides here."], ["to speed up the reaction", "Precipitation is already fast."]], "Carbonate and hydroxide ions would give a silver precipitate too; nitric acid removes them."),
  () => pickOne("b", "(b)", "Why is hydrochloric acid not used to acidify the solution?", "it adds chloride ions, which would give a white precipitate", [["it is too weak an acid", "It's a strong acid; the problem is the chloride ions."], ["it reacts with nitric acid", "The problem is chloride ions."], ["it would dissolve the precipitate", "It would form AgCl."]], "HCl contains Cl⁻, which would precipitate AgCl and give a false positive."),
  () => pickOne("b", "(b)", "Why is it hard to tell AgBr and AgI apart by colour alone?", "cream and yellow look similar, so ammonia solution is used to confirm", [["they are both white", "AgBr is cream and AgI yellow."], ["neither forms a precipitate", "Both form precipitates."], ["they react with each other", "The problem is the similar colours."]], "Cream and yellow are close; their different solubilities in ammonia distinguish them.")
];
const ASTAT: Array<[string, string, Array<[string, string]>, string]> = [
  ["What is the likely appearance of astatine at room temperature?", "a black solid", [["a pale green gas", "Halogens get darker and less volatile down the group."], ["an orange liquid", "That is bromine."], ["a colourless gas", "Astatine is below iodine: a dark solid."]], "Down the group the halogens become darker and their boiling temperatures rise, so astatine is a black solid."],
  ["What would happen when silver nitrate is added to sodium astatide solution?", "a yellow (darker) precipitate that doesn't dissolve in concentrated ammonia", [["a white precipitate that dissolves in dilute ammonia", "That is the chloride."], ["no precipitate", "Silver halides are insoluble."], ["a cream precipitate that dissolves in concentrated ammonia", "That is the bromide."]], "Following the trend: AgAt is coloured and even less soluble than AgI."],
  ["What would happen when hydrogen astatide is heated with a hot wire?", "it decomposes easily: the H–At bond is very weak", [["nothing: H–At is very strong", "H–X bonds weaken down the group."], ["it forms a white solid", "It decomposes to hydrogen and astatine."], ["it turns limewater milky", "That is CO₂."]], "Thermal stability of HX decreases down the group, so HAt decomposes very easily."],
  ["Would astatine react with sodium iodide solution?", "no: astatine is a weaker oxidising agent than iodine", [["yes: astatine displaces iodine", "Astatine is below iodine, so it is a weaker oxidising agent."], ["yes: it forms a white precipitate", "No displacement happens."], ["yes: it gives purple fumes", "No reaction."]], "Oxidising power decreases down the group, so astatine can't oxidise iodide."]
];
const COLD: Rx = { words: "", left: [[1, "Cl2", "aq"], [2, "NaOH", "aq"]], right: [[1, "NaCl", "aq"], [1, "NaClO", "aq"], [1, "H2O", "l"]], alt: { left: [[1, "Cl2", "aq"], [2, "OH-", "aq"]], right: [[1, "Cl-", "aq"], [1, "ClO-", "aq"], [1, "H2O", "l"]] } };
const HOT: Rx = { words: "", left: [[3, "Cl2", "aq"], [6, "NaOH", "aq"]], right: [[5, "NaCl", "aq"], [1, "NaClO3", "aq"], [3, "H2O", "l"]], alt: { left: [[3, "Cl2", "aq"], [6, "OH-", "aq"]], right: [[5, "Cl-", "aq"], [1, "ClO3-", "aq"], [3, "H2O", "l"]] } };

type GS3 = { a: number; b: number; w: number; s: number; hot: number };

export const gs3: Pattern<GS3> = {
  pick(rng) {
    return { a: rng.int(0, 2), b: rng.int(0, 2), w: rng.int(0, WHY_HNO3.length - 1), s: rng.int(0, ASTAT.length - 1), hot: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "easy" || p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const one = (k: number, id: string, label: string) => pickOne(id, label, `Acidified silver nitrate solution is added to a solution of sodium ${AG[k][0]}. What colour is the precipitate?`, AG[k][2], AGCOL.filter((c) => c !== AG[k][2]).map((c) => [c, `${AG[k][4]} is ${AG[k][2]}.`] as [string, string]).concat([["no precipitate forms", `${AG[k][4]} is insoluble.`]]), `${AG[k][4]} is a ${AG[k][2]} precipitate.`);
      return { stem: "This question is about tests for halide ions.", parts: [one(p.a, "a", "(a)"), { ...WHY_HNO3[p.w](), id: "c", label: "(c)" }, one(p.b, "b", "(b)")].sort((x, y) => x.id.localeCompare(y.id)) };
    }
    if (difficulty === "medium") {
      const [name, ion, colour, nh3, salt] = AG[p.a];
      const rx: Rx = { words: "", left: [[1, "Ag+", "aq"], [1, ion, "aq"]], right: [[1, salt, "s"]] };
      return {
        stem: `Acidified silver nitrate solution is added to a solution containing ${name} ions. A ${colour} precipitate forms.`,
        parts: [
          equationPart("a", "(a)", "Write the ionic equation for the reaction, with state symbols.", rx, true, `${equationText(rx, true)}.`),
          pickOne("b", "(b)", "What happens when ammonia solution is added to the precipitate?", nh3, AMMONIA.filter((x) => x !== nh3).map((x) => [x, `${salt}: ${nh3}.`] as [string, string]), `${salt} ${nh3}. Solubility in ammonia falls from AgCl to AgI.`),
          { ...WHY_HNO3[p.w](), id: "c", label: "(c)" }
        ]
      };
    }
    const [q, right, wrong, why] = ASTAT[p.s];
    const R = p.hot ? HOT : COLD;
    return {
      stem: "This question is about the halogens.",
      parts: [
        pickOne("a", "(a)", `Astatine is below iodine in Group 7. ${q}`, right, wrong, why),
        equationPart("b", "(b)", `Write an equation for the reaction of chlorine with ${p.hot ? "hot, concentrated" : "cold, dilute"} aqueous sodium hydroxide. State symbols are not required.`, R, false, `${equationText(R, false)} (or ionic: ${equationText(R.alt!, false)}). ${p.hot ? "Hot alkali gives chlorate(V)." : "Cold alkali gives chlorate(I)."} Chlorine is both oxidised and reduced: disproportionation.`)
      ]
    };
  }
};
