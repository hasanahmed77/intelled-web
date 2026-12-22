// The Periodic Table (pattern catalogue: content/chemistry/analysis/patterns/periodic-table.md). Spec 1F
// (1.18–1.24), both papers. Electronic configurations use the electron-config answer type (M-22).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ElectronConfigSpec } from "@/features/marking/types";
import { ATOMIC_NUMBER, ELEMENT_NAME, explain, pickOne, plain, tickOne, type Pattern, type Point } from "./common";

const FIRST20 = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"];

/** Shells for the first 20 elements: 2, 8, 8, 2. */
export function shells(z: number): number[] {
  const out: number[] = [];
  let left = z;
  for (const cap of [2, 8, 8, 2]) {
    if (left <= 0) break;
    out.push(Math.min(cap, left));
    left -= cap;
  }
  return out;
}
const config = (z: number) => shells(z).join(".");
const configSpec = (z: number): ElectronConfigSpec => ({ type: "electron-config", value: config(z) });
const groupOf = (z: number) => {
  const last = shells(z).at(-1)!;
  return z === 2 ? 0 : shells(z).length === 1 ? 1 : last === 8 ? 0 : last;
};
const groupWords = (g: number) => (g === 0 ? "Group 0" : `Group ${g}`);

function configPart(id: string, label: string, z: number): QuestionPart {
  const sym = FIRST20[z - 1];
  const wrongs = [shells(z).slice(0, -1).concat(shells(z).at(-1)! + 1), [z]].map((x) => x.join(".")).filter((x) => x !== config(z));
  return {
    id,
    label,
    stem: `Give the electronic configuration of an atom of ${ELEMENT_NAME[sym]} (atomic number ${z}).`,
    boxes: [{ id: "c", label: "Configuration:", answer: configSpec(z), commonErrors: z > 18 ? [{ match: { type: "electron-config", value: `2.8.${z - 10}` }, feedback: "The third shell holds 8 electrons at this level: the next electrons go into the fourth shell." }] : [] }],
    rule: { kind: "all", marks: 1 },
    markScheme: [`B1 ${config(z)}`, "Allow commas or spaces between shells."],
    explanation: `${z} electrons fill the shells 2, then 8, then 8: ${config(z)}.${wrongs.length ? "" : ""}`
  };
}

const SAME_GROUP: Point[] = [
  { id: "outer", text: "They have the same number of electrons in their outer shell", accept: [["same number of (outer )?electrons|same outer|same number of electrons in (the|their) outer|same number of valence|same electrons in the outer|same amount of electrons in"]], reject: [["same number of shells|same number of protons"]] }
];

export const UNREACTIVE: Point[] = [
  { id: "full", text: "Noble gas atoms have a full outer shell (a stable arrangement of electrons)", accept: [["full|complete|stable", "outer shell|shell|outer electrons|electron arrangement|configuration|octet"], ["full|complete|stable", "outer shell|shell|outer electrons|electron arrangement|configuration|octet", "not|don't|do not|no need|doesn't|does not|don't need"]], reject: [["full of protons|full of neutrons|full of atoms|full of gas|full of nuclei|not have a full|don't have a full|do not have a full|doesn't have a full|does not have a full|not full|isn't full|is not full|incomplete outer|not a full|not complete"]] },
  { id: "transfer", text: "so they do not need to lose, gain or share electrons", accept: [["not|don't|do not|no need|doesn't|does not", "lose|gain|share|give away|give up|take in|accept|transfer|swap|exchange"]] }
];

// ---------------------------------------------------------------------------
// PT1 · Arrangement and electronic configuration, PT3 · noble gases
// ---------------------------------------------------------------------------

type PT1 = { z: number; z2: number; v: number };

