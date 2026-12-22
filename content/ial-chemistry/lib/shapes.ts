// Shapes of molecules and ions (pattern catalogue: content/ial-chemistry/analysis/patterns/shapes-of-molecules.md).
// Spec 1H, Unit 1. Electron-pair repulsion: shapes, bond angles and their explanations.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { explain, f, pickOne, plain, type Pattern, type Point } from "./common";

type Shape = { name: string; angles: number[]; tol: number };
const SHAPES: Record<string, Shape> = {
  "2,0": { name: "linear", angles: [180], tol: 0 },
  "3,0": { name: "trigonal planar", angles: [120], tol: 0 },
  "4,0": { name: "tetrahedral", angles: [109.5], tol: 0.5 },
  "3,1": { name: "pyramidal", angles: [107], tol: 1 },
  "2,2": { name: "bent (V-shaped)", angles: [104.5], tol: 0.5 },
  "5,0": { name: "trigonal bipyramidal", angles: [90, 120], tol: 0 },
  "6,0": { name: "octahedral", angles: [90], tol: 0 },
  "2,3": { name: "linear", angles: [180], tol: 0 },
  "4,2": { name: "square planar", angles: [90], tol: 0 }
};
const SHAPE_NAMES = ["linear", "bent (V-shaped)", "trigonal planar", "pyramidal", "tetrahedral", "trigonal bipyramidal", "octahedral", "square planar"];

type Species = { f: string; name: string; centre: string; bp: number; lp: number };
const NONE: Species[] = [
  { f: "BeCl2", name: "beryllium chloride", centre: "Be", bp: 2, lp: 0 }, { f: "BF3", name: "boron trifluoride", centre: "B", bp: 3, lp: 0 },
  { f: "BCl3", name: "boron trichloride", centre: "B", bp: 3, lp: 0 }, { f: "AlCl3", name: "aluminium chloride (as a gas molecule)", centre: "Al", bp: 3, lp: 0 },
  { f: "CH4", name: "methane", centre: "C", bp: 4, lp: 0 }, { f: "CCl4", name: "tetrachloromethane", centre: "C", bp: 4, lp: 0 },
  { f: "SiCl4", name: "silicon tetrachloride", centre: "Si", bp: 4, lp: 0 }, { f: "NH4+", name: "the ammonium ion", centre: "N", bp: 4, lp: 0 },
  { f: "SiH4", name: "silane", centre: "Si", bp: 4, lp: 0 }, { f: "BH4-", name: "the tetrahydridoborate ion", centre: "B", bp: 4, lp: 0 }
];
const LONE: Species[] = [
  { f: "NH3", name: "ammonia", centre: "N", bp: 3, lp: 1 }, { f: "PF3", name: "phosphorus trifluoride", centre: "P", bp: 3, lp: 1 },
  { f: "PCl3", name: "phosphorus trichloride", centre: "P", bp: 3, lp: 1 }, { f: "H3O+", name: "the oxonium ion", centre: "O", bp: 3, lp: 1 },
  { f: "NF3", name: "nitrogen trifluoride", centre: "N", bp: 3, lp: 1 }, { f: "H2O", name: "water", centre: "O", bp: 2, lp: 2 },
  { f: "NH2-", name: "the amide ion", centre: "N", bp: 2, lp: 2 }, { f: "PH3", name: "phosphine", centre: "P", bp: 3, lp: 1 }
];
const BIG: Species[] = [
  { f: "PCl5", name: "phosphorus pentachloride", centre: "P", bp: 5, lp: 0 }, { f: "PF5", name: "phosphorus pentafluoride", centre: "P", bp: 5, lp: 0 },
  { f: "SF6", name: "sulfur hexafluoride", centre: "S", bp: 6, lp: 0 }, { f: "PF6-", name: "the hexafluorophosphate ion", centre: "P", bp: 6, lp: 0 },
  { f: "XeF4", name: "xenon tetrafluoride", centre: "Xe", bp: 4, lp: 2 }, { f: "XeF2", name: "xenon difluoride", centre: "Xe", bp: 2, lp: 3 },
  { f: "ICl4-", name: "the tetrachloroiodate ion", centre: "I", bp: 4, lp: 2 }, { f: "SiF6 2-", name: "the hexafluorosilicate ion", centre: "Si", bp: 6, lp: 0 }
];
const PAIRS: Array<[Species, Species]> = [
  [LONE[0], NONE[7]], [LONE[3], LONE[5]], [LONE[6], LONE[0]], [LONE[5], LONE[0]], [LONE[0], NONE[4]], [LONE[5], NONE[4]],
  [LONE[2], NONE[5]], [LONE[1], NONE[6]], [LONE[5], NONE[7]], [LONE[6], NONE[7]], [LONE[4], NONE[5]], [LONE[5], NONE[8]], [LONE[2], LONE[5]]
];
/** Hard: a molecule and the ion it forms by gaining or losing a hydrogen ion. */
const ION_PAIRS: Array<[Species, Species]> = [[LONE[0], NONE[7]], [LONE[5], LONE[3]], [LONE[0], LONE[6]]];

