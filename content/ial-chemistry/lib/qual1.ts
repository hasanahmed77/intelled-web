// Unit 3 qualitative tests: ions, gases and organic functional groups
// (pattern catalogue: content/ial-chemistry/analysis/patterns/qualitative-tests-i.md). Spec 3A, 3B.
import type { QuestionContent } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { hashChoice, pickOne, type Pattern } from "./common";
import { equationPart, type Rx } from "./equations";

const FLAME: Array<[string, string]> = [["Li⁺", "red (crimson)"], ["Na⁺", "yellow"], ["K⁺", "lilac"], ["Ca²⁺", "orange-red (brick red)"], ["Sr²⁺", "red (crimson)"], ["Ba²⁺", "pale green"], ["Rb⁺", "red-violet"]];
const FLAME_COLOURS = ["red (crimson)", "yellow", "lilac", "orange-red (brick red)", "pale green", "red-violet"];
const HALIDE: Array<[string, string, string, string, Rx, string]> = [
  ["Cl⁻", "white", "dissolves in dilute ammonia", "AgCl", { words: "", left: [[1, "Ag+", "aq"], [1, "Cl-", "aq"]], right: [[1, "AgCl", "s"]] }, "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)"],
  ["Br⁻", "cream", "dissolves in concentrated ammonia but not dilute", "AgBr", { words: "", left: [[1, "Ag+", "aq"], [1, "Br-", "aq"]], right: [[1, "AgBr", "s"]] }, "Ag⁺(aq) + Br⁻(aq) → AgBr(s)"],
  ["I⁻", "yellow", "doesn't dissolve in concentrated ammonia", "AgI", { words: "", left: [[1, "Ag+", "aq"], [1, "I-", "aq"]], right: [[1, "AgI", "s"]] }, "Ag⁺(aq) + I⁻(aq) → AgI(s)"]
];
const GASES: Array<[string, string]> = [
  ["oxygen", "relights a glowing splint"], ["hydrogen", "burns with a squeaky pop with a lighted splint"], ["carbon dioxide", "turns limewater milky"],
  ["ammonia", "turns damp red litmus paper blue"], ["hydrogen chloride", "turns damp blue litmus red and gives white fumes with ammonia"], ["chlorine", "bleaches damp litmus paper"]
];
const ION_TESTS: Array<[string, string, Array<[string, string]>, string]> = [
  ["How is the presence of sulfate ions confirmed?", "add dilute hydrochloric acid then barium chloride solution: a white precipitate", [["add silver nitrate solution: a white precipitate", "That tests for chloride."], ["add barium chloride then sulfuric acid", "Sulfuric acid contains sulfate ions."], ["add sodium hydroxide and warm: a gas turns litmus blue", "That tests for ammonium."]], "Acid removes carbonate; BaSO₄ is a white precipitate."],
  ["How is the presence of ammonium ions confirmed?", "warm with sodium hydroxide solution: the gas turns damp red litmus paper blue", [["add dilute acid: the gas turns limewater milky", "That tests for carbonate."], ["warm with acid: the gas turns damp blue litmus red", "Ammonia is released by alkali and is alkaline."], ["add silver nitrate: a white precipitate", "That tests for chloride."]], "NH₄⁺ + OH⁻ → NH₃ + H₂O; ammonia is alkaline."],
  ["How can carbonate be told apart from hydrogencarbonate in solution?", "add magnesium sulfate solution: carbonate gives a white precipitate at once, hydrogencarbonate only on heating", [["add dilute acid: only carbonate fizzes", "Both fizz with acid."], ["add limewater directly to the solution", "Test the gas, not the solution."], ["do a flame test", "Flame tests identify cations."]], "MgCO₃ precipitates from carbonate; Mg(HCO₃)₂ is soluble until heated."],
  ["Why is dilute nitric acid added before silver nitrate in a halide test?", "to remove carbonate (or other) ions that would also give a precipitate", [["to make the precipitate dissolve", "It removes interfering ions."], ["hydrochloric acid would work just as well", "HCl adds chloride ions, giving a false positive."], ["to oxidise the halide ions", "Nitric acid is added to remove carbonate."]], "Carbonate would give Ag₂CO₃; HCl or H₂SO₄ can't be used because they add Cl⁻ or SO₄²⁻."],
  ["Why is a nichrome (or platinum) wire dipped in concentrated hydrochloric acid before a flame test?", "to clean it, so no other ion colours the flame", [["to make the flame hotter", "The acid cleans the wire."], ["to dissolve the wire", "Nichrome is unreactive; the acid removes contaminants."], ["to react with the cation", "It cleans the wire (and forms volatile chlorides)."]], "Clean the wire until it gives no colour to the flame."]
];

