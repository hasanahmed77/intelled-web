// Lattice energy, Born–Haber cycles and enthalpies of solution
// (pattern catalogue: content/ial-chemistry/analysis/patterns/lattice-energy.md). Spec 4D, Unit 4.
// Values in kJ mol⁻¹, rounded Data Booklet-style figures; lattice energies are for forming the lattice (exothermic).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, explain, perr, pickOne, plain, type Pattern, type Point } from "./common";
import { pickEquation } from "./equations";

const near = (v: number, d = 1): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v - d, max: v + d } });
const sgn = (v: number) => (v > 0 ? "+" : "−") + Math.abs(v);

type Metal = { sym: string; at: number; ie: number[] };
type NonMetal = { sym: string; half: string; at: number; ea: number[]; ion: string; charge: number };
const M: Record<string, Metal> = {
  Na: { sym: "Na", at: 107, ie: [496] }, K: { sym: "K", at: 89, ie: [419] }, Li: { sym: "Li", at: 159, ie: [520] },
  Mg: { sym: "Mg", at: 148, ie: [738, 1451] }, Ca: { sym: "Ca", at: 178, ie: [590, 1145] }, Al: { sym: "Al", at: 324, ie: [578, 1817, 2745] }
};
const X: Record<string, NonMetal> = {
  Cl: { sym: "Cl", half: "½Cl₂(g)", at: 122, ea: [-349], ion: "Cl⁻", charge: 1 }, Br: { sym: "Br", half: "½Br₂(l)", at: 112, ea: [-325], ion: "Br⁻", charge: 1 },
  F: { sym: "F", half: "½F₂(g)", at: 79, ea: [-328], ion: "F⁻", charge: 1 }, O: { sym: "O", half: "½O₂(g)", at: 249, ea: [-141, 798], ion: "O²⁻", charge: 2 }
};
type Salt = { f: string; m: string; x: string; nm: number; nx: number; dfh: number };
const SALTS: Salt[] = [
  { f: "NaCl", m: "Na", x: "Cl", nm: 1, nx: 1, dfh: -411 }, { f: "KCl", m: "K", x: "Cl", nm: 1, nx: 1, dfh: -437 }, { f: "LiF", m: "Li", x: "F", nm: 1, nx: 1, dfh: -616 },
  { f: "KBr", m: "K", x: "Br", nm: 1, nx: 1, dfh: -394 }, { f: "MgCl₂", m: "Mg", x: "Cl", nm: 1, nx: 2, dfh: -641 }, { f: "CaCl₂", m: "Ca", x: "Cl", nm: 1, nx: 2, dfh: -796 },
  { f: "MgO", m: "Mg", x: "O", nm: 1, nx: 1, dfh: -602 }, { f: "CaO", m: "Ca", x: "O", nm: 1, nx: 1, dfh: -635 }, { f: "K₂O", m: "K", x: "O", nm: 2, nx: 1, dfh: -361 },
  { f: "Na₂O", m: "Na", x: "O", nm: 2, nx: 1, dfh: -414 }, { f: "AlCl₃", m: "Al", x: "Cl", nm: 1, nx: 3, dfh: -704 }
];
function steps(s: Salt) {
  const m = M[s.m];
  const x = X[s.x];
  const list: Array<{ key: string; name: string; v: number; n: number }> = [
    { key: "atm", name: `atomisation of ${m.sym}`, v: m.at, n: s.nm },
    ...m.ie.map((v, i) => ({ key: `ie${i + 1}`, name: `${["first", "second", "third"][i]} ionisation energy of ${m.sym}`, v, n: s.nm })),
    { key: "atx", name: `atomisation of ${x.sym}`, v: x.at, n: s.nx },
    ...x.ea.map((v, i) => ({ key: `ea${i + 1}`, name: `${["first", "second"][i]} electron affinity of ${x.sym}`, v, n: s.nx }))
  ];
  const sum = list.reduce((a, st) => a + st.n * st.v, 0);
  return { list, sum, le: s.dfh - sum };
}
const line = (st: { name: string; v: number }) => `${st.name} ${sgn(st.v)}`;