const shapeOf = (s: Species) => SHAPES[`${s.bp},${s.lp}`];
const angleSpec = (a: number, tol: number) => ({ ...plain(a), accuracy: { kind: "range" as const, min: a - Math.max(tol, 0.01), max: a + Math.max(tol, 0.01) } });
const deg = (a: number) => `${a}°`;

const REPEL: Point = { id: "repel", text: "The electron pairs repel each other and get as far apart as possible (minimum repulsion)", accept: [["repel*|repulsion", "far apart|as far|minimum|minimi*|least|maximum separation|furthest|farthest|spread out"]] };
const LONE_MORE: Point = { id: "lone", text: "Lone pairs repel more than bond pairs", accept: [["lone pair*|non-bonding pair*|nonbonding pair*", "repel* more|more repulsion|greater repulsion|repel* most|stronger repulsion|repel* strong*|repel* greater|repel* further"]], reject: [["bond pair* repel* more|bonding pair* repel* more|bond pairs repel more than lone"]] };
const pairsPoint = (s: Species): Point => ({
  id: "pairs",
  text: `There are ${s.bp} bond pairs and ${s.lp === 0 ? "no" : s.lp} lone pair${s.lp === 1 ? "" : "s"} around the ${s.centre} atom`,
  accept: [[`${s.bp} bond* pair*|${["", "one", "two", "three", "four", "five", "six"][s.bp]} bond* pair*|${s.bp} bonding|${["", "one", "two", "three", "four", "five", "six"][s.bp]} bonding`]]
});
const lpWords = (s: Species) => (s.lp === 0 ? ["no", "zero", "0"] : s.lp === 1 ? ["1", "one", "a", "only one", "a single", "just one"] : [String(s.lp), ["", "one", "two", "three"][s.lp]]);
/** "n lone pairs" for the one species asked about (never a bare "a lone pair" when there are two or three). */
const lpCount = (s: Species) => [lpWords(s).map((n) => `${n} lone pair*`).join("|")];
/** Names a student may use for a species: its name (without "the"), its formula, and "the ion" forms. */
const speciesNames = (s: Species) => {
  const name = s.name.replace(/^the /, "");
  const formula = s.f.toLowerCase().replace(/[^a-z0-9]/g, "");
  return [...new Set([name, formula, name.replace(/ ion$/, ""), `${formula} ion`])];
};
/**
 * A lone-pair count tied to its species ("water has two lone pairs", "two lone pairs on water"), for
 * comparing two species: a count next to the wrong name, or one sentence naming both, is left for
 * the second opinion rather than awarded.
 */
const lpTied = (s: Species) => {
  const alts: string[] = [];
  for (const nm of speciesNames(s)) {
    for (const n of lpWords(s)) {
      alts.push(`${nm} has ${n} lone pair*`, `${nm} has only ${n} lone pair*`, `${nm} with ${n} lone pair*`, `${nm} contains ${n} lone pair*`, `${n} lone pair* in ${nm}`, `${n} lone pair* on ${nm}`, `${n} lone pair* in the ${nm}`);
    }
  }
  return [alts.join("|")];
};

