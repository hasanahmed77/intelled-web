// Intermolecular forces (pattern catalogue: content/ial-chemistry/analysis/patterns/intermolecular-forces.md).
// Spec 2C, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { OrderSpec, SelectSpec } from "@/features/marking/types";
import { explain, pickOne, slug, type Pattern, type Point } from "./common";

type Mol = { name: string; f: string; e: number; dipole: boolean; hbond: boolean };
const MOLS: Mol[] = [
  { name: "methane", f: "CH₄", e: 10, dipole: false, hbond: false }, { name: "ammonia", f: "NH₃", e: 10, dipole: true, hbond: true },
  { name: "water", f: "H₂O", e: 10, dipole: true, hbond: true }, { name: "hydrogen fluoride", f: "HF", e: 10, dipole: true, hbond: true },
  { name: "hydrogen chloride", f: "HCl", e: 18, dipole: true, hbond: false }, { name: "hydrogen sulfide", f: "H₂S", e: 18, dipole: true, hbond: false },
  { name: "methanol", f: "CH₃OH", e: 18, dipole: true, hbond: true }, { name: "chloromethane", f: "CH₃Cl", e: 26, dipole: true, hbond: false },
  { name: "ethane", f: "C₂H₆", e: 18, dipole: false, hbond: false }, { name: "ethanal", f: "CH₃CHO", e: 24, dipole: true, hbond: false },
  { name: "methoxymethane", f: "CH₃OCH₃", e: 26, dipole: true, hbond: false }, { name: "propanone", f: "CH₃COCH₃", e: 32, dipole: true, hbond: false },
  { name: "silane", f: "SiH₄", e: 18, dipole: false, hbond: false }, { name: "carbon dioxide", f: "CO₂", e: 22, dipole: false, hbond: false },
  { name: "ethanol", f: "C₂H₅OH", e: 26, dipole: true, hbond: true }, { name: "methylamine", f: "CH₃NH₂", e: 18, dipole: true, hbond: true },
  { name: "hydrogen bromide", f: "HBr", e: 36, dipole: true, hbond: false }, { name: "bromine", f: "Br₂", e: 70, dipole: false, hbond: false },
  { name: "iodine", f: "I₂", e: 106, dipole: false, hbond: false }, { name: "chlorine", f: "Cl₂", e: 34, dipole: false, hbond: false },
  { name: "tetrachloromethane", f: "CCl₄", e: 74, dipole: false, hbond: false }, { name: "trichloromethane", f: "CHCl₃", e: 58, dipole: true, hbond: false }
];
const label = (m: Mol) => `${m.name}, ${m.f}`;
const SOLIDS: Array<{ s: string; only: boolean; why: string }> = [
  { s: "iodine, I₂", only: true, why: "" }, { s: "solid carbon dioxide, CO₂", only: true, why: "" }, { s: "sulfur, S₈", only: true, why: "" }, { s: "white phosphorus, P₄", only: true, why: "" },
  { s: "ice, H₂O", only: false, why: "Ice also has hydrogen bonds to overcome." }, { s: "sodium chloride, NaCl", only: false, why: "Melting NaCl overcomes ionic bonding." },
  { s: "silicon dioxide, SiO₂", only: false, why: "Melting SiO₂ breaks covalent bonds in a giant lattice." }, { s: "magnesium, Mg", only: false, why: "Melting magnesium overcomes metallic bonding." },
  { s: "diamond, C", only: false, why: "Melting diamond breaks covalent bonds." }, { s: "solid hydrogen chloride, HCl", only: false, why: "HCl also has permanent dipole–dipole forces." }
];

type IF1 = { order: number[]; pick: number; solids: number[] };

