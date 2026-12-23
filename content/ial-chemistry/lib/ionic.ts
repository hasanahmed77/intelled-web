// Ionic bonding (pattern catalogue: content/ial-chemistry/analysis/patterns/ionic-bonding.md).
// Spec 1F, Unit 1. Dot-and-cross diagrams wait for drawing (M-9): asked here as electron counts and charges.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { OrderSpec } from "@/features/marking/types";
import { explain, f, pickOne, plain, slug, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// IB1 · Ionic bonding and lattice properties
// ---------------------------------------------------------------------------

type Salt = { f: string; name: string; metal: string; lose: number; anion: string; anionName: string; gain: number };
const SALTS: Salt[] = [
  { f: "NaCl", name: "sodium chloride", metal: "sodium", lose: 1, anion: "Cl-", anionName: "chloride", gain: 1 },
  { f: "MgO", name: "magnesium oxide", metal: "magnesium", lose: 2, anion: "O 2-", anionName: "oxide", gain: 2 },
  { f: "KF", name: "potassium fluoride", metal: "potassium", lose: 1, anion: "F-", anionName: "fluoride", gain: 1 },
  { f: "CaO", name: "calcium oxide", metal: "calcium", lose: 2, anion: "O 2-", anionName: "oxide", gain: 2 },
  { f: "Na2O", name: "sodium oxide", metal: "sodium", lose: 1, anion: "O 2-", anionName: "oxide", gain: 2 },
  { f: "MgCl2", name: "magnesium chloride", metal: "magnesium", lose: 2, anion: "Cl-", anionName: "chloride", gain: 1 },
  { f: "Li2O", name: "lithium oxide", metal: "lithium", lose: 1, anion: "O 2-", anionName: "oxide", gain: 2 },
  { f: "CaF2", name: "calcium fluoride", metal: "calcium", lose: 2, anion: "F-", anionName: "fluoride", gain: 1 },
  { f: "K2S", name: "potassium sulfide", metal: "potassium", lose: 1, anion: "S 2-", anionName: "sulfide", gain: 2 },
  { f: "LiCl", name: "lithium chloride", metal: "lithium", lose: 1, anion: "Cl-", anionName: "chloride", gain: 1 },
  { f: "BaO", name: "barium oxide", metal: "barium", lose: 2, anion: "O 2-", anionName: "oxide", gain: 2 },
  { f: "SrCl2", name: "strontium chloride", metal: "strontium", lose: 2, anion: "Cl-", anionName: "chloride", gain: 1 }
];

const BONDING: Point[] = [
  { id: "attract", text: "Strong electrostatic attraction", accept: [["electrostatic", "attract*|force*|pull*"]] },
  { id: "ions", text: "between oppositely charged ions (in a giant lattice)", accept: [["opposite* charge*|oppositely charged|positive and negative|positive ions and negative|cations and anions|positive and negatively|positively and negatively"]], reject: [["between atoms|between molecules|shared pair*|sharing electron*"]] }
];
export const CONDUCT: Point[] = [
  { id: "solid", text: "In the solid the ions are held in fixed positions and cannot move", accept: [["solid", "fixed|held in place|cannot move|cant move|not free|not mobile|unable to move|vibrate only|locked|held in position*|cannot flow"]], reject: [["electron* are fixed|electrons are held|electron* cannot move|electron* cant move|fixed electron*|electron* are not free|electron* are locked|electron* are held in"], ["electrons are free to move|electrons can move|electrons move|electrons flow|electrons carry"]] },
  { id: "molten", text: "When molten (or dissolved) the ions are free to move and carry the charge", accept: [["molten|melted|liquid|melt*|dissolved|solution|aqueous", "ion*", "move|mobile|free|flow|carry"]], reject: [["electron* move*|electron* flow*|electrons carry|free electron*|delocalised electron*|mobile electron*"]] }
];
export const BRITTLE: Point[] = [
  { id: "shift", text: "A force moves layers of ions over each other", accept: [["layer*|row*|plane*", "slide|shift|move|displace*|dislocat*|forced|slip"]], reject: [["chloride has delocalised|chloride contains delocalised|oxide has delocalised|fluoride has delocalised|bromide has delocalised|iodide has delocalised|ionic compound* ha* delocalised|chloride ha* free electron*|chloride ha* a sea"]] },
  { id: "repel", text: "so ions with the same charge come next to each other and repel, and the lattice splits", accept: [["like charge*|same charge*|ions of the same charge|similar charge*|same sign|like ions|positive ions next to positive|negative ions next to negative", "repel*|repulsion"]] },
  { id: "metal", text: "In a metal the delocalised electrons still hold the cations together after the layers slide", accept: [["delocalised|delocalized|sea of electron*|free electron*|mobile electron*", "hold|still attract*|attract*|bond*|bind|keep*|remain*|same"]] }
];

type IB1 = { s: number; v: number };

export const ib1: Pattern<IB1> = {
  pick(rng) {
    return { s: rng.int(0, SALTS.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const S = SALTS[p.s];
    const electrons: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `When ${S.name}, ${f(S.f)}, forms from its elements, how many electrons does each ${S.metal} atom lose, and what is the charge on the ${S.anionName} ion?`,
      boxes: [
        { id: "e", label: "Electrons lost per metal atom:", answer: plain(S.lose) },
        { id: "q", label: `Charge on the ${S.anionName} ion:`, answer: plain(-S.gain), commonErrors: [{ match: plain(S.gain), feedback: "Non-metal atoms gain electrons, so the ion is negative." }] }
      ],
      rule: { kind: "each", marks: { e: 1, q: 1 } },
      markScheme: [`B1 ${S.lose}`, `B1 ${S.gain === 1 ? "−1" : "−2"}`],
      explanation: `${S.metal[0].toUpperCase() + S.metal.slice(1)} is in Group ${S.lose}, so each atom loses ${S.lose} electron${S.lose > 1 ? "s" : ""}. The ${S.anionName} ion, ${f(S.anion)}, has gained ${S.gain}: charge ${S.gain === 1 ? "−1" : "−2"}. In ${f(S.f)} the charges balance.`
    };
    const anionZ: Record<string, number> = { "Cl-": 17, "O 2-": 8, "F-": 9, "S 2-": 16 };
    const seconds: QuestionPart[] = [
      electrons,
      { ...pickOne("b", "(b)", `Which term describes the structure of solid ${S.name}?`, "a giant ionic lattice", [["simple molecular", "There are no molecules: the ions form a continuous lattice."], ["giant covalent", "The bonding is ionic, not covalent."], ["a lattice of cations in a sea of delocalised electrons", "That describes a metal."]], `Solid ${S.name} is a giant ionic lattice: each ion is surrounded by ions of the opposite charge, in a regular arrangement that extends in all directions.`) },
      {
        id: "b",
        label: "(b)",
        stem: `How many electrons are there in one ${S.anionName} ion, ${f(S.anion)}?`,
        boxes: [{ id: "v", label: "Electrons:", answer: plain(anionZ[S.anion] + S.gain), commonErrors: [{ match: plain(anionZ[S.anion]), feedback: "The ion has gained electrons: add them to the atom's electrons." }, ...(anionZ[S.anion] - S.gain > 0 ? [{ match: plain(anionZ[S.anion] - S.gain), feedback: "A negative ion has gained electrons, not lost them." }] : [])] }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 ${anionZ[S.anion] + S.gain}`],
        explanation: `The atom has ${anionZ[S.anion]} electrons and gains ${S.gain} to become ${f(S.anion)}: ${anionZ[S.anion] + S.gain} electrons, the same as a noble gas.`
      }
    ];
    const second = seconds[p.v];
    if (difficulty === "easy") {
      return { stem: `${S.name[0].toUpperCase() + S.name.slice(1)}, ${f(S.f)}, is an ionic compound.`, parts: [explain("a", "(a)", "Describe what is meant by ionic bonding.", BONDING, 2, "Ionic bonding is the strong electrostatic attraction between oppositely charged ions, in a giant lattice."), second] };
    }
    if (difficulty === "medium") {
      return {
        stem: `${S.name[0].toUpperCase() + S.name.slice(1)}, ${f(S.f)}, is an ionic compound.`,
        parts: [
          second,
          { ...explain("a", "(a)", `Solid ${S.name} does not conduct electricity, but molten ${S.name} does. Explain why.`, CONDUCT, 2, "In the solid the ions are held in a lattice and cannot move. In the melt the lattice has broken down: the ions are free to move and carry the charge. (Electrons don't move through an ionic compound.)"), id: "a", label: "(a)" }
        ].reverse().map((x, k) => ({ ...x, id: ["a", "b"][k], label: ["(a)", "(b)"][k] }))
      };
    }
    return {
      stem: `${S.name[0].toUpperCase() + S.name.slice(1)} is brittle: it shatters when hit with a hammer. A metal such as ${S.metal} bends instead.`,
      parts: [
        explain("a", "(a)", `Explain why ${S.name} is brittle but ${S.metal} is malleable.`, BRITTLE, 3, `A blow shifts the layers of ions. In ${S.name} this brings ions with the same charge next to each other; they repel and the crystal splits. In a metal the layers can slide because the delocalised electrons still attract the cations in their new positions.`),
        pickOne("b", "(b)", `Why does ${S.name} have a high melting temperature?`, "a lot of energy is needed to overcome the strong attraction between the ions", [["its covalent bonds are strong", "There are no covalent bonds: the bonding is ionic."], ["its molecules are held by strong intermolecular forces", "An ionic compound is a giant lattice of ions, not molecules."], ["its delocalised electrons attract the ions", "That describes a metal."]], "Melting breaks down the giant lattice, which means overcoming the strong electrostatic attraction between the many oppositely charged ions.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IB2 · Ionic radii and isoelectronic ions
// ---------------------------------------------------------------------------

type Ion = { f: string; name: string; Z: number; radius: number };
const TEN: Ion[] = [
  { f: "N 3-", name: "nitride", Z: 7, radius: 146 }, { f: "O 2-", name: "oxide", Z: 8, radius: 140 }, { f: "F-", name: "fluoride", Z: 9, radius: 133 },
  { f: "Na+", name: "sodium", Z: 11, radius: 102 }, { f: "Mg 2+", name: "magnesium", Z: 12, radius: 72 }, { f: "Al 3+", name: "aluminium", Z: 13, radius: 53 }
];
const EIGHTEEN: Ion[] = [
  { f: "P 3-", name: "phosphide", Z: 15, radius: 212 }, { f: "S 2-", name: "sulfide", Z: 16, radius: 184 }, { f: "Cl-", name: "chloride", Z: 17, radius: 181 },
  { f: "K+", name: "potassium", Z: 19, radius: 138 }, { f: "Ca 2+", name: "calcium", Z: 20, radius: 100 }
];
const ionWord = (i: Ion) => `${i.name} ion`;

type Melt = { hi: string; lo: string; why: "radius" | "charge"; small: string; smallWord: string };
const SALT_NAME: Record<string, string> = { NaF: "sodium fluoride", NaCl: "sodium chloride", NaBr: "sodium bromide", NaI: "sodium iodide", KCl: "potassium chloride", LiF: "lithium fluoride", MgO: "magnesium oxide", CaO: "calcium oxide", KF: "potassium fluoride", MgF2: "magnesium fluoride" };
const MELTS: Melt[] = [
  { hi: "NaF", lo: "NaCl", why: "radius", small: "F-", smallWord: "fluoride" },
  { hi: "NaCl", lo: "NaBr", why: "radius", small: "Cl-", smallWord: "chloride" },
  { hi: "NaBr", lo: "NaI", why: "radius", small: "Br-", smallWord: "bromide" },
  { hi: "NaCl", lo: "KCl", why: "radius", small: "Na+", smallWord: "sodium" },
  { hi: "LiF", lo: "NaF", why: "radius", small: "Li+", smallWord: "lithium" },
  { hi: "MgO", lo: "NaF", why: "charge", small: "Mg 2+", smallWord: "magnesium" },
  { hi: "CaO", lo: "KF", why: "charge", small: "Ca 2+", smallWord: "calcium" },
  { hi: "MgO", lo: "CaO", why: "radius", small: "Mg 2+", smallWord: "magnesium" },
  { hi: "MgF2", lo: "NaF", why: "charge", small: "Mg 2+", smallWord: "magnesium" }
];

type IB2 = { set: number; pick: number[]; most: number; m: number };

export const ib2: Pattern<IB2> = {
  pick(rng) {
    return { set: rng.int(0, 1), pick: [rng.int(0, 5), rng.int(0, 5), rng.int(0, 5), rng.int(0, 5)], most: rng.int(0, 1), m: rng.int(0, MELTS.length - 1) };
  },
  accept(p) {
    const n = p.set === 0 ? TEN.length : EIGHTEEN.length;
    const ids = p.pick.map((k) => k % n);
    return new Set(ids).size === 4;
  },
  build(p, difficulty): QuestionContent {
    const list = p.set === 0 ? TEN : EIGHTEEN;
    const ions = p.pick.map((k) => list[k % list.length]);
    const e = p.set === 0 ? 10 : 18;
    if (difficulty === "easy") {
      const target = [...ions].sort((a, b) => (p.most ? b.radius - a.radius : a.radius - b.radius))[0];
      return {
        stem: `The ions ${ions.map((i) => f(i.f)).join(", ")} all have ${e} electrons.`,
        parts: [pickOne("a", "(a)", `Which ion has the ${p.most ? "largest" : "smallest"} radius?`, `${i2t(target)}`, ions.filter((i) => i !== target).map((i) => [i2t(i), i.Z > target.Z ? `${i2t(i)} has more protons than ${i2t(target)}, so its electrons are pulled closer and it is smaller.` : `${i2t(i)} has fewer protons than ${i2t(target)}, so it is larger.`] as [string, string]), `The ions have the same number of electrons, so the one with the ${p.most ? "fewest" : "most"} protons (${i2t(target)}, ${target.Z} protons) attracts them ${p.most ? "least" : "most"} strongly and is the ${p.most ? "largest" : "smallest"}.`)]
      };
    }
    const sorted = [...ions].sort((a, b) => b.radius - a.radius);
    const [big, small] = [sorted[0], sorted[3]];
    const order: OrderSpec = { type: "order", items: ions.map((i) => ({ id: slug(i.name), text: i2t(i) })), answer: sorted.map((i) => slug(i.name)) };
    const orderPart: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Put the ions ${ions.map((i) => f(i.f)).join(", ")} in order of ionic radius, largest first (1 = largest).`,
      boxes: [{ id: "o", label: "Order:", answer: order }],
      rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
      markScheme: ["2 marks for all four in order", "1 mark for two or three in the right place", `Order: ${sorted.map(i2t).join(", ")}`],
      explanation: `All have ${e} electrons. More protons pull the same electrons closer, so radius falls as the number of protons rises: ${sorted.map((i) => `${i2t(i)} (${i.Z})`).join(" > ")}.`
    };
    const why = explain("b", "(b)", `Explain why the ${ionWord(small)}, ${f(small.f)}, is smaller than the ${ionWord(big)}, ${f(big.f)}.`, [
      { id: "same", text: "Both ions have the same number of electrons (the same electronic configuration)", accept: [["same number of electrons|same electronic configuration|isoelectronic|same electron configuration|same number of shells|same electron arrangement|same electronic structure|both have 10 electrons|both have 18 electrons|both have the same electrons"]] },
      { id: "protons", text: `The ${ionWord(small)} has more protons, so the electrons are attracted more strongly and pulled closer to the nucleus`, accept: [[`${small.name}|${small.f.replace(/\s.*|[+-]$/, "").toLowerCase()}`, "more protons|greater nuclear charge|higher nuclear charge|larger nuclear charge|more positive nucleus|higher atomic number|bigger nuclear charge|more positive charge in the nucleus"]] }
    ], 2, `Both have ${e} electrons in the same shells. The ${ionWord(small)} has ${small.Z} protons and the ${ionWord(big)} ${big.Z}, so the ${small.name} nucleus pulls the electrons in more strongly.`);
    if (difficulty === "medium") return { stem: `The ions below all have ${e} electrons.`, parts: [orderPart, why] };
    const M = MELTS[p.m];
    const lo = M.lo;
    // The lower-melting compound (or its own ion) named as the one with the smaller, more charged ions or stronger attraction.
    const loName = SALT_NAME[lo];
    const loOnly = loName.split(" ").filter((w) => !SALT_NAME[M.hi].split(" ").includes(w));
    const WRONG = [
      ...[loName, lo.toLowerCase()].flatMap((c) => [`${c} has a higher charge|${c} has a larger charge|${c} has a greater charge|${c} has the higher charge|${c} has a higher charge on its ions|${c} has smaller ions|${c} ions are smaller|${c} has the smaller|${c} has stronger|${c} has a stronger|${c} has the stronger|stronger in ${c}`]),
      ...loOnly.flatMap((w) => [`${w} ion is smaller|${w} ions are smaller|${w} is smaller|${w} ion has a higher charge|${w} ions have a higher charge|${w} has a higher charge|${w} ion has a larger charge|${w} ions have a larger charge|${w} has a larger charge|${w} ion has a higher charge density|${w} has a higher charge density`])
    ].join("|");
    return {
      stem: `${f(M.hi)} has a higher melting temperature than ${f(lo)}.`,
      parts: [
        explain("a", "(a)", `Explain why ${f(M.hi)} has the higher melting temperature.`, [
          M.why === "radius"
            ? { id: "size", text: `The ${M.smallWord} ion is smaller, so the ions are closer together`, accept: [[`${M.smallWord}|${M.small.replace(/\s.*|[+-]$/, "").toLowerCase()}`, "smaller|small radius|smaller radius|smaller ionic radius|smaller ion*|closer"]], reject: [[WRONG]] }
            : { id: "size", text: `The ${M.smallWord} ion has a higher charge (and is smaller)`, accept: [[`${M.smallWord}|${M.small.replace(/\s.*|[+-]$/, "").toLowerCase()}|ions in ${M.hi.toLowerCase()}|ions`, "2+|higher charge|greater charge|larger charge|more charge|double charge|charge of 2|bigger charge|higher charge density|greater charge density"]], reject: [[WRONG]] },
          { id: "attract", text: "so the electrostatic attraction between the ions is stronger and more energy is needed to overcome it", accept: [["attract*|electrostatic|force*|bond*", "strong*|more energy|greater|harder"]], reject: [["intermolecular|covalent bond*"], [WRONG]] }
        ], 2, `${M.why === "radius" ? `The ${M.smallWord} ion is smaller, so the oppositely charged ions sit closer together` : `The ${M.smallWord} ion has a 2+ charge${M.hi.includes("O") && !M.lo.includes("O") ? " and the oxide ion a 2− charge, double the charges in " + M.lo : ", double the charge of the cation in " + M.lo}`}. The electrostatic attraction between the ions is stronger, so more energy is needed to break down the lattice.`),
        pickOne("b", "(b)", "What has to be overcome when an ionic solid melts?", "the electrostatic attraction between oppositely charged ions", [["covalent bonds between atoms", "Ionic solids are held by ionic bonds, not covalent bonds."], ["intermolecular forces between molecules", "An ionic solid is a giant lattice of ions; it has no molecules."], ["the attraction between cations and delocalised electrons", "That is metallic bonding."]], "Melting breaks down the lattice by overcoming the electrostatic attraction between the ions.")
      ]
    };
  }
};
const i2t = (i: Ion) => i.f.replace(/\s/, "");

// ---------------------------------------------------------------------------
// IB3 · Polarisation and covalent character
// ---------------------------------------------------------------------------

type Cation = { f: string; name: string; q: number; r: number };
const CATIONS: Cation[] = [
  { f: "Li+", name: "lithium", q: 1, r: 76 }, { f: "Na+", name: "sodium", q: 1, r: 102 }, { f: "K+", name: "potassium", q: 1, r: 138 },
  { f: "Be 2+", name: "beryllium", q: 2, r: 45 }, { f: "Mg 2+", name: "magnesium", q: 2, r: 72 }, { f: "Ca 2+", name: "calcium", q: 2, r: 100 },
  { f: "Ba 2+", name: "barium", q: 2, r: 135 }, { f: "Al 3+", name: "aluminium", q: 3, r: 53 }
];
const ANIONS: Array<{ s: string; name: string; r: number }> = [{ s: "F", name: "fluoride", r: 133 }, { s: "Cl", name: "chloride", r: 181 }, { s: "Br", name: "bromide", r: 196 }, { s: "I", name: "iodide", r: 220 }];
const power = (c: Cation) => c.q / (c.r * c.r);
const formula = (c: Cation, a: { s: string }) => `${c.f.replace(/\s.*|[+-]$/, "")}${a.s}${c.q > 1 ? c.q : ""}`;

/** "Al3+ is large": the cation named as large (or with a low charge density) never earns the cation point. */
const bigCation = (c: { f: string; name: string }) => {
  const sym = c.f.toLowerCase().replace(/[^a-z0-9]/g, "");
  const names = [sym, c.name, `${c.name} ion`, `the ${c.name} ion`];
  return [names.flatMap((n) => [`${n} is large`, `${n} is big`, `${n} is a large`, `${n} is a big`, `${n} ion is large`, `${n} has a large radius`, `${n} has a low charge density`, `${n} has a lower charge density`]).join("|")];
};
const POLAR: Point[] = [
  { id: "cation", text: "The cation is small and highly charged (a high charge density)", accept: [["small|smaller|high charge|highly charged|charge density|3+|2+|large charge|greater charge|higher charge"]] , reject: [["large cation|big cation|cation is large|cation is big|anion is small|small anion|anion is smaller|anion is highly charged|iodide ion is small|iodide is small|bromide ion is small|bromide is small|chloride ion is small|chloride is small|oxide ion is small|polari* the cation|polari* the aluminium|polari* the magnesium|polari* the lithium|polari* the beryllium|polari* the sodium|polari* the calcium|polari* the potassium"]] },
  { id: "anion", text: "so it strongly distorts (polarises) the electron cloud of the large anion", accept: [["distort*|polaris*|polariz*|pull* the electron*|pull* electron*|draw* electron*|attract* the electron*|attract* electron*", "electron cloud|electron density|electrons|anion|iodide|bromide|chloride|large ion|negative ion", "strong*|great*|a lot|significant*|highly|very|more|most|considerabl*|easily|high charge density|charge density is high|so much|large extent|great extent"]], reject: [["anion polaris* the cation|anion distort* the cation|polari* by the anion|polari* by an anion|polari* by anions|distort* by the anion|polari* by the iodide|polari* by the bromide|polari* by the chloride|polari* the cation|distort* the cation|polari* the aluminium|distort* the aluminium|polari* the magnesium|distort* the magnesium|polari* the lithium|distort* the lithium|polari* the beryllium|distort* the beryllium|polari* the sodium|distort* the sodium|polari* the calcium|distort* the calcium|polari* the potassium|distort* the potassium|polari* the al3|distort* the al3|polari* the mg2|distort* the mg2|polari* the li|distort* the li"]] }
];

type IB3 = { c: number[]; a: number; b: number };

export const ib3: Pattern<IB3> = {
  pick(rng) {
    return { c: [rng.int(0, 7), rng.int(0, 7), rng.int(0, 7), rng.int(0, 7)], a: rng.int(1, 3), b: rng.int(0, 2) };
  },
  accept(p) {
    return new Set(p.c).size === 4;
  },
  build(p, difficulty): QuestionContent {
    const cs = p.c.map((k) => CATIONS[k]);
    const best = [...cs].sort((x, y) => power(y) - power(x))[0];
    if (difficulty === "easy") {
      return {
        stem: "Some cations distort the electron clouds of neighbouring anions.",
        parts: [
          pickOne("a", "(a)", "Which cation has the greatest polarising power?", "a small cation with a high charge", [["a large cation with a high charge", "A larger cation spreads its charge over a bigger surface and polarises less."], ["a small cation with a low charge", "A higher charge gives more polarising power."], ["a large cation with a low charge", "This has the least polarising power."]], "Polarising power rises with charge density: a small, highly charged cation distorts an anion's electron cloud most."),
          pickOne("b", "(b)", "Which anion is most easily polarised?", "iodide", [["fluoride", "Fluoride is the smallest halide ion: its electrons are held tightly."], ["chloride", "Chloride is smaller than iodide, so it is polarised less."], ["bromide", "Bromide is smaller than iodide."]], "A large anion holds its outer electrons less tightly, so its electron cloud is distorted most easily: iodide.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `Consider the cations ${cs.map((c) => f(c.f)).join(", ")}.`,
        parts: [
          pickOne("a", "(a)", "Which cation has the greatest polarising power?", i2t({ f: best.f } as Ion), cs.filter((c) => c !== best).map((c) => [i2t({ f: c.f } as Ion), c.q < best.q ? `${i2t({ f: c.f } as Ion)} has a smaller charge.` : c.q === best.q ? `${i2t({ f: c.f } as Ion)} is larger, with the same charge.` : `${i2t({ f: c.f } as Ion)} has a higher charge but is much larger: compare charge densities.`] as [string, string]), `Polarising power depends on charge density: ${i2t({ f: best.f } as Ion)} (charge ${best.q}+, radius ${best.r} pm) has the highest.`),
          explain("b", "(b)", `Explain why ${i2t({ f: best.f } as Ion)} polarises anions so strongly.`, [{ ...POLAR[0], text: `${i2t({ f: best.f } as Ion)} is small and highly charged (a high charge density)`, reject: [...(POLAR[0].reject ?? []), bigCation(best)] }, { ...POLAR[1], text: "so it strongly attracts and distorts the electron cloud of an anion", reject: [...(POLAR[1].reject ?? []), ["has a low charge|low charge and|has a large radius|a large radius so|cation is large"]] }], 2, `${i2t({ f: best.f } as Ion)} packs its charge into a small ion. Its high charge density pulls the electron cloud of a neighbouring anion towards it, giving the bond some covalent character.`)
        ]
      };
    }
    // Hard: four compounds; the most covalent has the most polarising cation and the largest anion.
    const sortedC = [...cs].sort((x, y) => power(y) - power(x));
    const [c1, c2] = [sortedC[0], sortedC[2]];
    const big = ANIONS[p.a];
    const smaller = ANIONS[p.a - 1 - (p.a > 1 && p.b === 0 ? 1 : 0)];
    const right = formula(c1, big);
    const options: Array<[string, string]> = [
      [formula(c1, smaller), `${smaller.name[0].toUpperCase() + smaller.name.slice(1)} is smaller than ${big.name}, so it is polarised less.`],
      [formula(c2, big), `${i2t({ f: c2.f } as Ion)} has a lower charge density than ${i2t({ f: c1.f } as Ion)}.`],
      [formula(c2, smaller), `Both ions here give less polarisation.`]
    ];
    return {
      stem: "Some ionic compounds have partial covalent character.",
      parts: [
        pickOne("a", "(a)", `Which of these compounds has the most covalent character? ${[right, ...options.map((o) => o[0])].map((x) => f(x)).join(", ")}`, right, options, `${f(right)}: ${i2t({ f: c1.f } as Ion)} has the highest charge density of the cations, and ${big.name} is the larger anion, so its electron cloud is distorted most.`),
        explain("b", "(b)", `Explain why ${f(right)} has the most covalent character.`, [{ ...POLAR[0], text: `${i2t({ f: c1.f } as Ion)} is small and highly charged (it has the highest charge density)`, reject: [...(POLAR[0].reject ?? []), bigCation(c1)] }, { ...POLAR[1], text: `and the ${big.name} ion is large, so its electron cloud is easily distorted (polarised)`, accept: [[`${big.name}|anion|large`, "distort*|polaris*|polariz*|easily"]] }], 2, `Covalent character comes from the cation distorting the anion's electron cloud. ${i2t({ f: c1.f } as Ion)} has the highest charge density, and the large ${big.name} ion holds its outer electrons least tightly.`)
      ].map((x) => ({ ...x }))
    };
  }
};