function shapePart(id: string, label: string, s: Species): QuestionPart {
  const sh = shapeOf(s);
  const wrong = SHAPE_NAMES.filter((n) => n !== sh.name);
  const near: Record<string, string> = {
    pyramidal: "trigonal planar", "trigonal planar": "pyramidal", "bent (V-shaped)": "linear", linear: "bent (V-shaped)", tetrahedral: "square planar", "square planar": "tetrahedral", octahedral: "trigonal bipyramidal", "trigonal bipyramidal": "octahedral"
  };
  const opts = [near[sh.name], ...wrong.filter((w) => w !== near[sh.name])].slice(0, 3);
  const feedback = (w: string) => (w === near[sh.name] ? `Count all the electron pairs around the ${s.centre} atom, lone pairs included: ${s.bp} bond pairs and ${s.lp} lone pair${s.lp === 1 ? "" : "s"}.` : `That shape has a different number of electron pairs.`);
  return pickOne(id, label, `What is the shape of ${s.name}, ${f(s.f)}?`, sh.name, opts.map((w) => [w, feedback(w)] as [string, string]), `${s.bp + s.lp} electron pairs around ${s.centre} (${s.bp} bond, ${s.lp} lone): the pairs take up ${s.bp + s.lp === 4 ? "a tetrahedral" : s.bp + s.lp === 5 ? "a trigonal bipyramidal" : s.bp + s.lp === 6 ? "an octahedral" : s.bp + s.lp === 3 ? "a trigonal planar" : "a linear"} arrangement, and the shape, from the atoms only, is ${sh.name}.`);
}

function anglePart(id: string, label: string, s: Species): QuestionPart {
  const sh = shapeOf(s);
  const two = sh.angles.length === 2;
  return {
    id,
    label,
    stem: two ? `Give the two different bond angles in ${f(s.f)}.` : `Give the bond angle in ${f(s.f)}.`,
    boxes: sh.angles.map((a, j) => ({
      id: two ? `a${j + 1}` : "v",
      label: two ? (j === 0 ? "Smaller angle / °:" : "Larger angle / °:") : "Bond angle / °:",
      answer: angleSpec(a, sh.tol),
      ...(s.lp > 0 && a !== 109.5 ? { commonErrors: [{ match: angleSpec(109.5, 0), feedback: "109.5° is for four bond pairs. Lone pairs repel more, so the angle between the bonds is smaller." }] } : {})
    })),
    rule: two ? { kind: "final", final: ["a1", "a2"], marks: 1 } : { kind: "all", marks: 1 },
    markScheme: [`B1 ${sh.angles.map(deg).join(" and ")}${sh.tol ? ` (accept ${deg(sh.angles[0] - sh.tol)} to ${deg(sh.angles[0] + sh.tol)})` : ""}`],
    explanation: s.lp === 0 ? `With ${s.bp} bond pairs and no lone pairs the pairs repel equally: ${sh.angles.map(deg).join(" and ")}.` : `Starting from ${s.bp + s.lp === 4 ? "109.5°" : "the arrangement of all the pairs"}, each lone pair repels more than a bond pair and closes the bond angle${s.bp + s.lp === 4 ? " by about 2.5°" : ""}: ${sh.angles.map(deg).join(" and ")}.`
  };
}

function pairCounts(id: string, label: string, s: Species): QuestionPart {
  return {
    id,
    label,
    stem: `How many bond pairs and lone pairs of electrons are there around the ${s.centre} atom in ${f(s.f)}?`,
    boxes: [
      { id: "b", label: "Bond pairs:", answer: plain(s.bp) },
      { id: "l", label: "Lone pairs:", answer: plain(s.lp) }
    ],
    rule: { kind: "final", final: ["b", "l"], marks: 1 },
    markScheme: [`B1 ${s.bp} bond pairs and ${s.lp} lone pair${s.lp === 1 ? "" : "s"} (both needed)`],
    explanation: `${s.centre} forms ${s.bp} bonds, each a bond pair; ${s.lp === 0 ? "all its outer electrons are used in bonding, so there are no lone pairs" : `the outer electrons not used in bonding make ${s.lp} lone pair${s.lp === 1 ? "" : "s"}`}.`
  };
}

type SM = { n: number; l: number; b: number; pr: number; x: number };