export const if1: Pattern<IF1> = {
  pick(rng) {
    return { order: rng.shuffle(MOLS.map((_, i) => i)), pick: rng.int(0, 99), solids: rng.shuffle(SOLIDS.map((_, i) => i)) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") {
      const four = p.order.slice(0, 4).map((i) => MOLS[i].e);
      const six = p.order.slice(4, 10).map((i) => MOLS[i]);
      const polar = six.filter((m) => m.dipole).length;
      return new Set(four).size === 4 && polar >= 2 && polar <= 4;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    const ms = p.order.map((i) => MOLS[i]);
    if (difficulty === "easy") {
      const yes = ms.find((m) => m.hbond)!;
      const no = ms.filter((m) => !m.hbond).slice(0, 3);
      return {
        stem: "This question is about intermolecular forces.",
        parts: [pickOne("a", "(a)", "Which of these forms hydrogen bonds between its molecules?", label(yes), no.map((m) => [label(m), m.f.includes("O") || m.f.includes("Cl") ? `${m.name[0].toUpperCase() + m.name.slice(1)} has no H atom bonded to N, O or F, so it can't hydrogen bond (C–H isn't polar enough).` : `${m.name[0].toUpperCase() + m.name.slice(1)} has no H bonded to N, O or F.`] as [string, string]), `${yes.name[0].toUpperCase() + yes.name.slice(1)} has a hydrogen atom bonded to ${yes.f.includes("F") ? "F" : yes.f.includes("O") ? "O" : "N"}, which has a lone pair, so its molecules form hydrogen bonds.`)]
      };
    }
    if (difficulty === "medium") {
      const four = ms.slice(0, 4);
      const top = [...four].sort((a, b) => b.e - a.e)[0];
      const six = ms.slice(4, 10);
      const select: SelectSpec = { type: "select", options: six.map((m) => ({ id: slug(m.name), text: label(m) })), answers: six.filter((m) => m.dipole).map((m) => slug(m.name)) };
      return {
        stem: "This question is about intermolecular forces.",
        parts: [
          pickOne("a", "(a)", "Which of these has the strongest London forces between its molecules?", label(top), four.filter((m) => m !== top).map((m) => [label(m), `${m.name[0].toUpperCase() + m.name.slice(1)} has ${m.e} electrons; ${top.name} has ${top.e}.`] as [string, string]), `London forces get stronger with more electrons: ${top.name} has the most (${top.e}).`),
          { id: "b", label: "(b)", stem: "Select every molecule that has a permanent dipole.", boxes: [{ id: "s", label: "Molecules with a permanent dipole:", answer: select }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: select.answers.length - 1, marks: 1 }] }, markScheme: ["2 marks for exactly the polar molecules (score = right ticks − wrong ticks)", "1 mark for a score one less"], explanation: `Polar bonds in an unsymmetrical molecule give a permanent dipole: ${six.filter((m) => m.dipole).map((m) => m.name).join(", ") || "none here"}. ${(([f, ...r]) => [f[0].toUpperCase() + f.slice(1), ...r])(six.filter((m) => !m.dipole).map((m) => m.name)).join(", ")} ${six.filter((m) => !m.dipole).length === 1 ? "is" : "are"} non-polar (symmetrical, or non-polar bonds).` }
        ]
      };
    }
    const only = p.solids.map((i) => SOLIDS[i]).find((x) => x.only)!;
    const others = p.solids.map((i) => SOLIDS[i]).filter((x) => !x.only).slice(0, 3);
    return {
      stem: "This question is about the forces overcome when solids melt.",
      parts: [
        pickOne("a", "(a)", "In which solid are only London forces overcome on melting?", only.s, others.map((o) => [o.s, o.why] as [string, string]), `${only.s} is made of non-polar molecules, so melting only overcomes London forces between them.`),
        pickOne("b", "(b)", "Silane, SiH₄, has polar Si–H bonds but no permanent dipole. Why?", "the molecule is tetrahedral and symmetrical, so the bond dipoles cancel", [["the Si–H bonds are ionic", "Si–H bonds are covalent."], ["silicon has no lone pairs, so the molecule has no electrons to share", "The bonds are shared pairs; the point is that their dipoles cancel."], ["silane forms hydrogen bonds instead", "H bonded to Si can't hydrogen bond."]], "In a symmetrical tetrahedral molecule the four bond dipoles cancel, so there is no overall dipole.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IF2 · Boiling temperatures
// ---------------------------------------------------------------------------

const ISOMERS: Array<{ formula: string; list: Array<[string, number]> }> = [
  { formula: "C₅H₁₂", list: [["pentane", 36], ["2-methylbutane", 28], ["2,2-dimethylpropane", 10]] },
  { formula: "C₆H₁₄", list: [["hexane", 69], ["2-methylpentane", 60], ["3-methylpentane", 63], ["2,2-dimethylbutane", 50], ["2,3-dimethylbutane", 58]] },
  { formula: "C₄H₁₀", list: [["butane", -1], ["2-methylpropane", -12]] },
  { formula: "C₄H₉OH", list: [["butan-1-ol", 118], ["butan-2-ol", 100], ["2-methylpropan-2-ol", 82]] }
];
const SERIES: Array<{ what: string; items: Array<[string, number, number]> }> = [
  { what: "hydrogen halides HCl, HBr and HI", items: [["HCl", -85, 18], ["HBr", -67, 36], ["HI", -35, 54]] },
  { what: "halogens Cl₂, Br₂ and I₂", items: [["Cl₂", -34, 34], ["Br₂", 59, 70], ["I₂", 184, 106]] },
  { what: "Group 4 hydrides CH₄, SiH₄ and GeH₄", items: [["CH₄", -162, 10], ["SiH₄", -112, 18], ["GeH₄", -88, 36]] },
  { what: "noble gases neon, argon and krypton", items: [["Ne", -246, 10], ["Ar", -186, 18], ["Kr", -153, 36]] },
  { what: "alkanes ethane, propane and butane", items: [["C₂H₆", -89, 18], ["C₃H₈", -42, 26], ["C₄H₁₀", -1, 34]] }
];
const RISE: Point[] = [
  { id: "electrons", text: "The molecules (or atoms) have more electrons", accept: [["electron*", "more|increas*|greater|larger|bigger|higher number"]] },
  { id: "london", text: "So the London forces between them are stronger", accept: [["london|dispersion|instantaneous dipole*|induced dipole*|temporary dipole*|van der waals", "strong*|greater|larger|more"]] },
  { id: "energy", text: "And more energy is needed to overcome them", accept: [["energy|heat", "more|greater|larger|higher", "overcome|break|separate"]], reject: [["break* the covalent|covalent bonds are broken|covalent bonds break|break* covalent|bonds within the molecule*|bonds in the molecule*|intramolecular|break the h-|break the h–"], ["covalent bond*", "break*|broken|overcome"]] }
];
const ANOM: Array<{ hi: string; hiName: string; lo: string; loName: string; text: string }> = [
  { hi: "HF", hiName: "hydrogen fluoride", lo: "HCl", loName: "hydrogen chloride", text: "HF boils at 20 °C but HCl at −85 °C, although HCl has more electrons." },
  { hi: "H₂O", hiName: "water", lo: "H₂S", loName: "hydrogen sulfide", text: "Water boils at 100 °C but hydrogen sulfide at −60 °C, although H₂S has more electrons." },
  { hi: "NH₃", hiName: "ammonia", lo: "PH₃", loName: "phosphine", text: "Ammonia boils at −33 °C but phosphine at −88 °C, although PH₃ has more electrons." },
  { hi: "C₂H₅OH", hiName: "ethanol", lo: "CH₃OCH₃", loName: "methoxymethane", text: "Ethanol boils at 78 °C but its isomer methoxymethane at −24 °C." },
  { hi: "C₃H₇OH", hiName: "propan-1-ol", lo: "CH₃COCH₃", loName: "propanone", text: "Propan-1-ol boils at 97 °C but propanone, with a similar number of electrons, at 56 °C." },
  { hi: "CH₃OH", hiName: "methanol", lo: "C₂H₆", loName: "ethane", text: "Methanol boils at 65 °C but ethane, with the same number of electrons, at −89 °C." },
  { hi: "C₂H₅OH", hiName: "ethanol", lo: "CH₃CHO", loName: "ethanal", text: "Ethanol boils at 78 °C but ethanal, with a similar number of electrons, at 20 °C." },
  { hi: "CH₃NH₂", hiName: "methylamine", lo: "C₂H₆", loName: "ethane", text: "Methylamine boils at −6 °C but ethane, with the same number of electrons, at −89 °C." },
  { hi: "C₃H₇OH", hiName: "propan-1-ol", lo: "C₄H₁₀", loName: "butane", text: "Propan-1-ol boils at 97 °C but butane, with the same number of electrons, at −1 °C." }
];
const HB_DRAW: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "Which describes a hydrogen bond between two water molecules?", "a lone pair on the O of one molecule attracted to a δ+ H on another, with O–H…O close to 180°", [["a covalent bond between two hydrogen atoms", "A hydrogen bond is an intermolecular attraction, not a covalent bond."], ["a lone pair on O attracted to the δ− O of another molecule", "The lone pair is attracted to a δ+ hydrogen."], ["an attraction between a δ+ H and a δ+ H", "Like charges repel; the attraction is δ+ H to a lone pair on O."]], "A hydrogen bond forms between a δ+ H (bonded to N, O or F) and a lone pair on a very electronegative N, O or F atom of another molecule, about 180° along O–H…O."),
  () => pickOne("b", "(b)", "Why is ice less dense than liquid water?", "hydrogen bonds hold the molecules in an open lattice, further apart than in the liquid", [["ice has fewer hydrogen bonds than water", "Ice has more, in a regular open arrangement."], ["the covalent bonds in ice are longer", "The O–H bonds don't change; the hydrogen bonds hold molecules apart."], ["ice contains trapped air", "Pure ice is less dense because of its open hydrogen-bonded lattice."]], "In ice each molecule makes four hydrogen bonds in a regular open lattice, which holds the molecules further apart than in liquid water."),
  () => pickOne("b", "(b)", "Which atom must a hydrogen atom be bonded to for hydrogen bonding?", "N, O or F", [["C", "C–H bonds are not polar enough."], ["Cl", "Cl is too large: its lone pairs are too diffuse."], ["any non-metal", "Only N, O and F are electronegative and small enough."]], "Only H bonded to N, O or F is δ+ enough, and only those small atoms have lone pairs concentrated enough, to form hydrogen bonds."),
  () => pickOne("b", "(b)", "Hydrogen bonds are usually described as", "stronger than London and dipole–dipole forces but much weaker than covalent bonds", [["stronger than covalent bonds", "Hydrogen bonds are about a tenth of a typical covalent bond."], ["weaker than London forces", "Hydrogen bonds are stronger than London forces in small molecules."], ["the same as covalent bonds", "They are intermolecular attractions, not shared electron pairs."]], "Hydrogen bonds (roughly 10–40 kJ mol⁻¹) are the strongest intermolecular force but much weaker than covalent bonds.")
];
const anomPoints = (a: (typeof ANOM)[number]): Point[] => [
  { id: "hbond", text: `${a.hiName[0].toUpperCase() + a.hiName.slice(1)} molecules form hydrogen bonds with each other`, accept: [["hydrogen bond*|h bond*|h-bond*|hydrogen-bond*|hydrogen bonding"]], reject: [[`weaker hydrogen bond*|fewer hydrogen bond*|hydrogen bonds than ${a.loName}|hydrogen bonding than ${a.loName}|${a.loName} has hydrogen bond*|${a.loName} forms hydrogen bond*|${a.lo.toLowerCase().replace(/[₀-₉]/g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d)))} has hydrogen bond*|${a.lo.toLowerCase().replace(/[₀-₉]/g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d)))} forms hydrogen bond*|${a.loName} molecules form hydrogen bond*|${a.loName} molecules can form hydrogen bond*|${a.loName} can form hydrogen bond*|${a.loName} molecules have hydrogen bond*|${a.loName} molecules hydrogen bond|${a.loName} has hydrogen bonding|${a.loName} also forms hydrogen bond*|hydrogen bonds between ${a.loName} molecules|hydrogen bonding between ${a.loName} molecules|hydrogen bonds between the ${a.loName} molecules`]] },
  { id: "stronger", text: `Hydrogen bonds are stronger than the other intermolecular forces between ${a.loName} molecules`, accept: [["hydrogen bond* are stronger|hydrogen bond* are much stronger|hydrogen bond* are the strongest|hydrogen bond* is stronger|hydrogen bond* are strong|hydrogen bonding is stronger|hydrogen bonding is much stronger|hydrogen bonding is strong|hydrogen bond* * stronger|hydrogen bond* * * stronger|hydrogen bond* * * * stronger|hydrogen bond* * * * * stronger|hydrogen bond* which are stronger|hydrogen bond* that are stronger|stronger hydrogen bond*|strong hydrogen bond*|hydrogen bond* need* more energy|hydrogen bond* require* more energy|hydrogen bond* take* more energy|more energy to break the hydrogen bond*|more energy to overcome the hydrogen bond*|more energy to break hydrogen bond*|more energy to overcome hydrogen bond*|h bond* are stronger|h bonds * stronger|hydrogen bond* are stronger than"]], reject: [["london forces which are stronger|london forces are stronger|london forces are the strongest|stronger london|van der waals forces are stronger|van der waals which are stronger|dipole forces are stronger|dipole dipole forces are stronger|stronger dipole"]] },
  { id: "energy", text: "So more energy is needed to separate the molecules", accept: [["energy|heat", "more|greater|larger|higher", "overcome|break|separate"]], reject: [["break* the covalent|covalent bonds are broken|covalent bonds break|break* covalent|bonds within the molecule*|bonds in the molecule*|intramolecular"], ["covalent bond*", "break*|broken|overcome"]] }
];

type IF2 = { i: number; low: number; s: number; ord: number[]; a: number; q: number };

export const if2: Pattern<IF2> = {
  pick(rng) {
    return { i: rng.int(0, ISOMERS.length - 1), low: rng.int(0, 1), s: rng.int(0, SERIES.length - 1), ord: rng.shuffle([0, 1, 2]), a: rng.int(0, ANOM.length - 1), q: rng.int(0, HB_DRAW.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const I = ISOMERS[p.i];
      const sorted = [...I.list].sort((x, y) => x[1] - y[1]);
      const right = p.low === 1 ? sorted[0] : sorted[sorted.length - 1];
      const wrong = I.list.filter((x) => x !== right).slice(0, 3);
      return {
        stem: `These are structural isomers with the formula ${I.formula}.`,
        parts: [
          pickOne("a", "(a)", `Which has the ${p.low ? "lowest" : "highest"} boiling temperature?`, right[0], wrong.map((x) => [x[0], `${x[0]} boils at ${x[1]} °C; ${right[0]} at ${right[1]} °C.`] as [string, string]), `${right[0]} is the ${p.low ? "most branched" : "least branched"}: ${p.low ? "fewer" : "more"} points of contact between molecules, so ${p.low ? "weaker" : "stronger"} London forces.`),
          pickOne("b", "(b)", "Why does branching lower the boiling temperature?", "branched molecules have fewer points of contact, so the London forces are weaker", [["branched molecules have fewer electrons", "Isomers have the same number of electrons."], ["branching breaks covalent bonds more easily", "Boiling doesn't break covalent bonds."], ["branched molecules form fewer hydrogen bonds", "Alkanes don't form hydrogen bonds; the London forces are weaker."]], "Branched molecules can't pack as closely, so there is less surface contact and weaker London forces to overcome.")
        ]
      };
    }
    if (difficulty === "medium") {
      const S = SERIES[p.s];
      const items = p.ord.map((k) => S.items[k]);
      const order: OrderSpec = { type: "order", items: items.map(([n]) => ({ id: slug(n.replace(/[₀-₉]/g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d)))), text: n })), answer: [...S.items].sort((a, b) => a[1] - b[1]).map(([n]) => slug(n.replace(/[₀-₉]/g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d))))) };
      return {
        stem: `This question is about the boiling temperatures of the ${S.what}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Put them in order of increasing boiling temperature (1 = lowest).", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${[...S.items].sort((a, b) => a[1] - b[1]).map(([n]) => n).join(" < ")}`], explanation: `Boiling temperatures: ${[...S.items].sort((a, b) => a[1] - b[1]).map(([n, t]) => `${n} ${t} °C`).join(", ")}.` },
          explain("b", "(b)", "Explain this trend.", RISE, 3, `From ${S.items[0][0]} to ${S.items[2][0]} the molecules (or atoms) have more electrons (${S.items.map((x) => x[2]).join(", ")}). So the London forces between them are stronger, and more energy is needed to overcome them.`)
        ]
      };
    }
    const A = ANOM[p.a];
    return { stem: A.text, parts: [explain("a", "(a)", `Explain why ${A.hiName} has the higher boiling temperature.`, anomPoints(A), 3, `${A.hiName[0].toUpperCase() + A.hiName.slice(1)} molecules form hydrogen bonds with each other. Hydrogen bonds are stronger than the other intermolecular forces between ${A.loName} molecules. So more energy is needed to separate the molecules.`), HB_DRAW[p.q]()] };
  }
};