export const pt1: Pattern<PT1> = {
  pick(rng) {
    return { z: rng.int(3, 20), z2: rng.int(3, 20), v: rng.int(0, 2) };
  },
  accept(p) {
    return p.z !== p.z2 && groupOf(p.z) !== 0;
  },
  build(p, difficulty): QuestionContent {
    const sym = FIRST20[p.z - 1];
    const g = groupOf(p.z);
    const period = shells(p.z).length;
    const cfg = configPart("a", "(a)", p.z);
    const group = pickOne("b", "(b)", `${ELEMENT_NAME[sym][0].toUpperCase()}${ELEMENT_NAME[sym].slice(1)} has the electronic configuration ${config(p.z)}. Which group of the Periodic Table is it in?`, groupWords(g), [...new Map<string, string>(
        [
          [groupWords(period), "The number of shells gives the period; the number of outer electrons gives the group."],
          [groupWords((g % 7) + 1), "Count the electrons in the outer shell."],
          [groupWords(((g + 2) % 7) + 1), "Count the electrons in the outer shell."],
          ["Group 0", "Group 0 atoms have a full outer shell."]
        ].filter(([t]) => t !== groupWords(g)) as Array<[string, string]>
      )].slice(0, 3) as Array<[string, string]>, `The outer shell has ${g} electron${g > 1 ? "s" : ""}, so it is in ${groupWords(g)}; it has ${period} shells, so it is in Period ${period}.`);
    const periodPart: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: `Which period of the Periodic Table is ${ELEMENT_NAME[sym]} in?`,
      boxes: [{ id: "v", label: "Period:", answer: plain(period), commonErrors: g !== period ? [{ match: plain(g), feedback: "That is the group (outer electrons). The period is the number of occupied shells." }] : [] }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${period}`],
      explanation: `${config(p.z)} has ${period} occupied shells, so it is in Period ${period}.`
    };
    const sym2 = FIRST20[p.z2 - 1];
    const similar = explain("d", "(d)", `Explain why elements in the same group of the Periodic Table have similar chemical properties.`, SAME_GROUP, 1, "Elements in a group have the same number of outer-shell electrons, and reactions involve the outer electrons.");
    if (difficulty === "easy") return { stem: `This question is about ${ELEMENT_NAME[sym]}.`, parts: [cfg, group] };
    if (difficulty === "medium") return { stem: `This question is about ${ELEMENT_NAME[sym]}.`, parts: [cfg, group, periodPart] };
    // Hard: identify an element from its configuration, then explain group similarity.
    const ident: QuestionPart = pickOne(
      "b",
      "(b)",
      `An atom has the electronic configuration ${config(p.z2)}. Which element is it?`,
      ELEMENT_NAME[sym2],
      [FIRST20[p.z2] ?? "H", FIRST20[p.z2 - 2], FIRST20[(p.z2 + 7) % 20]].filter((s) => s && s !== sym2).slice(0, 3).map((s) => [ELEMENT_NAME[s], `${ELEMENT_NAME[s]} has atomic number ${ATOMIC_NUMBER[s]}: count all the electrons in ${config(p.z2)}.`] as [string, string]),
      `${config(p.z2)} adds up to ${p.z2} electrons, so the atomic number is ${p.z2}: ${ELEMENT_NAME[sym2]}.`
    );
    return { stem: "This question is about the Periodic Table.", parts: [cfg, ident, { ...periodPart, stem: `Which period is ${ELEMENT_NAME[sym]} in?` }, similar] };
  }
};

// ---------------------------------------------------------------------------
// PT2 · Metals, non-metals and oxides, PT3 · noble gases
// ---------------------------------------------------------------------------

const ELEMENTS_TABLE: Array<[string, "metal" | "non-metal"]> = [
  ["sodium", "metal"], ["sulfur", "non-metal"], ["magnesium", "metal"], ["chlorine", "non-metal"], ["iron", "metal"], ["carbon", "non-metal"],
  ["calcium", "metal"], ["phosphorus", "non-metal"], ["copper", "metal"], ["oxygen", "non-metal"], ["potassium", "metal"], ["nitrogen", "non-metal"]
];
const OXIDES: Array<[string, "acidic" | "basic"]> = [
  ["sulfur dioxide", "acidic"], ["magnesium oxide", "basic"], ["carbon dioxide", "acidic"], ["sodium oxide", "basic"], ["phosphorus(V) oxide", "acidic"], ["calcium oxide", "basic"], ["nitrogen dioxide", "acidic"], ["copper(II) oxide", "basic"]
];
const NOBLE_USES = [
  ["helium", "filling balloons and airships, because it is less dense than air and unreactive"],
  ["argon", "filling light bulbs, because it is unreactive so the hot filament does not react"],
  ["neon", "advertising signs, because it glows when electricity passes through it"]
];

type PT2 = { rows: number[]; ox: number[]; n: number };

export const pt2: Pattern<PT2> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 4), ox: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), n: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const metals = tickOne("a", "(a)", "Tick one box in each row to show whether the element is a metal or a non-metal.", ["metal", "non-metal"], p.rows.map((k) => ELEMENTS_TABLE[k]), 2, "Metals are on the left and in the centre of the Periodic Table; non-metals are on the right.");
    const oxides = tickOne("b", "(b)", "Oxides of metals and non-metals are dissolved in water and tested with universal indicator. Tick one box in each row to show whether the oxide is acidic or basic.", ["acidic", "basic"], p.ox.map((k) => OXIDES[k]), 2, "Non-metal oxides are acidic; metal oxides are basic.");
    const [gas, use] = NOBLE_USES[p.n];
    const conduct = pickOne("c", "(c)", "Which property is typical of non-metals?", "they are poor conductors of electricity", [["they conduct electricity well", "Good conduction is a property of metals (graphite is an exception)."], ["they are malleable", "Metals are malleable; solid non-metals are usually brittle."], ["their oxides are basic", "Non-metal oxides are acidic."]], "Non-metals are usually poor conductors of heat and electricity and form acidic oxides.");
    if (difficulty === "easy") return { stem: "This question is about metals and non-metals.", parts: [metals, conduct] };
    if (difficulty === "medium") return { stem: "This question is about metals and non-metals.", parts: [metals, oxides] };
    return {
      stem: `The noble gases are in Group 0. ${gas[0].toUpperCase()}${gas.slice(1)} is used for ${use}.`,
      parts: [
        { ...oxides, id: "a", label: "(a)" },
        explain("b", "(b)", "Explain, in terms of electrons, why the noble gases are unreactive.", UNREACTIVE, 2, "Their atoms have a full outer shell of electrons, a stable arrangement, so they do not need to lose, gain or share electrons.")
      ]
    };
  }
};
