// Electronic structure and the Periodic Table (pattern catalogue:
// content/ial-chemistry/analysis/patterns/electronic-structure.md). Spec 1E, Unit 1.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ElectronConfigSpec, OrderSpec } from "@/features/marking/types";
import { pickEquation } from "./equations";
import { ELEMENT_NAME, explain, f, pickOne, plain, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// Configurations (to Kr; Cr and Cu exceptions; ions lose 4p, then 4s, then 3d)
// ---------------------------------------------------------------------------

const FILL: Array<[string, number]> = [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2], ["3d", 10], ["4p", 6]];
const SHOW = ["1s", "2s", "2p", "3s", "3p", "3d", "4s", "4p"];
const SYMBOLS = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr".split(" ");

export function subshells(symbol: string, charge = 0): Map<string, number> {
  const z = SYMBOLS.indexOf(symbol) + 1;
  const m = new Map<string, number>();
  let left = z;
  for (const [s, cap] of FILL) {
    if (left <= 0) break;
    m.set(s, Math.min(cap, left));
    left -= cap;
  }
  if (symbol === "Cr") { m.set("3d", 5); m.set("4s", 1); }
  if (symbol === "Cu") { m.set("3d", 10); m.set("4s", 1); }
  let out = charge;
  for (const s of ["4p", "4s", "3d", "3p", "3s"]) {
    while (out > 0 && (m.get(s) ?? 0) > 0) { m.set(s, (m.get(s) ?? 0) - 1); out--; }
    if (m.get(s) === 0) m.delete(s);
  }
  return m;
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((d) => SUP[Number(d)]).join("");
/** Plain ("1s2 2s2 2p6") for specs, or with superscripts for display. */
export function config(symbol: string, charge = 0, pretty = false, core = false): string {
  const m = subshells(symbol, charge);
  const parts = SHOW.filter((s) => m.has(s)).map((s) => `${s}${pretty ? sup(m.get(s)!) : m.get(s)}`);
  if (core) {
    const rest = parts.slice(5);
    return `[Ar]${rest.length ? " " + rest.join(" ") : ""}`;
  }
  return parts.join(" ");
}
export function unpaired(symbol: string, charge = 0): number {
  let n = 0;
  for (const [s, e] of subshells(symbol, charge)) {
    const cap = { s: 2, p: 6, d: 10 }[s[1] as "s" | "p" | "d"];
    n += e <= cap / 2 ? e : cap - e;
  }
  return n;
}
const ion = (s: string, q: number) => (q ? (q > 1 ? `${s} ${q}+` : `${s}+`) : s);
const ionText = (s: string, q: number) => (q ? `${s}${q > 1 ? sup(q) : ""}⁺` : s);
const cfgSpec = (value: string): ElectronConfigSpec => ({ type: "electron-config", value, notation: "orbitals" });
const CFG_LABEL = "Configuration (e.g. 1s2 2s2 2p6, or [Ar] 3d1 4s2):";

// ---------------------------------------------------------------------------
// IE1 · Ionisation energy equations
// ---------------------------------------------------------------------------

const METAL_IE1 = ["Na", "Mg", "Al", "K", "Ca", "Li", "Be"];
const DIATOMIC = ["Cl", "O", "N", "F", "Br", "H"];
const MEDIUM_IE1 = [...DIATOMIC, "S", "P", "Si", "C", "Ar", "Ne"];
const ORD = ["", "first", "second", "third", "fourth"];
const SECONDS: Array<[string, number]> = [["Mg", 2], ["Ca", 2], ["Al", 2], ["Al", 3], ["Na", 2], ["Fe", 3], ["Li", 2], ["B", 3], ["Si", 4]];

function iePart(id: string, label: string, s: string, n: number): QuestionPart {
  // The engine needs a state on every species to mark state symbols, and Pearson ignores the
  // electron's, so (g) is not marked here (backlog: electrons exempt from state marking).
  const spec: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: ion(s, n - 1) }], products: [{ formula: ion(s, n) }, { formula: "e-" }], items: ["equation"] };
  const text = `${ionText(s, n - 1)}(g) → ${ionText(s, n)}(g) + e⁻`;
  return {
    id,
    label,
    stem: `Give an equation showing the change that happens in the ${ORD[n]} ionisation of ${ELEMENT_NAME[s]}. State symbols are not required.`,
    boxes: [{ id: "eq", label: "Equation:", answer: spec }],
    rule: { kind: "all", marks: 1 },
    markScheme: [`B1 ${text} (species and charges; state symbols not required)`],
    explanation: `${text}. One electron is removed from each gaseous ${n === 1 ? "atom" : "ion"}; ${n === 1 && DIATOMIC.includes(s) ? `use single atoms, ${f(s)}, not ${f(`${s}2`)} molecules` : "both species are gaseous"}.`
  };
}
const DEFINE: Point[] = [
  { id: "mole", text: "It is the energy per mole for removing the outermost electron from each atom", accept: [["energy|enthalpy", "remov*|lose|loss|take away|taken", "electron*"], ["energy|enthalpy", "mole|mol"]], reject: [["gain*|gained|accept*|add* an electron|add* one electron|added|electron affinity"]] },
  { id: "gas", text: "It starts from gaseous atoms, giving gaseous 1+ ions", accept: [["gas*|(g)"]], reject: [["gain*|gained|accept*|add* an electron|add* one electron|added|electron affinity"]] }
];