// ---------------------------------------------------------------------------
// IF3 · Solvents and solubility
// ---------------------------------------------------------------------------

const SALTS: Array<[string, string, string]> = [["sodium chloride", "Na⁺", "Cl⁻"], ["potassium bromide", "K⁺", "Br⁻"], ["magnesium chloride", "Mg²⁺", "Cl⁻"], ["lithium iodide", "Li⁺", "I⁻"], ["calcium nitrate", "Ca²⁺", "NO₃⁻"]];
const MISCIBLE: Point[] = [
  { id: "hbond", text: "The alcohol forms hydrogen bonds with water molecules", accept: [["hydrogen bond*|h bond*|h-bond*|hydrogen-bond*|hydrogen bonding", "water|h2o|h₂o"]] },
  { id: "oh", text: "through its –OH group (the O–H hydrogen and the O lone pairs)", accept: [["oh group|o-h group|o–h group|-oh|–oh|hydroxyl|hydroxy|o-h bond|o–h bond|lone pair*"]] }
];
const INSOLUBLE: Point[] = [
  { id: "cannot", text: "The halogenoalkane cannot form hydrogen bonds with water", accept: [["hydrogen bond*|h bond*|h-bond*|hydrogen-bond*|hydrogen bonding", "cannot|cant|unable|no|not|doesnt|does not|dont", "with water|to water|with the water|and water|with h2o|with water molecules"]] },
  { id: "water", text: "The hydrogen bonds between water molecules are stronger than any attractions to the halogenoalkane, so too much energy is needed to break them", accept: [["between water molecules|between the water molecules|between molecules of water|water molecules to each other|water molecules with each other|water molecules themselves|among water molecules|in water|in the water|of water|water water", "hydrogen bond*|h bond*|h-bond*|hydrogen-bond*|hydrogen bonding", "strong*|more energy|energy|break|overcome|disrupt*"]] }
];

