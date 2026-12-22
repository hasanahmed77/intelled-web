// Chemical tests (pattern catalogue: content/chemistry/analysis/patterns/chemical-tests.md). Spec 2L, both papers.
import type { QuestionContent } from "@/features/content/template";
import { cap, explain, matchUp, pickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// CT1 · Gas tests
// ---------------------------------------------------------------------------

type Gas = { name: string; test: string; result: string; points: Point[] };
const GASES: Gas[] = [
  { name: "hydrogen", test: "a lighted splint", result: "burns with a squeaky pop", points: [
    { id: "test", text: "Hold a lighted (burning) splint at the mouth of the tube", accept: [["lit|lighted|burning|flame|flaming", "splint"]], reject: [["glowing"]] },
    { id: "result", text: "the lighted splint gives a (squeaky) pop", accept: [["lit|lighted|burning|flame|flaming|splint", "pop*|squeak*"]], reject: [["relight*|glowing"]] }] },
  { name: "oxygen", test: "a glowing splint", result: "relights", points: [
    { id: "test", text: "Put a glowing splint into the gas", accept: [["glowing|smouldering|smoldering", "splint"]], reject: [["lit splint|lighted splint|burning splint"]] },
    { id: "result", text: "the glowing splint relights", accept: [["glowing|smouldering|smoldering", "relight*|re-light*|reignite*|re-ignite*|bursts into flame|catches fire|lights up|flames up"]], reject: [["pop*|lit splint|lighted splint|burning splint"]] }] },
  { name: "carbon dioxide", test: "limewater", result: "turns milky", points: [
    { id: "test", text: "Bubble the gas through limewater (calcium hydroxide solution)", accept: [["limewater|lime water|calcium hydroxide"]] },
    { id: "result", text: "the limewater turns milky (cloudy)", accept: [["limewater|lime water|calcium hydroxide", "milky|cloudy|white precipitate|turbid|chalky|white"]], reject: [["turns blue|turns red|bleach*"]] }] },
  { name: "ammonia", test: "damp red litmus paper", result: "turns blue", points: [
    { id: "test", text: "Hold damp red litmus paper in the gas", accept: [["red litmus|universal indicator|indicator paper"]], reject: [["blue litmus"]] },
    { id: "result", text: "the red litmus paper turns blue", accept: [["red litmus|universal indicator|indicator paper|litmus", "blue|purple"]], reject: [["turns red|bleach*|turns white|blue litmus"]] }] },
  { name: "chlorine", test: "damp blue litmus paper", result: "turns red, then white (bleached)", points: [
    { id: "test", text: "Hold damp blue litmus paper in the gas", accept: [["litmus|indicator paper|universal indicator"]] },
    { id: "result", text: "the litmus paper is bleached (turns white)", accept: [["litmus|indicator paper|universal indicator", "bleach*|white|decolouri*|decolori*|loses its colour|loses colour"]], reject: [["turns blue|milky"]] }] }
];

type CT1 = { gases: number[]; g: number };

export const ct1: Pattern<CT1> = {
  pick(rng) {
    return { gases: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 4), g: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const chosen = p.gases.map((i) => GASES[i]);
    const spare = GASES.find((x) => !p.gases.includes(GASES.indexOf(x)))!;
    if (difficulty === "easy") {
      return {
        stem: "This question is about tests for gases.",
        parts: [matchUp("a", "(a)", "Draw a line from each gas to its test and result.", chosen.map((x) => [x.name, `${x.test}: ${x.result}`] as [string, string]), 3, GASES.map((x) => `${x.name}: ${x.test} ${x.result}`).join("; ") + ".", [`${spare.test}: ${spare.result}`])]
      };
    }
    const g = GASES[p.g];
    const describe = explain("a", "(a)", `Describe the test for ${g.name} and give the result.`, g.points, 2, `${g.points[0].text}: ${g.points[1].text}.`);
    describe.markScheme = [`B1 test: ${g.points[0].text}`, `B1 result: ${g.points[1].text} (only with the right test)`];
    if (difficulty === "medium") {
      const g2 = GASES[(p.g + 1 + (p.gases[0] % 4)) % 5];
      return { stem: "This question is about tests for gases.", parts: [describe, pickOne("b", "(b)", `Which gas ${g2.test === "limewater" ? "turns limewater milky" : `makes ${g2.test} ${g2.result.replace("turns", "turn").replace("burns", "burn").replace("relights", "relight")}`}?`, g2.name, GASES.filter((x) => x !== g2).slice(0, 3).map((x) => [x.name, `${cap(x.name)}: ${x.test}, ${x.result}.`] as [string, string]), `${cap(g2.name)}: ${g2.test}, ${g2.result}.`)] };
    }
    const [a, b] = [GASES[p.gases[0]], GASES[p.gases[1]]];
    return {
      stem: `A student tests two gases, P and Q.\nGas P: ${a.test === "limewater" ? "bubbled through limewater, it turns milky" : `${a.test} ${a.result}`}.\nGas Q: ${b.test === "limewater" ? "bubbled through limewater, it turns milky" : `${b.test} ${b.result}`}.`,
      parts: [
        pickOne("a", "(a)", "Identify gas P.", a.name, GASES.filter((x) => x !== a).slice(0, 3).map((x) => [x.name, `${cap(x.name)}: ${x.test}, ${x.result}.`] as [string, string]), `${cap(a.name)}: ${a.test}, ${a.result}.`),
        { ...explain("b", "(b)", `Gas Q is ${b.name}. Describe a test to confirm it.`, b.points, 2, `${b.points[0].text}: ${b.points[1].text}.`), markScheme: [`B1 test: ${b.points[0].text}`, `B1 result: ${b.points[1].text} (only with the right test)`] }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CT2 · Flame tests and tests for cations
// ---------------------------------------------------------------------------

const FLAMES: Array<[string, string]> = [["lithium (Li⁺)", "red"], ["sodium (Na⁺)", "yellow"], ["potassium (K⁺)", "lilac"], ["calcium (Ca²⁺)", "orange-red"], ["copper(II) (Cu²⁺)", "blue-green"]];
const PPT: Array<[string, string]> = [["copper(II) (Cu²⁺)", "a blue precipitate"], ["iron(II) (Fe²⁺)", "a green precipitate"], ["iron(III) (Fe³⁺)", "an orange-brown precipitate"], ["ammonium (NH₄⁺)", "no precipitate; on warming, a gas that turns damp red litmus blue"]];
export const FLAME_METHOD: Point[] = [
  { id: "wire", text: "Dip a clean (nichrome or platinum) wire loop in the solid (moistened with hydrochloric acid)", accept: [["wire|loop|splint|nichrome|platinum|rod"]] },
  { id: "flame", text: "Hold it in a (blue, roaring) Bunsen flame and note the colour", accept: [["flame|bunsen|burner", "hold*|put|place*|heat*|in|into"]] }
];

type CT2 = { rows: number[]; c: number; f: number };

export const ct2: Pattern<CT2> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 4), c: rng.int(0, 3), f: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const spare = FLAMES.find((_, i) => !p.rows.includes(i))!;
    const flames = matchUp("a", "(a)", "Draw a line from each metal ion to its flame-test colour.", p.rows.map((i) => FLAMES[i]), 3, FLAMES.map(([a, b]) => `${a}: ${b}`).join("; ") + ".", [spare[1] === "yellow" ? "green" : "white"]);
    const [ion, ppt] = PPT[p.c];
    const naoh = pickOne("b", "(b)", `Sodium hydroxide solution is added to a solution containing ${ion} ions. What is seen?`, ppt, PPT.filter(([i]) => i !== ion).map(([i, t]) => [t, `That is the result for ${i} ions.`] as [string, string]), `${cap(ion)} ions with sodium hydroxide: ${ppt}.`);
    if (difficulty === "easy") return { stem: "This question is about tests for metal ions.", parts: [flames, naoh] };
    if (difficulty === "medium") return { stem: "This question is about tests for metal ions.", parts: [{ ...naoh, id: "a", label: "(a)" }, explain("b", "(b)", "Describe how to carry out a flame test on a solid.", FLAME_METHOD, 2, "Dip a clean wire loop (moistened with hydrochloric acid) in the solid and hold it in a blue Bunsen flame; note the colour.")] };
    const [fIon, colour] = FLAMES[p.f];
    const name = (x: string) => x.replace(/ \(.*\)/, "");
    return {
      stem: `A student tests two salts, R and S.\nSalt R gives a ${colour} flame.\nWith sodium hydroxide solution, a solution of salt S gives ${ppt}.`,
      parts: [
        pickOne("a", "(a)", "Which metal ion is in salt R?", fIon, FLAMES.filter(([i]) => i !== fIon).slice(0, 3).map(([i, c]) => [i, `${cap(name(i))} gives a ${c} flame.`] as [string, string]), `A ${colour} flame shows ${fIon} ions.`),
        pickOne("b", "(b)", "Which positive ion is in salt S?", ion, PPT.filter(([i]) => i !== ion).map(([i, t]) => [i, `${cap(name(i))} ions give ${t}.`] as [string, string]), `${cap(ppt)} shows ${ion} ions.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CT3 · Tests for anions and for water
// ---------------------------------------------------------------------------

const ANIONS: Array<[string, string, string]> = [
  ["chloride (Cl⁻)", "add dilute nitric acid, then silver nitrate solution", "a white precipitate"],
  ["bromide (Br⁻)", "add dilute nitric acid, then silver nitrate solution", "a cream precipitate"],
  ["iodide (I⁻)", "add dilute nitric acid, then silver nitrate solution", "a yellow precipitate"],
  ["sulfate (SO₄²⁻)", "add dilute hydrochloric acid, then barium chloride solution", "a white precipitate"],
  ["carbonate (CO₃²⁻)", "add dilute acid and bubble the gas through limewater", "bubbles; the limewater turns milky"]
];
const METALS: Array<[string, string]> = [["sodium", "yellow"], ["potassium", "lilac"], ["lithium", "red"], ["calcium", "orange-red"], ["copper(II)", "blue-green"]];

type CT3 = { a: number; m: number; v: number };

export const ct3: Pattern<CT3> = {
  pick(rng) {
    return { a: rng.int(0, 4), m: rng.int(0, 4), v: rng.int(0, 2) };
  },
  accept(p) {
    // calcium and copper(II) carbonates are insoluble: keep salts that dissolve for the tests
    return !(p.a === 4 && p.m >= 3) && !(p.a === 3 && p.m === 3);
  },
  build(p, difficulty): QuestionContent {
    const [ion, test, result] = ANIONS[p.a];
    const name = ion.replace(/ \(.*\)/, "");
    const res = pickOne("a", "(a)", `A solution contains ${ion} ions. The student tests it: ${test}. What is seen?`, result, [...new Set(ANIONS.map(([, , r]) => r))].filter((r) => r !== result).slice(0, 3).map((r) => [r, "That result shows a different ion."] as [string, string]), `${cap(name)} ions: ${result}.`);
    const water = [
      pickOne("b", "(b)", "Which chemical test shows that a liquid contains water?", "anhydrous copper(II) sulfate turns from white to blue", [["anhydrous copper(II) sulfate turns from blue to white", "The anhydrous solid is white and turns blue with water."], ["limewater turns milky", "That is the test for carbon dioxide."], ["the liquid boils at 100 °C", "That is a test for purity, a physical test."]], "Water turns white anhydrous copper(II) sulfate blue."),
      pickOne("b", "(b)", "How can you show that a sample of water is pure?", "it boils at exactly 100 °C (and freezes at 0 °C)", [["it turns anhydrous copper(II) sulfate blue", "That shows water is present, not that it is pure."], ["it is colourless", "Many impure solutions are colourless."], ["it has a pH of 7", "Salt solutions can also be neutral."]], "Pure water has a sharp boiling point of 100 °C and melting point of 0 °C."),
      pickOne("b", "(b)", "Why is dilute nitric acid added before the silver nitrate solution?", "to remove carbonate ions, which would also give a precipitate", [["to make the precipitate dissolve", "The acid removes ions that would give a false positive."], ["to add chloride ions", "Nitric acid adds no chloride; hydrochloric acid would."], ["to speed up the reaction", "The acid is there to remove carbonate ions."]], "Carbonate ions also form a precipitate with silver ions, so they are removed first with nitric acid (not hydrochloric acid, which would add chloride ions).")
    ][p.v];
    if (difficulty === "easy") return { stem: "This question is about tests for negative ions.", parts: [res, water] };
    if (difficulty === "medium") {
      const why = p.a <= 2
        ? pickOne("b", "(b)", "Why is hydrochloric acid not used instead of nitric acid in this test?", "it contains chloride ions, which would give a white precipitate", [["it is too strong", "The problem is the chloride ions it adds."], ["it reacts with silver nitrate to give a gas", "It adds chloride ions, giving a white precipitate."], ["it dissolves the precipitate", "It adds chloride ions, giving a false positive."]], "Hydrochloric acid adds chloride ions, which would form silver chloride whatever the sample.")
        : p.a === 3
          ? pickOne("b", "(b)", "Why is sulfuric acid not used in this test?", "it contains sulfate ions, which would give a white precipitate", [["it is too strong", "The problem is the sulfate ions it adds."], ["it reacts with barium chloride to give a gas", "It adds sulfate ions, giving a white precipitate."], ["it dissolves the precipitate", "It adds sulfate ions, giving a false positive."]], "Sulfuric acid adds sulfate ions, which would form barium sulfate whatever the sample.")
          : pickOne("b", "(b)", "Which gas is given off?", "carbon dioxide", [["hydrogen", "Metals give hydrogen with acids; carbonates give carbon dioxide."], ["oxygen", "Carbonates release carbon dioxide."], ["chlorine", "Carbonates release carbon dioxide."]], "Carbonate + acid → salt + water + carbon dioxide.");
      return { stem: "This question is about tests for negative ions.", parts: [{ ...res, stem: `Describe the result when a solution containing ${ion} ions is tested: ${test}.` }, why] };
    }
    const [metal, colour] = METALS[p.m];
    const salt = `${metal} ${name}`;
    return {
      stem: `A solid, Z, is tested.\nFlame test: ${colour} flame.\n${cap(test)}: ${result}.`,
      parts: [
        pickOne("a", "(a)", "Identify solid Z.", salt, [[`${metal} ${ANIONS[(p.a + 1) % 5][0].replace(/ \(.*\)/, "")}`, "Check the anion test result."], [`${METALS[(p.m + 1) % 5][0]} ${name}`, "Check the flame colour."], [`${METALS[(p.m + 2) % 5][0]} ${ANIONS[(p.a + 2) % 5][0].replace(/ \(.*\)/, "")}`, "Check both results."]], `${cap(colour)} flame: ${metal}. ${cap(result)}: ${name}. So Z is ${salt}.`),
        water
      ]
    };
  }
};