export const sm1: Pattern<SM> = {
  pick(rng) {
    return { n: rng.int(0, NONE.length - 1), l: rng.int(0, LONE.length - 1), b: rng.int(0, BIG.length - 1), pr: rng.int(0, PAIRS.length - 1), x: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const s = NONE[p.n];
      return { stem: `This question is about the shape of ${s.name}, ${f(s.f)}.`, parts: [shapePart("a", "(a)", s), anglePart("b", "(b)", s)] };
    }
    if (difficulty === "medium") {
      const s = LONE[p.l];
      return {
        stem: `This question is about the shape of ${s.name}, ${f(s.f)}.`,
        parts: [pairCounts("a", "(a)", s), shapePart("b", "(b)", s), anglePart("c", "(c)", s), explain("d", "(d)", `Explain why the bond angle in ${f(s.f)} is smaller than 109.5°.`, [{ ...pairsPoint(s), accept: [lpCount(s)], text: `${cap1(s.name)} has ${s.lp} lone pair${s.lp === 1 ? "" : "s"} (and ${s.bp} bond pairs)` }, LONE_MORE], 2, `There are four electron pairs around ${s.centre}, but ${s.lp} ${s.lp === 1 ? "is a lone pair" : "are lone pairs"}. Lone pairs repel more strongly than bond pairs, so they push the bonds closer together and the angle falls below 109.5°.`)]
      };
    }
    const s = BIG[p.b];
    return {
      stem: `This question is about ${s.name}, ${f(s.f)}.`,
      parts: [
        pairCounts("a", "(a)", s),
        shapePart("b", "(b)", s),
        anglePart("c", "(c)", s),
        explain("d", "(d)", `Explain why ${f(s.f)} has this shape.`, s.lp === 0 ? [{ ...pairsPoint(s), text: `There are ${s.bp} bond pairs around ${s.centre}` }, REPEL] : [{ ...pairsPoint(s), accept: [[pairsPoint(s).accept[0][0], lpCount(s)[0]]], text: `There are ${s.bp} bond pairs and ${s.lp} lone pairs around ${s.centre}` }, REPEL, LONE_MORE], s.lp === 0 ? 2 : 3, s.lp === 0 ? `${s.bp} bond pairs around ${s.centre} repel each other equally and get as far apart as possible, which gives the ${shapeOf(s).name} shape.` : `${s.bp} bond pairs and ${s.lp} lone pairs around ${s.centre} repel to get as far apart as possible. The lone pairs repel most, so they take positions as far from each other as they can, leaving the atoms in a ${shapeOf(s).name} shape.`)
      ]
    };
  }
};