const ALCS: Array<[string, string]> = [["methanol", "CH₃OH"], ["ethanol", "C₂H₅OH"], ["propan-1-ol", "C₃H₇OH"], ["propan-2-ol", "(CH₃)₂CHOH"]];
const LONG: Array<[string, string]> = [["octan-1-ol", "8"], ["hexan-1-ol", "6"], ["decan-1-ol", "10"], ["pentan-1-ol", "5"]];
const HALO: Array<[string, string]> = [["1-bromobutane", "C–Br"], ["1-chloropropane", "C–Cl"], ["2-iodopropane", "C–I"], ["chloroethane", "C–Cl"], ["1-bromopropane", "C–Br"]];

type IF3 = { s: number; v: number; a: number; l: number; h: number };

export const if3: Pattern<IF3> = {
  pick(rng) {
    return { s: rng.int(0, SALTS.length - 1), v: rng.int(0, 1), a: rng.int(0, ALCS.length - 1), l: rng.int(0, LONG.length - 1), h: rng.int(0, HALO.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [salt, cat, an] = SALTS[p.s];
    if (difficulty === "easy") {
      return {
        stem: `${salt[0].toUpperCase() + salt.slice(1)} dissolves in water.`,
        parts: [
          pickOne("a", "(a)", `What attracts the ${cat} ions to water molecules?`, "the δ− oxygen atoms of the water molecules (ion–dipole attraction)", [["the δ+ hydrogen atoms of the water molecules", "A positive ion attracts the negative (δ−) end of the water dipole: the oxygen."], ["hydrogen bonds between the ion and water", "Ions don't hydrogen bond; it is an ion–dipole attraction."], ["covalent bonds between the ion and water", "The attraction is electrostatic, not a covalent bond."]], `${cat} is positive, so it attracts the δ− oxygen of each polar water molecule: an ion–dipole attraction (hydration).`),
          pickOne("b", "(b)", `Which part of each water molecule points towards a ${an} ion?`, "the δ+ hydrogen atoms", [["the δ− oxygen atom", "A negative ion attracts the positive (δ+) end of the dipole."], ["the lone pairs on oxygen", "Lone pairs are negative; they point away from a negative ion."], ["no particular part, the water molecules are not polar", "Water is polar, with δ+ hydrogen atoms."]], `${an} is negative, so the δ+ hydrogen atoms of water point towards it.`)
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${ALCS[p.a][0][0].toUpperCase() + ALCS[p.a][0].slice(1)}, ${ALCS[p.a][1]}, mixes completely with water.`,
        parts: [
          explain("a", "(a)", `Explain why ${ALCS[p.a][0]} is miscible with water.`, MISCIBLE, 2, "The alcohol forms hydrogen bonds with water molecules, through its –OH group (the O–H hydrogen and the O lone pairs)."),
          pickOne("b", "(b)", `Why are alcohols with long carbon chains, such as ${LONG[p.l][0]}, much less soluble in water?`, "the long hydrocarbon chain can't form hydrogen bonds with water", [["long-chain alcohols have no –OH group", "They still have an –OH group; the long chain is the problem."], ["they form stronger hydrogen bonds with water", "That would make them more soluble."], ["they are ionic", "Alcohols are covalent molecules."]], "The –OH can hydrogen bond with water, but the large non-polar chain can't, and it disrupts the hydrogen bonding between water molecules.")
        ]
      };
    }
    return p.v === 0
      ? { stem: `${HALO[p.h][0][0].toUpperCase() + HALO[p.h][0].slice(1)} is almost insoluble in water, although its ${HALO[p.h][1]} bond is polar.`, parts: [explain("a", "(a)", `Explain why ${HALO[p.h][0]} is insoluble in water.`, INSOLUBLE, 2, "The halogenoalkane cannot form hydrogen bonds with water. The hydrogen bonds between water molecules are stronger than any attractions to the halogenoalkane, so too much energy is needed to break them.")] }
      : { stem: "Ethanol is used as the solvent in many perfumes.", parts: [pickOne("a", "(a)", "Which property of ethanol makes it a good solvent for perfume?", "it dissolves both polar and non-polar substances and evaporates easily", [["it forms ionic bonds with the scent molecules", "Ethanol is covalent; it dissolves by intermolecular forces."], ["it has a very high boiling temperature, so it stays on the skin", "Ethanol evaporates easily (78 °C), which carries the scent."], ["it is non-polar, so it only dissolves non-polar compounds", "Ethanol has a polar –OH group and a non-polar ethyl group."]], "The –OH group lets ethanol hydrogen bond to polar molecules and the ethyl group attracts non-polar ones by London forces; it is volatile, so it evaporates leaving the scent."), explain("b", "(b)", `Explain why ${HALO[p.h][0]} is insoluble in water.`, INSOLUBLE, 2, "The halogenoalkane cannot form hydrogen bonds with water. The hydrogen bonds between water molecules are stronger than any attractions to the halogenoalkane, so too much energy is needed to break them.")] };
  }
};