type IE1 = { m: number; d: number; s: number; v: number };

export const ie1: Pattern<IE1> = {
  pick(rng) {
    return { m: rng.int(0, METAL_IE1.length - 1), d: rng.int(0, MEDIUM_IE1.length - 1), s: rng.int(0, SECONDS.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const s = METAL_IE1[p.m];
      const second = pickEquation("b", "(b)", "Which equation represents the first electron affinity of chlorine, not an ionisation energy?", "Cl(g) + e⁻ → Cl⁻(g)", [["Cl(g) → Cl⁺(g) + e⁻", "That is the first ionisation energy: an electron is removed."], ["Cl₂(g) → 2Cl(g)", "That is breaking the Cl–Cl bond (twice the atomisation energy)."], ["Cl⁻(g) → Cl(g) + e⁻", "That is the reverse of electron affinity."]], "Electron affinity adds an electron to a gaseous atom; ionisation energy removes one.");
      return { stem: "This question is about ionisation energies.", parts: [iePart("a", "(a)", s, 1), second] };
    }
    if (difficulty === "medium") {
      const s = MEDIUM_IE1[p.d];
      const [s2, n2] = SECONDS[p.s];
      return { stem: "This question is about ionisation energies.", parts: [explain("a", "(a)", "Define the term first ionisation energy.", DEFINE, 2, "First ionisation energy: for one mole of gaseous atoms, the energy taken to remove the outermost electron from each, giving one mole of gaseous 1+ ions."), iePart("b", "(b)", s, 1), iePart("c", "(c)", s2, n2)] };
    }
    const [s, n] = SECONDS[p.s];
    const why = pickOne("b", "(b)", `Why is the ${ORD[n]} ionisation energy of ${ELEMENT_NAME[s]} larger than its ${ORD[n - 1]}?`, "the electron is removed from a more positive ion, so it is held more strongly", [["the electron is removed from a shell further from the nucleus", "Each later electron comes from the same or a closer shell, never a further one."], ["there are more protons in the nucleus", "The number of protons doesn't change when an atom is ionised."], ["the electrons are paired", "Pairing isn't the reason all successive energies rise."]], "After each electron is removed the ion is more positive and smaller, with the same number of protons attracting fewer electrons, so more energy is needed.");
    return { stem: "This question is about successive ionisation energies.", parts: [iePart("a", "(a)", s, n), why] };
  }
};

// ---------------------------------------------------------------------------
// IE2 · Ionisation energy trends
// ---------------------------------------------------------------------------

const SUCCESSIVE: Record<string, { group: number; ie: number[] }> = {
  Na: { group: 1, ie: [496, 4562, 6910, 9543, 13354, 16613, 20117, 25496] },
  Mg: { group: 2, ie: [738, 1451, 7733, 10543, 13630, 18020, 21711, 25661] },
  Al: { group: 3, ie: [578, 1817, 2745, 11577, 14842, 18379, 23326, 27465] },
  Si: { group: 4, ie: [787, 1577, 3232, 4356, 16091, 19805, 23780, 29287] },
  P: { group: 5, ie: [1012, 1907, 2914, 4964, 6274, 21267, 25431, 29872] },
  S: { group: 6, ie: [1000, 2252, 3357, 4556, 7004, 8496, 27107, 31719] },
  Cl: { group: 7, ie: [1251, 2298, 3822, 5159, 6542, 9362, 11018, 33604] }
};
export const ACROSS: Point[] = [
  { id: "charge", text: "The nuclear charge increases (more protons)", accept: [["nuclear charge increas*|nuclear charge is increas*|charge increas*|increas* nuclear charge|increase in nuclear charge|greater nuclear charge|higher nuclear charge|larger nuclear charge|bigger nuclear charge|more nuclear charge|nuclear charge is greater|nuclear charge is higher|nuclear charge is larger|more protons|extra proton*|another proton|one more proton|proton number increas*|number of protons increas*|more positive nucleus|nucleus is more positive|more charge in the nucleus|charge on the nucleus increas*|atomic number increas*"]], reject: [["nuclear charge decreas*|fewer protons|less protons|nuclear charge is lower|nuclear charge is smaller|lower nuclear charge|smaller nuclear charge|less nuclear charge"]] },
  { id: "shield", text: "The shielding is similar because the electrons are in the same shell", accept: [["shield*|screen*|shell|energy level", "same|similar"]] },
  { id: "pull", text: "So the outer electron is closer and attracted more strongly", accept: [["attract*|pull*|held|hold", "strong*|more|greater|closer"], ["radius|atom*", "smaller|decreas*"]] }
];
const DOWN: Point[] = [
  { id: "shells", text: "The outer electron is in a shell further from the nucleus (larger atom)", accept: [["shell*|energy level*|radius|atom*|electron*", "further|farther|larger|bigger|more shells|extra shell|distance"]] },
  { id: "shield", text: "There is more shielding by inner electrons", accept: [["more shield*|more screen*|greater shield*|greater screen*|increased shield*|increase* in shield*|extra shield*|additional shield*|shield* increase*|shield* is greater|shield* is more|more inner electron*|more inner shell*|more electron shield*|more electrons shield*|more repulsion from inner|shielded more|more shielded|better shielded|more full shells|more filled shells|more complete shells"]] },
  { id: "pull", text: "So the attraction to the nucleus is weaker, despite the extra protons", accept: [["attract*|pull*|held|hold", "weak*|less|lower|smaller"]] }
];
const ANOMALY: Array<{ hi: string; lo: string; kind: "p" | "pair"; shell: number }> = [
  { hi: "Mg", lo: "Al", kind: "p", shell: 3 }, { hi: "Be", lo: "B", kind: "p", shell: 2 },
  { hi: "P", lo: "S", kind: "pair", shell: 3 }, { hi: "N", lo: "O", kind: "pair", shell: 2 }
];
export const pPoints = (n: number): Point[] => [
  { id: "sub", text: `The outer electron removed is in a ${n}p sub-shell (orbital), not ${n}s`, accept: [[`${n}p|p sub-shell|p subshell|p sub shell|p orbital|p-orbital|p-subshell|p-sub-shell|p electron|p-electron`]], reject: [[`from the ${n}s|from a ${n}s|from ${n}s|in the ${n}s|in a ${n}s|${n}s is higher|${n}p is lower|${n}p sub-shell is lower|${n}p subshell is lower|${n}p orbital is lower|lower in energy than ${n}s`]] },
  { id: "energy", text: `The ${n}p electron is higher in energy (further from the nucleus and shielded by the ${n}s electrons)`, accept: [["higher energy|higher in energy|further from|farther from|more shield*|greater shield*|extra shield*|shielded by|screened by|shielding from the|shielding by the|partly shielded|partially shielded|partly screened"]] },
  { id: "easier", text: "So less energy is needed to remove it", accept: [["less energy|lower energy|easier|more easily|less ionisation energy|lower ionisation energy"]] }
];
/** The Group 15 element before the pairing drop (N before O, P before S): it has no paired p electron. */
const G5: Record<number, string> = { 2: "nitrogen", 3: "phosphorus" };
export const pairPoints = (n: number): Point[] => [
  { id: "pair", text: `The electron removed is one of a pair in the same ${n}p orbital`, accept: [["pair*|paired|two electrons|spin pair*", "orbital|same|sub-shell|subshell|box"]], reject: [[`${G5[n]} has a pair|${G5[n]} has paired|${G5[n]} has two electrons in|${G5[n]} has a spin pair|${G5[n]} has an electron pair|${G5[n]} has a paired|${G5[n]} electron* * paired|${G5[n]} electron* are paired|${G5[n]} electron is paired|in ${G5[n]} two electrons|in ${G5[n]} the electrons are paired|in ${G5[n]} the electron is paired`]] },
  { id: "repel", text: "The paired electrons repel each other", accept: [["repel*|repulsion"]], reject: [[`${G5[n]} has a pair|${G5[n]} has paired|${G5[n]} has two electrons in|${G5[n]} has a spin pair|${G5[n]} has an electron pair|${G5[n]} has a paired|${G5[n]} electron* are paired|${G5[n]} electron is paired|in ${G5[n]} two electrons|in ${G5[n]} the electrons are paired`]] },
  { id: "easier", text: "So less energy is needed to remove it", accept: [["less energy|lower energy|easier|more easily|less ionisation energy|lower ionisation energy"]], reject: [[`${G5[n]} has a pair|${G5[n]} has paired|${G5[n]} has two electrons in|${G5[n]} has a spin pair|${G5[n]} has an electron pair|${G5[n]} has a paired|${G5[n]} electron* are paired|${G5[n]} electron is paired|in ${G5[n]} two electrons|in ${G5[n]} the electrons are paired`]] }
];

// First ionisation energies / kJ mol⁻¹ (H to Ca).
const FIRST_IE: Record<string, number> = { H: 1312, He: 2372, Li: 520, Be: 900, B: 801, C: 1086, N: 1402, O: 1314, F: 1681, Ne: 2081, Na: 496, Mg: 738, Al: 578, Si: 787, P: 1012, S: 1000, Cl: 1251, Ar: 1521, K: 419, Ca: 590 };
const SETS = [["Li", "Be", "B", "C", "N", "O", "F", "Ne"], ["Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"]];
function highestPart(id: string, label: string, set: string[], high: boolean): QuestionPart {
  const sorted = [...set].sort((a, b) => FIRST_IE[a] - FIRST_IE[b]);
  const right = high ? sorted[sorted.length - 1] : sorted[0];
  return pickOne(id, label, `Which of these elements has the ${high ? "highest" : "lowest"} first ionisation energy?`, ELEMENT_NAME[right], set.filter((x) => x !== right).map((x) => [ELEMENT_NAME[x], `${ELEMENT_NAME[x]}: ${FIRST_IE[x]} kJ mol⁻¹; ${ELEMENT_NAME[right]}: ${FIRST_IE[right]} kJ mol⁻¹.`] as [string, string]), `First ionisation energies (kJ mol⁻¹): ${sorted.map((x) => `${ELEMENT_NAME[x]} ${FIRST_IE[x]}`).join(", ")}. Look for the period trend (up across, with dips at groups 3 and 6) and the group trend (down a group, lower).`);
}

type IE2 = { e: string; a: number; v: number; set: number; picks: number[]; high: number };

export const ie2: Pattern<IE2> = {
  pick(rng) {
    const set = rng.int(0, 1);
    return { e: rng.pick(Object.keys(SUCCESSIVE)), a: rng.int(0, ANOMALY.length - 1), v: rng.int(0, 1), set, picks: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), high: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const D = SUCCESSIVE[p.e];
      const jumpAt = D.group;
      return {
        stem: `The first eight successive ionisation energies of element X, in kJ mol\\(^{-1}\\), are ${D.ie.join(", ")}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Deduce the group of the Periodic Table that X is in.", boxes: [{ id: "v", label: "Group:", answer: plain(D.group), commonErrors: [{ match: plain(D.group + 1), feedback: `Count the electrons removed before the big jump: there are ${D.group}, so X has ${D.group} outer electrons.` }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 group ${D.group} (big jump between the ${ORD[jumpAt] || `${jumpAt}th`} and the next)`], explanation: `The big jump comes after the ${D.group === 1 ? "first" : `${D.group}th`.replace("2th", "second").replace("3th", "third")} electron (${D.ie[jumpAt - 1]} to ${D.ie[jumpAt]}): the next electron comes from an inner shell. So X has ${D.group} outer electron${D.group > 1 ? "s" : ""}: group ${D.group}.` },
          pickOne("b", "(b)", "Why is there a large increase at that point?", "the next electron is removed from a shell closer to the nucleus with less shielding", [["the next electron is removed from a shell further from the nucleus", "The inner shell is closer to the nucleus, not further."], ["the next electron is paired", "Pairing gives only a small change, not a large jump."], ["the nucleus gains a proton", "Ionisation never changes the number of protons."]], "Once the outer shell is empty, the next electron comes from a full inner shell: closer to the nucleus and less shielded, so far more energy is needed.")
        ]
      };
    }
    if (difficulty === "medium") {
      const pick = highestPart("b", "(b)", p.picks.map((k) => SETS[p.set][k]), p.high === 1);
      return p.v === 0
        ? { stem: "First ionisation energies generally increase across Period 3, from sodium to argon.", parts: [explain("a", "(a)", "Explain this general increase.", ACROSS, 3, "Across the period the nuclear charge increases (more protons). The electrons are added to the same shell, so the shielding is similar. So the outer electron is closer to the nucleus and attracted more strongly, and more energy is needed to remove it."), pick] }
        : { stem: "First ionisation energies decrease down Group 2, from beryllium to barium.", parts: [explain("a", "(a)", "Explain this decrease.", DOWN, 3, "Down the group the outer electron is in a shell further from the nucleus. There is more shielding by the inner electrons. So the attraction to the nucleus is weaker, even though there are more protons, and less energy is needed to remove it."), pick] };
    }
    const A = ANOMALY[p.a];
    const pts = A.kind === "p" ? pPoints(A.shell) : pairPoints(A.shell);
    const model = A.kind === "p"
      ? `${ELEMENT_NAME[A.lo]}'s outer electron is in the ${A.shell}p sub-shell, while ${ELEMENT_NAME[A.hi]}'s is in ${A.shell}s. The ${A.shell}p electron is higher in energy, further from the nucleus and shielded by the ${A.shell}s electrons, so less energy is needed to remove it.`
      : `In ${ELEMENT_NAME[A.lo]} the electron removed is one of a pair in the same ${A.shell}p orbital. The paired electrons repel each other, so less energy is needed to remove it than from ${ELEMENT_NAME[A.hi]}, whose ${A.shell}p electrons are all unpaired.`;
    return {
      stem: `The first ionisation energy of ${ELEMENT_NAME[A.lo]} is lower than that of ${ELEMENT_NAME[A.hi]}, although ${ELEMENT_NAME[A.lo]} has one more proton.`,
      parts: [
        { id: "a", label: "(a)", stem: `Give the electronic configuration of ${ELEMENT_NAME[A.lo]}.`, boxes: [{ id: "v", label: CFG_LABEL, answer: cfgSpec(config(A.lo)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${config(A.lo, 0, true)}`], explanation: `${f(A.lo)} has ${SYMBOLS.indexOf(A.lo) + 1} electrons: ${config(A.lo, 0, true)}.` },
        explain("b", "(b)", `Explain why the first ionisation energy of ${ELEMENT_NAME[A.lo]} is lower than that of ${ELEMENT_NAME[A.hi]}.`, pts, 3, model),
        highestPart("c", "(c)", p.picks.map((k) => SETS[p.set][k]), p.high === 1)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IE3 · Electronic configurations and orbitals
// ---------------------------------------------------------------------------

const LIGHT = SYMBOLS.slice(2, 18);
const TM_IONS: Array<[string, number]> = [["Fe", 2], ["Fe", 3], ["Cu", 2], ["Mn", 2], ["Co", 2], ["Ni", 2], ["Cr", 3], ["Ti", 3], ["V", 3], ["Zn", 2], ["Sc", 3], ["Co", 3], ["Mn", 3], ["Ti", 2]];
const TM_ATOMS = ["Sc", "Ti", "V", "Mn", "Fe", "Co", "Ni", "Zn", "Ga", "Ge", "As", "Se", "Br"];
const HARD_SPECIES: Array<[string, number]> = [["Cr", 0], ["Cu", 0], ["Cu", 1], ["Cr", 2], ["Cr", 3], ["Cu", 2], ["Fe", 3], ["Mn", 2], ["Fe", 2], ["N", 0], ["O", 0], ["P", 0], ["S", 0], ["V", 0], ["Co", 2], ["Ni", 2]];
const pCount = (s: string) => [...subshells(s)].filter(([k]) => k[1] === "p").reduce((a, [, e]) => a + e, 0);
const sCount = (s: string) => [...subshells(s)].filter(([k]) => k[1] === "s").reduce((a, [, e]) => a + e, 0);
const name = (s: string, q: number) => (q ? `the ${f(ion(s, q))} ion` : `${ELEMENT_NAME[s]}, ${f(s)}`);

type IE3 = { l: number; t: number; ta: number; h: number; v: number; ps: number };

export const ie3: Pattern<IE3> = {
  pick(rng) {
    return { l: rng.int(0, LIGHT.length - 1), t: rng.int(0, TM_IONS.length - 1), ta: rng.int(0, TM_ATOMS.length - 1), h: rng.int(0, HARD_SPECIES.length - 1), v: rng.int(0, 1), ps: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    if (difficulty !== "easy") return true;
    const s = LIGHT[p.l];
    return p.ps === 0 ? pCount(s) > 0 : true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const s = LIGHT[p.l];
      const n = p.ps === 0 ? pCount(s) : sCount(s);
      const kind = p.ps === 0 ? "p" : "s";
      return {
        stem: "This question is about electronic configurations.",
        parts: [
          { id: "a", label: "(a)", stem: `Give the full electronic configuration of ${name(s, 0)}.`, boxes: [{ id: "v", label: CFG_LABEL, answer: cfgSpec(config(s)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${config(s, 0, true)}`], explanation: `${f(s)} has ${SYMBOLS.indexOf(s) + 1} electrons, filling 1s, 2s, 2p, 3s, 3p in order: ${config(s, 0, true)}.` },
          { id: "b", label: "(b)", stem: `How many electrons does one atom of ${ELEMENT_NAME[s]} have in ${kind} orbitals?`, boxes: [{ id: "v", label: "Number:", answer: plain(n) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${n}`], explanation: `Add the ${kind} sub-shells in ${config(s, 0, true)}: ${n}.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const [s, q] = p.v === 0 ? TM_IONS[p.t] : [TM_ATOMS[p.ta], 0];
      const whichFirst = pickOne("b", "(b)", "When a transition metal atom forms a positive ion, which electrons are removed first?", "4s", [["3d", "The 4s electrons are lost first, although 4s fills before 3d."], ["3p", "3p is an inner sub-shell."], ["4p", "These atoms have no 4p electrons."]], "The 4s electrons are removed first: once 3d is occupied, 4s is the outer, higher-energy sub-shell.");
      return {
        stem: "This question is about electronic configurations.",
        parts: [
          { id: "a", label: "(a)", stem: `Give the electronic configuration of ${name(s, q)}, using [Ar] for the inner electrons.`, boxes: [{ id: "v", label: CFG_LABEL, answer: cfgSpec(config(s, q)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${config(s, q, true, true)} (or written in full)`], explanation: q ? `${f(s)} is ${config(s, 0, true, true)}. The ion loses the 4s electrons first, then 3d: ${config(s, q, true, true)}.` : `${f(s)} has ${SYMBOLS.indexOf(s) + 1} electrons: ${config(s, 0, true, true)}.` },
          whichFirst
        ]
      };
    }
    const [s, q] = HARD_SPECIES[p.h];
    const exc = (s === "Cr" || s === "Cu") ? ` ${f(s)} is an exception: a half-full or full 3d sub-shell is more stable, so ${s === "Cr" ? "3d⁵ 4s¹" : "3d¹⁰ 4s¹"} rather than ${s === "Cr" ? "3d⁴ 4s²" : "3d⁹ 4s²"}.` : "";
    const u = unpaired(s, q);
    return {
      stem: "This question is about electronic configurations and orbitals.",
      parts: [
        { id: "a", label: "(a)", stem: `Give the full electronic configuration of ${name(s, q)}.`, boxes: [{ id: "v", label: CFG_LABEL, answer: cfgSpec(config(s, q)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${config(s, q, true)}`], explanation: `${config(s, q, true)}.${exc}${q ? " A positive ion loses its 4s electrons before 3d." : ""}` },
        { id: "b", label: "(b)", stem: `How many unpaired electrons does ${q ? `the ${f(ion(s, q))} ion` : `an atom of ${ELEMENT_NAME[s]}`} have?`, boxes: [{ id: "v", label: "Number:", answer: plain(u) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${u}`], explanation: `Electrons fill the orbitals of a sub-shell singly first, with parallel spins, before pairing up. In ${config(s, q, true)} that leaves ${u} unpaired.` },
        pickOne("c", "(c)", "What is an atomic orbital?", "a region around the nucleus that can hold up to two electrons of opposite spin", [["a circular path an electron follows round the nucleus", "Orbitals are regions of space where an electron is likely to be found, not paths."], ["a shell that can hold up to eight electrons", "A shell contains several orbitals; each orbital holds at most two electrons."], ["a region that holds any number of electrons with the same spin", "An orbital holds at most two electrons, with opposite spins."]], "An orbital is a region of space around the nucleus where there is a high probability of finding an electron; it holds at most two, with opposite spins.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IE4 · Periodicity
// ---------------------------------------------------------------------------

const BLOCKS: Array<[string, string]> = [["Na", "s"], ["Ca", "s"], ["K", "s"], ["Al", "p"], ["Br", "p"], ["Si", "p"], ["Fe", "d"], ["Cu", "d"], ["Zn", "d"], ["Ti", "d"], ["Ge", "p"], ["Se", "p"], ["Mg", "s"], ["Ni", "d"], ["Li", "s"]];
const MELT: Array<[string, number]> = [["Na", 98], ["Mg", 650], ["Al", 660], ["Si", 1410], ["P", 44], ["S", 115], ["Cl", -101], ["Ar", -189]];
export const SIP: Point[] = [
  { id: "giant", text: "Silicon has a giant covalent lattice", accept: [["giant|3d|three-dimensional|three dimensional|network|lattice|macromolecul*", "covalent|bond*"]], reject: [["silicon has london|silicon has weak|silicon is simple|simple molecular silicon|phosphorus has a giant|phosphorus is giant|phosphorus is a giant|phosphorus has a network|phosphorus forms a giant|phosphorus has a lattice|phosphorus is macromolecular"]] },
  { id: "bonds", text: "Melting silicon breaks many strong covalent bonds, which needs a lot of energy", accept: [["silicon|si", "strong|many|lots", "covalent", "bond*"]], reject: [["phosphorus has strong|phosphorus has many|phosphorus has covalent|phosphorus has a giant|phosphorus is giant|phosphorus is a giant|phosphorus has a network|break the covalent bonds in phosphorus|silicon has weak|silicon has london|silicon has intermolecular|silicon is simple|silicon is molecular|silicon has van der waals"]] },
  { id: "weak", text: "Phosphorus is simple molecular (P4), with weak London forces between molecules", accept: [["phosphorus|p4|p 4|p₄", "london|van der waals|intermolecular|dispersion|between molecules|between the molecules", "weak*|easily|little energy|less energy"]], reject: [["silicon has weak|silicon has london|silicon has intermolecular|silicon is simple|silicon is molecular|silicon has van der waals|phosphorus has strong|phosphorus has a giant|phosphorus is giant|phosphorus is a giant|phosphorus has a network"]] }
];

type IE4 = { b: number; ms: number[]; v: number };

export const ie4: Pattern<IE4> = {
  pick(rng) {
    return { b: rng.int(0, BLOCKS.length - 1), ms: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "medium" || !(p.ms.includes(1) && p.ms.includes(2));
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [s, b] = BLOCKS[p.b];
      return {
        stem: "This question is about the Periodic Table.",
        parts: [
          pickOne("a", "(a)", `In which block of the Periodic Table is ${ELEMENT_NAME[s]}, ${f(s)}?`, `${b}-block`, ["s", "p", "d", "f"].filter((x) => x !== b).map((x) => [`${x}-block`, `The block is the sub-shell that the highest-energy electron goes into; for ${f(s)} that is ${b}.`] as [string, string]), `${f(s)}: ${config(s, 0, true, SYMBOLS.indexOf(s) >= 18)}. Its highest-energy electron is in a ${b} sub-shell, so it is in the ${b}-block.`),
          pickOne("b", "(b)", "The elements in the Periodic Table are arranged in order of", "atomic number", [["relative atomic mass", "Mendeleev used mass, but the modern table uses atomic (proton) number: Ar comes before K though it is heavier."], ["number of neutrons", "Isotopes of one element have different neutron numbers but the same place."], ["number of outer electrons", "That decides the group, not the order."]], "The modern Periodic Table is ordered by atomic number, the number of protons in the nucleus.")
        ]
      };
    }
    if (difficulty === "medium") {
      const picked = p.ms.map((k) => MELT[k]);
      const items = picked.map(([s]) => ({ id: s.toLowerCase(), text: ELEMENT_NAME[s] }));
      const answer = [...picked].sort((a, b) => a[1] - b[1]).map(([s]) => s.toLowerCase());
      return {
        stem: "Some elements of Period 3 are listed.",
        parts: [{
          id: "a",
          label: "(a)",
          stem: "Put them in order of increasing melting temperature (1 = lowest).",
          boxes: [{ id: "o", label: "Order:", answer: { type: "order", items, answer } as OrderSpec }],
          rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
          markScheme: ["2 marks for all four in order", "1 mark for two or three in the right place"],
          explanation: `${[...picked].sort((a, b) => a[1] - b[1]).map(([s, t]) => `${ELEMENT_NAME[s]} (${t} °C)`).join(" < ")}. Silicon (giant covalent) is highest; the metals rise from Na to Al as the metallic bonding gets stronger; the simple molecular elements (P₄, S₈, Cl₂) and argon are lowest.`
        }]
      };
    }
    return {
      stem: "Silicon melts at 1410 °C and phosphorus at 44 °C.",
      parts: [
        explain("a", "(a)", "Explain, in terms of structure and bonding, the difference in their melting temperatures.", SIP, 3, "Silicon has a giant covalent lattice. Melting it breaks many strong covalent bonds, which needs a lot of energy. Phosphorus is simple molecular (P₄): melting it only overcomes weak London forces between the molecules."),
        pickOne("b", "(b)", "Why does the melting temperature increase from sodium to aluminium?", "the metallic bonding gets stronger as there are more delocalised electrons and the ions have a larger charge", [["the London forces get stronger as the molecules get bigger", "Na, Mg and Al are metals: they have metallic bonding, not molecules."], ["more covalent bonds form between the atoms", "These elements are metals with metallic bonding."], ["the atoms get larger", "The atoms get smaller across the period."]], "From Na⁺ to Al³⁺ the ions are smaller and more charged and each gives more delocalised electrons, so the attraction between the ions and the electrons is stronger.")
      ]
    };
  }
};