export const sm2: Pattern<SM> = {
  pick: sm1.pick,
  build(p, difficulty): QuestionContent {
    const [a, b] = PAIRS[p.pr];
    const [sa, sb] = [shapeOf(a), shapeOf(b)];
    const small = sa.angles[0] < sb.angles[0] ? a : b;
    const big = small === a ? b : a;
    if (difficulty === "easy") {
      return {
        stem: `${cap1(a.name)}, ${f(a.f)}, and ${b.name}, ${f(b.f)}, have different bond angles.`,
        parts: [
          { ...anglePart("a", "(a)", a), stem: `Give the bond angle in ${f(a.f)}.` },
          { ...anglePart("b", "(b)", b), stem: `Give the bond angle in ${f(b.f)}.` },
          pickOne("c", "(c)", `Which statement explains why the bond angle in ${f(small.f)} is smaller than in ${f(big.f)}?`, `${f(small.f)} has more lone pairs, and lone pairs repel more than bond pairs`, [[`${f(small.f)} has more bond pairs, which repel more than lone pairs`, "Lone pairs repel more strongly than bond pairs."], [`${f(small.f)} has fewer electron pairs in total`, `Both have four electron pairs around the central atom; the difference is how many are lone pairs.`], [`the bonds in ${f(small.f)} are longer`, "Bond angles depend on the repulsion between electron pairs."]], `${f(small.f)} has ${small.lp} lone pair${small.lp === 1 ? "" : "s"}; ${f(big.f)} has ${big.lp}. Each lone pair repels more than a bond pair and squeezes the bonds together.`)
        ]
      };
    }
    const points: Point[] = [
      { id: "small", text: `${cap1(small.name)} has ${small.lp} lone pair${small.lp === 1 ? "" : "s"} (and ${small.bp} bond pairs)`, accept: [lpTied(small)] },
      { id: "big", text: `${cap1(big.name)} has ${big.lp === 0 ? "no" : big.lp} lone pair${big.lp === 1 ? "" : "s"} (and ${big.bp} bond pairs)`, accept: [lpTied(big)] },
      LONE_MORE
    ];
    const comparison = explain(difficulty === "medium" ? "c" : "b", difficulty === "medium" ? "(c)" : "(b)", `Explain why the bond angle in ${f(small.f)} is smaller than the bond angle in ${f(big.f)}.`, points, 3, `${cap1(small.name)} has ${small.lp} lone pair${small.lp === 1 ? "" : "s"} and ${small.bp} bond pairs; ${big.name} has ${big.lp} lone pair${big.lp === 1 ? "" : "s"} and ${big.bp} bond pairs. Lone pairs repel more than bond pairs, so the more lone pairs, the more the bonds are pushed together.`);
    if (difficulty === "medium") {
      const lead = [shapePart("a", "(a)", a), shapePart("a", "(a)", b), pairCounts("a", "(a)", a), pairCounts("a", "(a)", b)][p.x];
      return { stem: `${cap1(a.name)}, ${f(a.f)}, and ${b.name}, ${f(b.f)}, have different bond angles.`, parts: [lead, { ...anglePart("b", "(b)", small), stem: `Give the bond angle in ${f(small.f)}.` }, comparison] };
    }
    // Hard: an ion and the molecule it forms from (gaining or losing H+).
    const [parent, ion] = ION_PAIRS[p.pr % ION_PAIRS.length];
    const gain = /\+$/.test(ion.f);
    const [hs, hb] = [shapeOf(ion).angles[0] < shapeOf(parent).angles[0] ? ion : parent, shapeOf(ion).angles[0] < shapeOf(parent).angles[0] ? parent : ion];
    const hardCompare = explain("c", "(c)", `Explain why the bond angle in ${f(hs.f)} is smaller than the bond angle in ${f(hb.f)}.`, [
      { id: "small", text: `${cap1(hs.name)} has ${hs.lp} lone pair${hs.lp === 1 ? "" : "s"} (and ${hs.bp} bond pairs)`, accept: [lpTied(hs)] },
      { id: "big", text: `${cap1(hb.name)} has ${hb.lp === 0 ? "no" : hb.lp} lone pair${hb.lp === 1 ? "" : "s"} (and ${hb.bp} bond pairs)`, accept: [lpTied(hb)] },
      LONE_MORE
    ], 3, `${cap1(hs.name)} has ${hs.lp} lone pair${hs.lp === 1 ? "" : "s"}; ${hb.name} has ${hb.lp}. Lone pairs repel more than bond pairs, so the bonds in ${f(hs.f)} are pushed closer together.`);
    const extra = [shapePart("d", "(d)", ion), shapePart("d", "(d)", parent), pairCounts("d", "(d)", ion), pickOne("d", "(d)", `What type of bond ${gain ? "forms" : "is broken"} when ${f(ion.f)} ${gain ? "forms from" : "forms from"} ${f(parent.f)}?`, gain ? "a dative covalent bond from the lone pair to H+" : "a covalent N–H or O–H bond, whose pair stays behind as a lone pair", [[gain ? "an ionic bond between the molecule and H+" : "an ionic bond between the ion and H+", "The bond to hydrogen is covalent: both electrons are shared."], [gain ? "a covalent bond with one electron from each atom" : "a dative bond from H to the central atom", gain ? "H+ has no electrons: both electrons come from the lone pair, so it is dative." : "The electron pair stays on the central atom when H+ leaves."]], gain ? `H+ has no electrons, so both electrons in the new bond come from the lone pair on ${parent.centre}: a dative covalent bond. Once formed it is the same as the other bonds.` : `When H+ leaves, both electrons of the bond stay on ${parent.centre}, becoming a new lone pair.`)][p.x];
    return {
      stem: `${cap1(ion.name)}, ${f(ion.f)}, forms when ${parent.name}, ${f(parent.f)}, ${gain ? "accepts a hydrogen ion, \\(\\mathrm{H^{+}}\\), using a lone pair to form a dative covalent bond" : "loses a hydrogen ion, \\(\\mathrm{H^{+}}\\), leaving the bonding pair behind as a lone pair"}.`,
      parts: [
        { ...anglePart("a", "(a)", parent), stem: `Give the bond angle in ${f(parent.f)}.` },
        { ...anglePart("b", "(b)", ion), stem: `Give the bond angle in ${f(ion.f)}.` },
        hardCompare,
        extra
      ]
    };
  }
};
const cap1 = (t: string) => t[0].toUpperCase() + t.slice(1);