type TF1 = { f: number; h: number; g: number; t: number };

export const tf1: Pattern<TF1> = {
  pick(rng) {
    return { f: rng.int(0, FLAME.length - 1), h: rng.int(0, HALIDE.length - 1), g: rng.int(0, GASES.length - 1), t: rng.int(0, ION_TESTS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [ion, col] = FLAME[p.f];
    const [hal, pcol, nh3, , rx, rtext] = HALIDE[p.h];
    if (difficulty === "easy") {
      return {
        stem: "Tests are carried out on an inorganic salt.",
        parts: [
          pickOne("a", "(a)", `What colour does ${ion} give in a flame test?`, col, FLAME_COLOURS.filter((c) => c !== col).slice(0, 3).map((c) => [c, "Li⁺/Sr²⁺ red, Na⁺ yellow, K⁺ lilac, Ca²⁺ orange-red, Ba²⁺ pale green."] as [string, string]), `${ion}: ${col}.`),
          pickOne("b", "(b)", `What colour precipitate forms when acidified silver nitrate is added to a solution of ${hal} ions?`, pcol, HALIDE.filter((x) => x[1] !== pcol).map((x) => [x[1], `That is ${x[0]}.`] as [string, string]).concat([["no precipitate", "All three halides give a precipitate (fluoride doesn't)."]]), `${hal} gives a ${pcol} precipitate of ${HALIDE[p.h][3]}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const [gas, test] = GASES[p.g];
      const [q, r, w, y] = ION_TESTS[p.t];
      return {
        stem: "A student identifies ions and gases.",
        parts: [
          pickOne("a", "(a)", q, r, w, y),
          pickOne("b", "(b)", `What is the test for ${gas}?`, test, GASES.filter((x) => x[0] !== gas).slice(0, 3).map((x) => [x[1], `That is the test for ${x[0]}.`] as [string, string]), `${gas[0].toUpperCase() + gas.slice(1)}: ${test}.`)
        ]
      };
    }
    return {
      stem: `A solution gives a ${pcol} precipitate with dilute nitric acid and silver nitrate.`,
      parts: [
        equationPart("a", "(a)", "Write the ionic equation for the formation of the precipitate, with state symbols.", rx, true, `${rtext}.`),
        hashChoice("b", "(b)", "Which observation confirms the halide with ammonia solution?", `the precipitate ${nh3}`, HALIDE.filter((x) => x[0] !== hal).map((x) => [`the precipitate ${x[2]}`, `That behaviour is shown by ${x[0]}.`] as [string, string]), `${hal}: ${pcol} precipitate that ${nh3}.`),
        pickOne("c", "(c)", ION_TESTS[3][0], ION_TESTS[3][1], ION_TESTS[3][2], ION_TESTS[3][3])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TF2 · Organic functional groups
// ---------------------------------------------------------------------------

const TESTS = [
  { id: "br2", text: "bromine water", pos: "orange to colourless", groups: ["alkene"] },
  { id: "pcl5", text: "phosphorus(V) chloride", pos: "steamy fumes (HCl)", groups: ["alcohol", "carboxylic acid"] },
  { id: "dichrom", text: "acidified potassium dichromate(VI), warmed", pos: "orange to green", groups: ["primary alcohol", "secondary alcohol", "aldehyde"] },
  { id: "fehling", text: "Fehling's solution, warmed", pos: "blue solution to red precipitate", groups: ["aldehyde"] },
  { id: "carb", text: "sodium hydrogencarbonate solution", pos: "effervescence; the gas turns limewater milky", groups: ["carboxylic acid"] },
  { id: "agno3", text: "warm with NaOH(aq), then acidify with dilute HNO₃ and add AgNO₃(aq)", pos: "a precipitate (white, cream or yellow)", groups: ["halogenoalkane"] }
];
const COMPOUNDS: Array<[string, string[]]> = [
  ["propan-1-ol", ["alcohol", "primary alcohol"]], ["propan-2-ol", ["alcohol", "secondary alcohol"]], ["2-methylpropan-2-ol", ["alcohol"]],
  ["propanal", ["aldehyde"]], ["propanoic acid", ["carboxylic acid"]], ["but-1-ene", ["alkene"]], ["1-bromobutane", ["halogenoalkane"]],
  ["prop-2-en-1-ol", ["alkene", "alcohol", "primary alcohol"]], ["butanal", ["aldehyde"]], ["ethanoic acid", ["carboxylic acid"]]
];
const positives = (groups: string[]) => TESTS.filter((t) => t.groups.some((g) => groups.includes(g)));

type TF2 = { c: number; k: number };

export const tf2: Pattern<TF2> = {
  pick(rng) {
    return { c: rng.int(0, COMPOUNDS.length - 1), k: rng.int(0, TESTS.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "easy") return positives(COMPOUNDS[p.c][1]).length > 0;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const [name, groups] = COMPOUNDS[p.c];
    const pos = positives(groups);
    if (difficulty === "easy") {
      const T = TESTS[p.k];
      const yes = pos.includes(T);
      return {
        stem: `${T.text[0].toUpperCase() + T.text.slice(1)} is added to ${name}.`,
        parts: [pickOne("a", "(a)", "What is seen?", yes ? T.pos : "no visible change", [[yes ? "no visible change" : T.pos, yes ? `${name[0].toUpperCase() + name.slice(1)} contains a group that reacts.` : `${name[0].toUpperCase() + name.slice(1)} has no group that reacts with this reagent.`], ...TESTS.filter((x) => x.pos !== T.pos).slice(0, 2).map((x) => [x.pos, `That is the positive result with ${x.text}.`] as [string, string])], yes ? `Positive: ${T.pos}.` : "No reaction: the compound lacks that functional group.")]
      };
    }
    const sel: SelectSpec = { type: "select", options: TESTS.map((t) => ({ id: t.id, text: `${t.text}: ${t.pos}` })), answers: pos.map((t) => t.id) };
    if (difficulty === "medium") {
      return {
        stem: `A sample of ${name} is tested.`,
        parts: [{ id: "a", label: "(a)", stem: "Select every positive result.", boxes: [{ id: "s", label: "Positive results:", answer: sel }], rule: pos.length > 1 ? { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: pos.length - 1, marks: 1 }] } : { kind: "all", marks: 1 }, markScheme: [`${pos.length > 1 ? "2 marks" : "B1"} for: ${pos.map((t) => t.text).join("; ")} (score = right ticks − wrong ticks)`, ...(pos.length > 1 ? ["1 mark for a score one less"] : [])], explanation: `${name[0].toUpperCase() + name.slice(1)}: ${pos.map((t) => `${t.text} (${t.pos})`).join("; ")}.${name === "2-methylpropan-2-ol" ? " Tertiary alcohols aren't oxidised by dichromate." : ""}` }]
      };
    }
    const tests = TESTS.filter((t) => t !== TESTS[p.k]).slice(0, 3);
    const results = tests.map((t) => `${t.text[0].toUpperCase() + t.text.slice(1)}: ${pos.includes(t) ? t.pos : "no change"}`);
    const fits = COMPOUNDS.filter(([, g]) => tests.every((t) => positives(g).includes(t) === pos.includes(t))).map(([n]) => n);
    const wrongs = COMPOUNDS.filter(([n]) => !fits.includes(n)).slice((p.k + p.c) % 3, ((p.k + p.c) % 3) + 3).map(([n, g]) => [n, `${n[0].toUpperCase() + n.slice(1)} would give: ${tests.map((t) => (positives(g).includes(t) ? t.pos : "no change")).join("; ")}.`] as [string, string]);
    return {
      stem: `An unknown organic liquid gives these results. ${results.join(". ")}.`,
      parts: [pickOne("a", "(a)", "Which compound could it be?", fits[0], wrongs, `Only ${fits.join(" or ")} fit${fits.length > 1 ? "" : "s"} all three results.`)]
    };
  }
};
