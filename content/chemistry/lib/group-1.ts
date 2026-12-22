// Group 1: the alkali metals (pattern catalogue: content/chemistry/analysis/patterns/group-1.md).
// Spec 2A on both papers; 2B (C, reactivity and electronic configuration) on Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ElectronConfigSpec, SelectSpec, WordEquationSpec } from "@/features/marking/types";
import { equationSpec, equationText, type Reaction } from "./equations";
import { cap, explain, pickOne, plain, slug, type Pattern, type Point } from "./common";

type Metal = { name: string; symbol: string; z: number; mp: number; flame: string; config: string };
const METALS: Metal[] = [
  { name: "lithium", symbol: "Li", z: 3, mp: 181, flame: "red", config: "2.1" },
  { name: "sodium", symbol: "Na", z: 11, mp: 98, flame: "yellow", config: "2.8.1" },
  { name: "potassium", symbol: "K", z: 19, mp: 63, flame: "lilac", config: "2.8.8.1" }
];

const water = (m: Metal): Reaction => ({
  words: `${cap(m.name)} reacts with water.`,
  left: [[2, m.symbol, "s", m.name], [2, "H2O", "l", "water"]],
  right: [[2, `${m.symbol}OH`, "aq", `${m.name} hydroxide`], [1, "H2", "g", "hydrogen"]]
});
const air = (m: Metal): Reaction => ({
  words: `${cap(m.name)} reacts with oxygen in the air.`,
  left: [[4, m.symbol, "s", m.name], [1, "O2", "g", "oxygen"]],
  right: [[2, `${m.symbol}2O`, "s", `${m.name} oxide`]]
});

const equationPart = (id: string, label: string, stem: string, spec: ChemEquationSpec, marks: number, markScheme: string[], explanation: string): QuestionPart => ({
  id,
  label,
  stem,
  boxes: [{ id: "eq", label: "Equation:", answer: spec }],
  rule: { kind: "regions", box: "eq", marks, partial: Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: marks - 1 - i, marks: marks - 1 - i })) },
  markScheme,
  explanation
});

// ---------------------------------------------------------------------------
// G11 · Reactions with water and air
// ---------------------------------------------------------------------------

/** [observation, which metals show it]. */
const SIGHTS: Array<[string, string[]]> = [
  ["it fizzes (bubbles of gas)", ["lithium", "sodium", "potassium"]],
  ["it floats on the water", ["lithium", "sodium", "potassium"]],
  ["it moves around on the surface", ["lithium", "sodium", "potassium"]],
  ["it melts into a ball", ["sodium", "potassium"]],
  ["it burns with a lilac flame", ["potassium"]],
  ["it sinks to the bottom", []],
  ["a white precipitate forms", []],
  ["the water turns blue without indicator", []]
];

type G11 = { m: number; rows: number[]; v: number };