const STEP_NAMES: Array<[string, string]> = [
  ["Na(s) → Na(g)", "enthalpy change of atomisation of sodium"], ["½Cl₂(g) → Cl(g)", "enthalpy change of atomisation of chlorine"],
  ["Na(g) → Na⁺(g) + e⁻", "first ionisation energy of sodium"], ["Cl(g) + e⁻ → Cl⁻(g)", "first electron affinity of chlorine"],
  ["O⁻(g) + e⁻ → O²⁻(g)", "second electron affinity of oxygen"], ["Mg⁺(g) → Mg²⁺(g) + e⁻", "second ionisation energy of magnesium"],
  ["Na⁺(g) + Cl⁻(g) → NaCl(s)", "lattice energy of sodium chloride"], ["Na(s) + ½Cl₂(g) → NaCl(s)", "enthalpy change of formation of sodium chloride"]
];

type LE1 = { s: number; q: number; miss: number };

const fixMinus = (t: string) => t.replace(/\+ -(\d+(?:\.\d+)?)/g, "+ (−$1)").replace(/(^|[\s(\[:,=])-(\d)/g, "$1−$2");
function tidy(q: QuestionContent): QuestionContent {
  return { ...q, stem: fixMinus(q.stem), parts: q.parts.map((pt) => ({ ...pt, stem: fixMinus(pt.stem), markScheme: pt.markScheme.map(fixMinus), explanation: fixMinus(pt.explanation) })) };
}

const le1Raw: Pattern<LE1> = {
  pick(rng) {
    return { s: rng.int(0, SALTS.length - 1), q: rng.int(0, STEP_NAMES.length - 1), miss: rng.int(0, 5) };
  },
  accept(p, difficulty) {
    const s = SALTS[p.s];
    if (difficulty === "hard") return s.nm + s.nx > 2;
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [eq, name] = STEP_NAMES[p.q];
      const other = STEP_NAMES[(p.q + 4) % STEP_NAMES.length];
      const wrong = (right: string) => STEP_NAMES.filter(([, n]) => n !== right).slice(0, 3).map(([, n]) => [n, `${n[0].toUpperCase() + n.slice(1)} is a different step.`] as [string, string]);
      return {
        stem: "A Born–Haber cycle is drawn for an ionic compound.",
        parts: [pickOne("a", "(a)", `Which enthalpy change does this equation represent? ${eq}`, name, wrong(name), `${eq}: the ${name}.`), pickOne("b", "(b)", `Which enthalpy change does this equation represent? ${other[0]}`, other[1], wrong(other[1]), `${other[0]}: the ${other[1]}.`)]
      };
    }
    const s = SALTS[p.s];
    const { list, sum, le } = steps(s);
    if (difficulty === "medium") {
      const forget = list.reduce((a, st) => a + st.v, 0);
      return {
        stem: `Data for ${s.f}, in kJ mol\\(^{-1}\\): ${list.map(line).join("; ")}; enthalpy change of formation of ${s.f} ${sgn(s.dfh)}.`,
        parts: [calc("a", "(a)", `Calculate the lattice energy of ${s.f}, in kJ mol\\(^{-1}\\).`, { label: "Lattice energy / kJ mol\\(^{-1}\\):", answer: near(le), errors: perr(le, [[-le, "Lattice energy (forming the lattice) is exothermic."], ...(s.nm + s.nx > 2 ? [[s.dfh - forget, `${s.f} has ${s.nm > 1 ? `two ${s.m} atoms` : `${s.nx === 2 ? "two" : "three"} ${s.x} atoms`}: multiply their steps.`] as [number, string]] : [])]) }, 2, ["M1 lattice energy = ΔfH − (sum of the other steps, with multiples)", `A1 ${sgn(le)} kJ mol⁻¹`], `Lattice energy = ${s.dfh} − (${list.map((st) => `${st.n > 1 ? `${st.n} × ` : ""}${st.v}`).join(" + ")}) = ${s.dfh} − ${sum} = ${sgn(le)} kJ mol⁻¹.`), pickOne("b", "(b)", `Which enthalpy change does this equation represent? ${STEP_NAMES[p.q][0]}`, STEP_NAMES[p.q][1], STEP_NAMES.filter(([, n]) => n !== STEP_NAMES[p.q][1]).slice(0, 3).map(([, n]) => [n, `${n[0].toUpperCase() + n.slice(1)} is a different step.`] as [string, string]), `${STEP_NAMES[p.q][0]}: the ${STEP_NAMES[p.q][1]}.`)]
      };
    }
    const target = list[p.miss % list.length];
    const known = list.filter((st) => st !== target);
    const noMult = s.dfh - le - known.reduce((a, st) => a + st.n * st.v, 0);
    return {
      stem: `Data for ${s.f}, in kJ mol\\(^{-1}\\): ${known.map(line).join("; ")}; enthalpy change of formation ${sgn(s.dfh)}; lattice energy ${sgn(le)}.`,
      parts: [calc("a", "(a)", `Calculate the ${target.name}, in kJ mol\\(^{-1}\\).`, { label: "Value / kJ mol\\(^{-1}\\):", answer: near(target.v), errors: perr(target.v, [[noMult, `${s.f} has ${target.n} of these: divide by ${target.n}.`], [-target.v, "Check the sign: rearrange the cycle carefully."]]) }, 2, [`M1 ${target.n > 1 ? `${target.n} × ` : ""}value = ΔfH − lattice energy − (the other steps, with multiples)`, `A1 ${sgn(target.v)} kJ mol⁻¹`], `${target.n > 1 ? `${target.n} × ` : ""}${target.name} = ${s.dfh} − (${le}) − (${known.map((st) => `${st.n > 1 ? `${st.n} × ` : ""}${st.v}`).join(" + ")}) = ${target.n * target.v}${target.n > 1 ? `, so the value is ${sgn(target.v)}` : ""} kJ mol⁻¹.`)]
    };
  }
};

// ---------------------------------------------------------------------------
// LE2 · Theoretical vs experimental, trends
// ---------------------------------------------------------------------------

const EA_EQ: Array<[string, string, Array<[string, string]>]> = [
  ["first electron affinity of chlorine", "Cl(g) + e⁻ → Cl⁻(g)", [["½Cl₂(g) + e⁻ → Cl⁻(g)", "Electron affinity starts from gaseous atoms."], ["Cl(g) → Cl⁺(g) + e⁻", "That is ionisation."], ["Cl₂(g) + 2e⁻ → 2Cl⁻(g)", "It is per mole of gaseous atoms."]]],
  ["first electron affinity of oxygen", "O(g) + e⁻ → O⁻(g)", [["½O₂(g) + e⁻ → O⁻(g)", "Electron affinity starts from gaseous atoms."], ["O(g) + 2e⁻ → O²⁻(g)", "The first electron affinity adds one electron."], ["O⁻(g) + e⁻ → O²⁻(g)", "That is the second electron affinity."]]],
  ["second electron affinity of oxygen", "O⁻(g) + e⁻ → O²⁻(g)", [["O(g) + e⁻ → O⁻(g)", "That is the first electron affinity."], ["O(g) + 2e⁻ → O²⁻(g)", "The second electron affinity adds one electron to O⁻."], ["O²⁻(g) → O⁻(g) + e⁻", "That is the reverse."]]],
  ["first electron affinity of bromine", "Br(g) + e⁻ → Br⁻(g)", [["½Br₂(l) + e⁻ → Br⁻(g)", "Electron affinity starts from gaseous atoms."], ["Br(g) → Br⁺(g) + e⁻", "That is ionisation."], ["Br⁻(g) → Br(g) + e⁻", "That is the reverse."]]]
];
const SETS: Array<[string[], string, string, string]> = [
  [["NaCl", "KCl", "MgCl₂", "NaF"], "MgCl₂", "KCl", "Mg²⁺ has a higher charge and smaller radius; K⁺ is the largest singly charged ion here."],
  [["MgO", "CaO", "NaCl", "KBr"], "MgO", "KBr", "Mg²⁺ and O²⁻ are small and doubly charged; K⁺ and Br⁻ are large and singly charged."],
  [["LiF", "NaCl", "KCl", "KBr"], "LiF", "KBr", "The smallest ions (Li⁺, F⁻) attract most strongly; K⁺ and Br⁻ are the largest."],
  [["CaO", "CaCl₂", "KCl", "MgO"], "MgO", "KCl", "Doubly charged small ions give the strongest attraction."],
  [["NaF", "NaCl", "NaBr", "NaI"], "NaF", "NaI", "Same cation: the smallest anion (F⁻) gives the most exothermic value; I⁻ is the largest."]
];
const PAIRS: Array<[string, number, number, boolean]> = [
  ["NaCl", -780, -787, false], ["KBr", -679, -689, false], ["AgCl", -770, -905, true], ["AgI", -808, -889, true], ["MgI₂", -1944, -2327, true], ["ZnS", -3420, -3615, true], ["KCl", -702, -711, false], ["LiI", -730, -759, true]
];
const POLAR: Point[] = [
  { id: "polarise", text: "The cation polarises (distorts) the anion's electron cloud", accept: [["polaris*|distort*", "anion|electron cloud|electron density|electrons|negative ion|iodide|chloride|sulfide|ion"]], reject: [["anion polari*|anion distort*|anions polari*|anions distort*|iodide polari*|iodide ion polari*|iodide distort*|polari* the cation|distort* the cation|polari* the lithium|distort* the lithium|cations electron cloud|cation s electron cloud|electron cloud of the cation|electron cloud of the lithium|polari* the positive ion|distort* the positive ion"]] },
  { id: "covalent", text: "so the bonding has some covalent character", accept: [["covalent"]], reject: [["no covalent|not covalent|purely ionic|100% ionic|completely ionic"]] }
];

type LE2 = { e: number; s: number; most: number; p: number };

const le2Raw: Pattern<LE2> = {
  pick(rng) {
    return { e: rng.int(0, EA_EQ.length - 1), s: rng.int(0, SETS.length - 1), most: rng.int(0, 1), p: rng.int(0, PAIRS.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return PAIRS[p.p][3];
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [name, eq, wrong] = EA_EQ[p.e];
      return {
        stem: "Electron affinities are steps in Born–Haber cycles.",
        parts: [
          pickEquation("a", "(a)", `Which equation represents the ${name}?`, eq, wrong, `The ${name}: ${eq} (one mole of gaseous ${name.includes("second") ? "1− ions" : "atoms"} each gaining one electron).`),
          pickOne("b", "(b)", "Why is the second electron affinity of oxygen endothermic?", "the electron is added to a negative ion, which repels it", [["oxygen is very electronegative", "That would make it exothermic; the issue is repulsion."], ["the electron goes into a new shell", "It goes into the same 2p subshell."], ["energy is needed to break the O=O bond", "That is atomisation."]], "O⁻ repels the incoming electron, so energy must be put in.")
        ]
      };
    }
    if (difficulty === "medium") {
      const [list, most, least, why] = SETS[p.s];
      const right = p.most ? most : least;
      return {
        stem: `Consider the lattice energies of ${list.join(", ")}.`,
        parts: [pickOne("a", "(a)", `Which has the ${p.most ? "most" : "least"} exothermic lattice energy?`, right, list.filter((x) => x !== right).map((x) => [x, why] as [string, string]), why)]
      };
    }
    const [f, theo, exp] = PAIRS[p.p];
    const near = PAIRS.filter(([, , , cov]) => !cov);
    const [nf] = near[p.s % near.length];
    return {
      stem: `For ${f}, the theoretical lattice energy (from a purely ionic model) is ${theo} kJ mol\\(^{-1}\\) and the Born–Haber value is ${exp} kJ mol\\(^{-1}\\).`,
      parts: [
        explain("a", "(a)", "Explain why the Born–Haber value is more exothermic than the theoretical value.", POLAR, 2, "The cation polarises the anion's electron cloud, so the bonding has some covalent character, which the purely ionic model leaves out."),
        pickOne("b", "(b)", `For ${nf}, the two values agree closely. What does that show?`, "the bonding is almost purely ionic", [["the bonding is mainly covalent", "Close agreement means the ionic model works."], ["the ions are highly polarising", "Then they would disagree."], ["the Born–Haber data are wrong", "They agree, so the model fits."]], "Close agreement means the ions behave as perfect spheres: almost purely ionic.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// LE3 · Enthalpies of solution and hydration
// ---------------------------------------------------------------------------

const HYD: Record<string, [string, number, number]> = { Na: ["Na⁺", -406, 1], K: ["K⁺", -322, 1], Li: ["Li⁺", -519, 1], Mg: ["Mg²⁺", -1920, 2], Ca: ["Ca²⁺", -1650, 2], Cl: ["Cl⁻", -364, 1], Br: ["Br⁻", -335, 1], F: ["F⁻", -506, 1] };
const SOL: Array<{ f: string; c: string; a: string; n: number; le: number }> = [
  { f: "NaCl", c: "Na", a: "Cl", n: 1, le: -787 }, { f: "KCl", c: "K", a: "Cl", n: 1, le: -711 }, { f: "LiCl", c: "Li", a: "Cl", n: 1, le: -853 },
  { f: "NaBr", c: "Na", a: "Br", n: 1, le: -747 }, { f: "KBr", c: "K", a: "Br", n: 1, le: -679 }, { f: "MgCl₂", c: "Mg", a: "Cl", n: 2, le: -2526 },
  { f: "CaCl₂", c: "Ca", a: "Cl", n: 2, le: -2258 }, { f: "NaF", c: "Na", a: "F", n: 1, le: -923 }, { f: "CaBr₂", c: "Ca", a: "Br", n: 2, le: -2176 }
];
const HYD_WHY: Point[] = [
  { id: "density", text: "The smaller (or more highly charged) ion has a higher charge density", accept: [["higher charge density|greater charge density|larger charge density|high charge density|charge density is higher|charge density is greater|charge density is high|higher charge to size|greater charge to size|higher charge/size|charge to size ratio is higher|charge to size ratio is greater|smaller ion|ion is smaller|smaller radius|smaller ionic radius|smaller cation|smaller anion|is smaller|more highly charged|higher charge|greater charge|larger charge|more charge"]] },
  { id: "attract", text: "so it attracts the water molecules' dipoles more strongly", accept: [["attract*|attraction*|pull*|draw*", "water|h2o|dipole*|oxygen|lone pair*", "more strongly|stronger|strongly|greater|more firmly|more tightly|attract* * more|attract* more|more attract*|pull* * more|more energy"]], reject: [["hydrogen bond*|covalent bond*|repel*"], ["less strongly|weaker|more weakly|less attract*|attract* * less|less firmly"]] }
];
const ION_NAMES: Record<string, string> = { "Li⁺": "lithium", "K⁺": "potassium", "Mg²⁺": "magnesium", "Na⁺": "sodium", "F⁻": "fluoride", "Br⁻": "bromide", "Ca²⁺": "calcium", "Al³⁺": "aluminium" };
/** The ion with the less exothermic hydration, said to be the smaller or denser one: never the density point. */
const weakerIon = (ion: string) => {
  const names = [ion, ION_NAMES[ion], `${ION_NAMES[ion]} ion`, `the ${ION_NAMES[ion]} ion`];
  return [names.flatMap((n) => [`${n} is smaller`, `${n} ion is smaller`, `${n} has a higher charge density`, `${n} has a greater charge density`, `${n} has the higher charge density`, `${n} has a smaller radius`, `${n} has a higher charge`, `${n} is more highly charged`]).join("|")];
};
/** "K+ is smaller, so it attracts water more strongly": the weaker ion said to attract more. */
const weakerAttracts = (ion: string) => {
  const names = [ion, ION_NAMES[ion], `${ION_NAMES[ion]} ion`, `the ${ION_NAMES[ion]} ion`];
  return [names.flatMap((n) => [`${n} attract*`, `${n} ions attract*`, `${n} is smaller so it attract*`, `${n} ion is smaller so it attract*`, `${n} is smaller and attract*`, `${n} has a higher charge density so it attract*`, `${n} attract* * more`, `${n} attract* * * more`]).join("|")];
};
/** Size or charge density tied to the wrong direction: "a larger ion has a higher charge density", "the smaller ion has a lower charge density". */
const SIZE_WRONG = ["larger", "bigger"].flatMap((w) => [`${w} ion has a higher|${w} ion has a greater|${w} ion has higher|${w} ions have a higher|${w} ions have higher|${w} ion * higher charge density|${w} ion * greater charge density|${w} radius * higher charge density|${w} ion is more|${w} ion attract* * more|${w} ion attract* more`]).concat(["smaller ion has a lower|smaller ion has lower|smaller ion has a smaller charge density|smaller ion * lower charge density|smaller ion has less|smaller ions have a lower|smaller radius * lower charge density|higher charge * lower charge density"]).join("|");
const isHigher = (ion: string) => /[²³]/.test(ion);
/** The density point worded for the ions in the question. */
const densityText = (big: string, small: string) => isHigher(big) && !isHigher(small) || /³/.test(big) && !/³/.test(small) ? `${big} has a higher charge and is smaller, so its charge density is higher` : `${big} is smaller (same charge), so its charge density is higher`;
const HYD_PAIRS: Array<[string, string]> = [["Li⁺", "K⁺"], ["Mg²⁺", "Na⁺"], ["F⁻", "Br⁻"], ["Mg²⁺", "Ca²⁺"], ["Al³⁺", "Na⁺"], ["Na⁺", "K⁺"]];

type LE3 = { s: number; h: number };

const le3Raw: Pattern<LE3> = {
  pick(rng) {
    return { s: rng.int(0, SOL.length - 1), h: rng.int(0, HYD_PAIRS.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return SOL[p.s].n === 2;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const S = SOL[p.s];
    const [ci, ch] = HYD[S.c];
    const [ai, ah] = HYD[S.a];
    const sol = -S.le + ch + S.n * ah;
    if (difficulty === "easy") {
      return {
        stem: `The enthalpy change of solution of ${S.f} can be found from its lattice energy (L, for forming the lattice) and the enthalpy changes of hydration of its ions.`,
        parts: [
          pickOne("a", "(a)", `Which expression gives ΔsolH(${S.f})?`, "minus the lattice energy, plus the hydration enthalpies of all the ions", [["the lattice energy plus the hydration enthalpies of all the ions", "Dissolving breaks the lattice: the reverse of the lattice energy, −L."], ["minus the lattice energy, minus the hydration enthalpies of all the ions", "Hydration releases energy: add the hydration enthalpies."], ["the lattice energy minus the hydration enthalpies of all the ions", "That is the reverse of dissolving."]], `ΔsolH = −L + ΔhydH(${ci})${S.n > 1 ? ` + ${S.n} × ` : " + "}ΔhydH(${ai}): break up the lattice (−L), then hydrate each gaseous ion.`),
          calc("b", "(b)", `L = ${S.le}, ΔhydH(${ci}) = ${ch}, ΔhydH(${ai}) = ${ah} kJ mol\\(^{-1}\\). Calculate ΔsolH(${S.f}), in kJ mol\\(^{-1}\\).`, { label: "ΔsolH / kJ mol\\(^{-1}\\):", answer: near(sol), errors: perr(sol, [[S.le + ch + S.n * ah, "Breaking the lattice is endothermic: use −L."], ...(S.n > 1 ? [[-S.le + ch + ah, `There are ${S.n} ${ai} ions.`] as [number, string]] : [])]) }, 1, [`B1 ${sgn(sol)}`], `ΔsolH = ${-S.le} + (${ch}) + ${S.n > 1 ? `${S.n} × ` : ""}(${ah}) = ${sgn(sol)} kJ mol⁻¹.`)
        ]
      };
    }
    const missingAnion = difficulty === "hard" || p.h % 2 === 0;
    const target = missingAnion ? ah : ch;
    const tIon = missingAnion ? ai : ci;
    const wrongNoMult = missingAnion ? (sol + S.le - ch) : sol + S.le - S.n * ah;
    const part = calc("a", "(a)", `For ${S.f}: lattice energy ${S.le}, ΔsolH ${sgn(sol)}, ${missingAnion ? `ΔhydH(${ci}) ${ch}` : `ΔhydH(${ai}) ${ah}`} kJ mol\\(^{-1}\\). Calculate ΔhydH(${tIon}), in kJ mol\\(^{-1}\\).`, { label: `ΔhydH(${tIon}) / kJ mol\\(^{-1}\\):`, answer: near(target), errors: perr(target, [...(missingAnion && S.n > 1 ? [[wrongNoMult, `There are ${S.n} ${ai} ions: divide by ${S.n}.`] as [number, string]] : []), [sol - S.le - (missingAnion ? ch : S.n * ah), "Breaking the lattice is −L (endothermic)."]]) }, 2, ["M1 ΔsolH = −L + ΣΔhydH, rearranged (with multiples)", `A1 ${target}`], `${missingAnion && S.n > 1 ? `${S.n} × ` : ""}ΔhydH(${tIon}) = ΔsolH + L − ΔhydH(other ion${S.n > 1 && !missingAnion ? "s" : ""}) = ${sol} + (${S.le}) − (${missingAnion ? ch : `${S.n > 1 ? `${S.n} × ` : ""}${ah}`}) = ${missingAnion ? S.n * ah : ch}${missingAnion && S.n > 1 ? `, so ${ah}` : ""} kJ mol⁻¹.`);
    if (difficulty === "medium") {
      const [big, small] = HYD_PAIRS[p.h];
      const flip = p.s % 2 === 0;
      return { stem: "Enthalpy changes of solution link lattice energies and hydration enthalpies.", parts: [part, pickOne("b", "(b)", `Which ion has the more exothermic enthalpy change of hydration, ${flip ? small : big} or ${flip ? big : small}?`, big, [[small, `${big} has the higher charge density, so it attracts water molecules more strongly.`]], `${big} has the higher charge density (${big.includes("³") || big.includes("²") ? "higher charge" : "smaller radius"}), so it attracts the water dipoles more strongly.`)] };
    }
    const [big, small] = HYD_PAIRS[p.h];
    return {
      stem: "Enthalpy changes of solution link lattice energies and hydration enthalpies.",
      parts: [part, explain("b", "(b)", `Explain why the enthalpy change of hydration of ${big} is more exothermic than that of ${small}.`, HYD_WHY.map((pt) => (pt.id === "density" ? { ...pt, text: densityText(big, small), reject: [weakerIon(small), [SIZE_WRONG]] } : { ...pt, reject: [...(pt.reject ?? []), weakerAttracts(small), [SIZE_WRONG]] })), 2, `${densityText(big, small)}, so it attracts the water molecules' dipoles more strongly.`)]
    };
  }
};

function withTidy<P>(pat: Pattern<P>): Pattern<P> {
  return { ...pat, build: (p, d) => tidy(pat.build(p, d)) };
}
export const le1 = withTidy(le1Raw);
export const le2 = withTidy(le2Raw);
export const le3 = withTidy(le3Raw);