export const g11: Pattern<G11> = {
  pick(rng) {
    return { m: rng.int(0, 2), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 6).sort((a, b) => a - b), v: rng.int(0, 1) };
  },
  accept(p) {
    const yes = p.rows.filter((k) => SIGHTS[k][1].includes(METALS[p.m].name)).length;
    return yes >= 2 && yes <= 4;
  },
  build(p, difficulty): QuestionContent {
    const m = METALS[p.m];
    const opts = p.rows.map((k) => SIGHTS[k]);
    const want = opts.filter(([, who]) => who.includes(m.name));
    const select: SelectSpec = { type: "select", options: opts.map(([t]) => ({ id: slug(t), text: t })), answers: want.map(([t]) => slug(t)) };
    const sights: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `A student drops a rice-sized lump of ${m.name} into a large bowl of water. Tick every observation you would expect.`,
      boxes: [{ id: "s", label: "Observations:", answer: select }],
      rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: Math.max(1, want.length - 1), marks: 1 }] },
      markScheme: [`2 marks for exactly: ${want.map(([t]) => t).join("; ")}`, `1 mark for ${Math.max(1, want.length - 1)} right (each wrong tick cancels a right one)`],
      explanation: `${cap(m.name)} is less dense than water, so it floats; it reacts to give hydrogen (fizzing) and ${m.name} hydroxide.${m.name === "lithium" ? " Lithium reacts gently and doesn't melt." : " The reaction gives out enough heat to melt the metal into a ball."}${m.name === "potassium" ? " The hydrogen ignites with a lilac flame." : ""}`
    };
    const R = water(m);
    const word: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Give the word equation for what happens when ${m.name} meets water.`,
      boxes: [{ id: "eq", label: "Word equation:", answer: { type: "word-equation", reactants: [[m.name, m.symbol], ["water", "H2O"]], products: [[`${m.name} hydroxide`, `${m.symbol}OH`], ["hydrogen", "H2"]] } satisfies WordEquationSpec }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${m.name} + water → ${m.name} hydroxide + hydrogen`],
      explanation: `${m.name} + water → ${m.name} hydroxide + hydrogen`
    };
    const ph = pickOne("c", "(c)", "When the reaction is over, a few drops of universal indicator go into the bowl. What colour do they show?", "purple, because the solution is alkaline", [["red, because the solution is acidic", `${cap(m.name)} hydroxide is an alkali.`], ["green, because the solution is neutral", `The ${m.name} hydroxide formed makes the solution alkaline.`], ["orange, because hydrogen is acidic", "Hydrogen is a gas that leaves the solution; the hydroxide makes it alkaline."]], `${cap(m.name)} hydroxide is an alkali, so the pH is about 13–14 and universal indicator turns purple (blue-purple).`);
    if (difficulty === "easy") return { stem: `${cap(m.name)} is a Group 1 metal.`, parts: p.v === 0 ? [sights, { ...ph, id: "b", label: "(b)" }] : [sights, word] };
    if (difficulty === "medium") {
      return {
        stem: `${cap(m.name)} reacts with water.`,
        parts: [
          word,
          equationPart("c", "(c)", `Write the balanced equation for the reaction of ${m.name} with water.`, equationSpec(R, ["formulae", "balance"], false), 2, ["M1 correct formulae", "M2 balanced", equationText(R, false)], `${equationText(R, false)}. Each formula unit of the hydroxide needs one metal atom; two of them release one \\(\\mathrm{H_2}\\) molecule.`),
          { ...ph, id: "d", label: "(d)" }
        ].map((x, i) => ({ ...x, id: "abc"[i], label: `(${"abc"[i]})` }))
      };
    }
    const A = air(m);
    const R2 = p.v === 0 ? R : A;
    return {
      stem: p.v === 0 ? `${cap(m.name)} reacts with water.` : `A piece of ${m.name} is cut with a knife. The shiny surface quickly goes dull as it reacts with oxygen in the air to form ${m.name} oxide.`,
      parts: [
        equationPart("a", "(a)", `Write the balanced equation for the reaction${p.v === 0 ? ` of ${m.name} with water` : ` of ${m.name} with oxygen`}, including state symbols.`, equationSpec(R2, ["formulae", "balance", "states"], true), 3, ["M1 correct formulae", "M2 balanced", "M3 state symbols", equationText(R2, true)], `${equationText(R2, true)}.`),
        p.v === 0
          ? pickOne("b", "(b)", `How would the reaction of rubidium with water compare with the reaction of ${m.name}?`, "more vigorous, because reactivity increases down Group 1", [["less vigorous, because rubidium is further down the group", "Reactivity increases down Group 1."], ["the same, because they are both in Group 1", "They react the same way, but rubidium reacts faster."], ["no reaction, because rubidium is too dense", "All the Group 1 metals react with water."]], "Reactivity increases down Group 1, so rubidium reacts more vigorously (it can explode).")
          : pickOne("b", "(b)", `Why is ${m.name} stored under oil?`, "to stop it reacting with oxygen and water vapour in the air", [["to stop it evaporating", "The metal is a solid; it doesn't evaporate."], ["to keep it cool so it doesn't melt", "Its melting point is well above room temperature."], ["to make it easier to cut", "Oil is there to keep air and moisture away."]], "Group 1 metals react quickly with oxygen and water vapour, so they are kept under oil.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// G12 · Trends and predictions
// ---------------------------------------------------------------------------

type G12 = { hide: number; v: number };

export const g12: Pattern<G12> = {
  pick(rng) {
    return { hide: rng.int(0, 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const target = p.hide === 0 ? { name: "rubidium", mp: 39, lo: 0, hi: 62 } : { name: "caesium", mp: 28, lo: 0, hi: 62 };
    const table = METALS.map((m) => `${m.name}: ${m.mp} °C`).join("\n");
    const trend = pickOne("a", "(a)", "How does the reactivity of the Group 1 metals change down the group?", "it increases", [["it decreases", "The metals react more vigorously further down the group."], ["it stays the same", "Potassium reacts much more vigorously than lithium."], ["it increases, then decreases", "The trend is steady down the group."]], "Reactivity increases down Group 1: lithium fizzes steadily, sodium melts into a ball and potassium ignites.");
    const mpTrend = pickOne("b", "(b)", "Describe the trend in melting point down Group 1.", "it decreases", [["it increases", "Look at the data: lithium melts at the highest temperature."], ["it stays the same", "The melting points differ by more than 100 °C."], ["there is no pattern", "The melting point falls steadily from lithium to potassium."]], "The melting point decreases down Group 1.");
    const predict: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: `Predict the melting point of ${target.name}.`,
      boxes: [{ id: "v", label: "Melting point (°C):", answer: { ...plain(target.mp), accuracy: { kind: "range", min: target.lo, max: target.hi } } }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 any value from ${target.lo} to ${target.hi} °C (actual ${target.mp} °C)`],
      explanation: `The melting point falls down the group, so ${target.name} melts below potassium (63 °C). Its actual melting point is ${target.mp} °C.`
    };
    const stem = `The melting points of three Group 1 metals are:\n${table}`;
    if (difficulty === "easy") return { stem, parts: [trend, mpTrend] };
    if (difficulty === "medium") return { stem, parts: [trend, predict].map((x, i) => ({ ...x, id: "ab"[i], label: `(${"ab"[i]})` })) };
    const extra = [
      pickOne("c", "(c)", `Which is the formula of ${target.name} hydroxide?`, `${target.name === "rubidium" ? "RbOH" : "CsOH"}`, [[target.name === "rubidium" ? "Rb(OH)2" : "Cs(OH)2", "Group 1 ions are 1+, so one hydroxide ion is enough."], [target.name === "rubidium" ? "Rb2OH" : "Cs2OH", "One 1+ ion balances one OH⁻ ion."], [target.name === "rubidium" ? "RbO" : "CsO", "That is not a hydroxide."]], `Group 1 metals form 1+ ions, so the hydroxide is ${target.name === "rubidium" ? "RbOH" : "CsOH"}.`),
      pickOne("c", "(c)", `What gas is made when ${target.name} reacts with water?`, "hydrogen", [["oxygen", "The metal takes the oxygen into the hydroxide; hydrogen is released."], ["carbon dioxide", "There is no carbon in the reactants."], ["chlorine", "There is no chlorine in the reactants."]], "Every Group 1 metal gives a hydroxide and hydrogen with water."),
      pickOne("c", "(c)", `What would you see when ${target.name} is added to water?`, "a violent reaction; it may explode", [["a slow fizzing that stops after a few minutes", "That is like lithium; reactivity increases down the group."], ["no reaction", "All the Group 1 metals react with water."], ["a white precipitate forms", "The hydroxide is soluble."]], "Reactivity increases down Group 1, so it reacts violently, even explosively.")
    ][p.v];
    return { stem, parts: [{ ...predict, id: "a", label: "(a)" }, { ...extra, id: "b", label: "(b)" }] };
  }
};

// ---------------------------------------------------------------------------
// G13 · Reactivity and electronic configuration (C, Paper 2)
// ---------------------------------------------------------------------------

export const DOWN: Point[] = [
  { id: "shells", text: "Down the group the atoms have more shells, so the outer electron is further from the nucleus", accept: [["more shells|more energy levels|larger atom|bigger atom|atoms get bigger|atoms are bigger|larger radius|bigger radius|further from|farther from|further away|further out|more orbits", "electron*|nucleus|shell*|atom*|radius|outer"]], reject: [["closer to the nucleus|nearer the nucleus|fewer shells|smaller atom"]] },
  { id: "attraction", text: "so the attraction between the nucleus and the outer electron is weaker (more shielding)", accept: [["weaker|less|lower attraction|lower force|decreas*|reduc*", "attract*|pull|hold|force*"], ["more|increas*|greater", "shield*"]], reject: [["stronger attraction|attraction increases|more attraction|attraction is stronger|pulls harder|pull harder|pulls more strongly|pulls it more|stronger pull|more strongly|holds it more tightly|held more tightly"]] },
  { id: "lose", text: "so the outer electron is lost more easily", accept: [["lost|lose*|losing|given away|give away|removed|loses", "easi*|more readily|less energy|more easily|quicker"]], reject: [["gain*|gains electrons|gain an electron|lost less easily|harder to lose"]] }
];

type G13 = { m: number; v: number; ion: number };
const PAIRS = [["potassium", "sodium"], ["sodium", "lithium"], ["potassium", "lithium"], ["rubidium", "potassium"], ["caesium", "sodium"]];

export const g13: Pattern<G13> = {
  pick(rng) {
    return { m: rng.int(0, 2), v: rng.int(0, 4), ion: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const m = METALS[p.m];
    const ionCfg = m.config.split(".").slice(0, -1).join(".");
    const cfg: ElectronConfigSpec = { type: "electron-config", value: m.config };
    const config: QuestionPart =
      difficulty === "medium" && p.ion === 1
        ? {
            id: "a",
            label: "(a)",
            stem: `Give the electronic configuration of the ${m.name} ion, \\(\\mathrm{${m.symbol}^{+}}\\) (atomic number ${m.z}).`,
            boxes: [{ id: "c", label: "Configuration:", answer: { type: "electron-config", value: ionCfg }, commonErrors: [{ match: cfg, feedback: "That is the atom. The ion has lost its outer electron." }] }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${ionCfg}`],
            explanation: `The atom is ${m.config}; it loses its one outer electron, leaving ${ionCfg}.`
          }
        : {
            id: "a",
            label: "(a)",
            stem: `Give the electronic configuration of ${m.name} (atomic number ${m.z}).`,
            boxes: [{ id: "c", label: "Configuration:", answer: cfg }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${m.config}`],
            explanation: `${cap(m.name)} has ${m.z} electrons: ${m.config}. Like every Group 1 atom it has one electron in its outer shell.`
          };
    const lose = pickOne("b", "(b)", "What happens to a Group 1 atom when it reacts?", "it loses its one outer electron to form a 1+ ion", [["it gains one electron to form a 1− ion", "Metals lose electrons; gaining electrons is what non-metals do."], ["it shares its outer electron", "Group 1 metals form ionic compounds; they don't share electrons."], ["it loses all its electrons", "Only the outer electron is lost."]], "Group 1 atoms lose their single outer electron to form 1+ ions.");
    const full = explain("b", "(b)", "Explain why reactivity increases down Group 1.", DOWN, 3, "Down the group the atoms have more shells, so the outer electron is further from the nucleus and more shielded; the attraction is weaker, so the outer electron is lost more easily.");
    if (difficulty === "easy") return { stem: "This question is about Group 1 metals.", parts: [config, lose] };
    if (difficulty === "medium") return { stem: "This question is about Group 1 metals.", parts: [config, { ...full, stem: `Explain why ${PAIRS[p.v][0]} is more reactive than ${PAIRS[p.v][1]}.`, rule: { kind: "points", box: "x", marks: 2 }, markScheme: ["Any two from:", ...full.markScheme.filter((l) => l.startsWith("B1"))] }] };
    return { stem: "This question is about Group 1 metals.", parts: [{ ...lose, id: "a", label: "(a)" }, full] };
  }
};
