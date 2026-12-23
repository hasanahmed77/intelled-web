// Transition metals: configurations, complexes and colour (pattern catalogue: content/ial-chemistry/analysis/patterns/transition-metal-complexes.md).
// Spec 5C, Unit 5. 3D drawings of complexes wait for M-9: shapes and isomers are chosen.
import type { QuestionContent } from "@/features/content/template";
import type { ElectronConfigSpec } from "@/features/marking/types";
import { calc, explain, pickOne, plain, type Pattern, type Point } from "./common";

const CORE = "1s2 2s2 2p6 3s2 3p6";
const cfg = (d: number): ElectronConfigSpec => ({ type: "electron-config", value: d ? `${CORE} 3d${d}` : CORE, notation: "orbitals" });
const IONS: Array<[string, number]> = [["Fe²⁺", 6], ["Fe³⁺", 5], ["Cu²⁺", 9], ["Cr³⁺", 3], ["Mn²⁺", 5], ["Co²⁺", 7], ["Ni²⁺", 8], ["V³⁺", 2], ["Ti³⁺", 1], ["Cu⁺", 10], ["V²⁺", 3], ["Co³⁺", 6]];
const CPLX: Array<[string, number, number, number, string]> = [
  // complex, oxidation number, coordination number, d electrons, shape
  ["[Fe(H₂O)₆]³⁺", 3, 6, 5, "octahedral"], ["[CuCl₄]²⁻", 2, 4, 9, "tetrahedral"], ["[Co(NH₃)₆]³⁺", 3, 6, 6, "octahedral"], ["[Cr(OH)₆]³⁻", 3, 6, 3, "octahedral"],
  ["[Fe(CN)₆]⁴⁻", 2, 6, 6, "octahedral"], ["[Fe(CN)₆]³⁻", 3, 6, 5, "octahedral"], ["[Ni(H₂NCH₂CH₂NH₂)₃]²⁺", 2, 6, 8, "octahedral"], ["[Co(NH₃)₅Cl]²⁺", 3, 6, 6, "octahedral"],
  ["[Cr(H₂O)₄Cl₂]⁺", 3, 6, 3, "octahedral"], ["[Pt(NH₃)₂Cl₂]", 2, 4, 8, "square planar"], ["[Ag(NH₃)₂]⁺", 1, 2, 10, "linear"], ["[CoCl₄]²⁻", 2, 4, 7, "tetrahedral"],
  ["[Cu(NH₃)₄(H₂O)₂]²⁺", 2, 6, 9, "octahedral"], ["[Mn(H₂O)₆]²⁺", 2, 6, 5, "octahedral"]
];
const ANGLE: Record<string, number> = { octahedral: 90, tetrahedral: 109.5, "square planar": 90, linear: 180 };
const NOT_TM: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why is zinc not classed as a transition metal?", "its only ion, Zn²⁺, has a full 3d subshell (3d¹⁰)", [["it has no d electrons", "Zinc has ten 3d electrons."], ["it forms no ions", "It forms Zn²⁺."], ["its 4s subshell is empty", "The definition is about an incomplete d subshell in an ion."]], "A transition metal forms at least one stable ion with an incomplete d subshell; Zn²⁺ is 3d¹⁰."],
  ["Why is scandium not classed as a transition metal?", "its only ion, Sc³⁺, has no d electrons (3d⁰)", [["it has a full d subshell", "Sc³⁺ has an empty 3d subshell."], ["it isn't in the d block", "It is in the d block, but its ion has no d electrons."], ["it forms no coloured compounds because it is too reactive", "The reason is Sc³⁺ being 3d⁰."]], "Sc³⁺ is [Ar]: no incomplete d subshell."],
  ["Why can vanadium form stable ions in several oxidation states?", "the 4s and 3d electrons are close in energy, so successive ionisation energies rise gradually", [["vanadium has a full 3d subshell", "Vanadium is 3d³4s²."], ["vanadium ions are all colourless", "They are coloured; the reason is the similar energies of 4s and 3d."], ["vanadium has a very low first ionisation energy only", "Several electrons can be lost because the energies are similar."]], "4s and 3d are similar in energy, so losing 2, 3, 4 or 5 electrons has no large jump in ionisation energy."],
  ["Which electrons are removed first when a transition metal atom forms an ion?", "the 4s electrons", [["the 3d electrons", "4s is filled first but also emptied first."], ["the 3p electrons", "Inner electrons are removed last."], ["the 4s and 3d electrons alternately", "Both 4s electrons go before any 3d electron."]], "4s electrons are lost before 3d electrons."]
];

type TM1 = { i: number; c: number; q: number; r: number };

export const tm1: Pattern<TM1> = {
  pick(rng) {
    return { i: rng.int(0, IONS.length - 1), c: rng.int(0, CPLX.length - 1), q: rng.int(0, NOT_TM.length - 1), r: rng.int(0, NOT_TM.length - 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "hard" || p.q !== p.r;
  },
  build(p, difficulty): QuestionContent {
    const [ion, d] = IONS[p.i];
    const cfgPart = { id: "a", label: "(a)", stem: `Give the full electronic configuration of ${ion}.`, boxes: [{ id: "e", label: "Configuration:", answer: cfg(d) }], rule: { kind: "all" as const, marks: 1 }, markScheme: [`B1 ${CORE} 3d${d} (or [Ar] 3d${d})`], explanation: `The 4s electrons are lost first: ${ion} is [Ar] 3d${d}.` };
    if (difficulty === "easy") {
      const [q, right, wrong, why] = NOT_TM[3];
      return { stem: "Transition metals form ions by losing electrons.", parts: [cfgPart, pickOne("b", "(b)", q, right, wrong, why)] };
    }
    if (difficulty === "medium") {
      const [cx, on, , dd] = CPLX[p.c];
      return {
        stem: `Consider the complex ion ${cx}.`,
        parts: [
          calc("a", "(a)", "What is the oxidation number of the metal?", { label: "Oxidation number:", answer: plain(on), errors: [] }, 1, [`B1 +${on}`], `Overall charge minus the charges of the ligands (H₂O, NH₃ and en are neutral; Cl⁻, OH⁻ and CN⁻ are −1): +${on}.`),
          p.i % 2
            ? calc("b", "(b)", "What is the coordination number of the metal ion?", { label: "Coordination number:", answer: plain(CPLX[p.c][2]), errors: [] }, 1, [`B1 ${CPLX[p.c][2]}`], `Count the dative bonds to the metal: ${CPLX[p.c][2]}.`)
            : calc("b", "(b)", "How many electrons are in the outer d subshell of the metal ion?", { label: "d electrons:", answer: plain(dd), errors: [] }, 1, [`B1 ${dd}`], `Take the 4s (or 5s/6s) electrons first, then d electrons, to reach +${on}: d${dd}.`)
        ]
      };
    }
    const [q1, r1, w1, y1] = NOT_TM[p.q];
    const [q2, r2, w2, y2] = NOT_TM[p.r];
    return { stem: "This question is about the d-block elements.", parts: [pickOne("a", "(a)", q1, r1, w1, y1), pickOne("b", "(b)", q2, r2, w2, y2)] };
  }
};

// ---------------------------------------------------------------------------
// TM2 · Ligands, shapes, isomerism and stability
// ---------------------------------------------------------------------------

const SHAPES = ["octahedral", "tetrahedral", "square planar", "linear"];
const HARD_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["[Ni(H₂O)₆]²⁺ + 3H₂NCH₂CH₂NH₂ → [Ni(H₂NCH₂CH₂NH₂)₃]²⁺ + 6H₂O. Why is the product much more stable?", "4 particles become 7, so the entropy of the system increases (the chelate effect)", [["the Ni–N bonds are much stronger than Ni–O bonds", "The bond strengths are similar: ΔH is close to zero."], ["the product has a higher coordination number", "Both are six-coordinate."], ["ethane-1,2-diamine is a stronger acid than water", "The reason is the increase in entropy."]], "Replacing six monodentate ligands with three bidentate ones increases the number of particles, so ΔS is positive."],
  ["What type of isomerism does [Pt(NH₃)₂Cl₂] show?", "cis–trans (geometric) isomerism", [["optical isomerism", "A square planar complex has a plane of symmetry."], ["structural isomerism only", "The two forms have the same bonds, arranged differently in space."], ["no isomerism", "Cisplatin and transplatin are its two isomers."]], "In a square planar complex the two Cl⁻ can be next to each other (cis) or opposite (trans)."],
  ["What type of isomerism does [Ni(H₂NCH₂CH₂NH₂)₃]²⁺ show?", "optical isomerism", [["cis–trans isomerism", "With three identical bidentate ligands there is no cis/trans pair."], ["structural isomerism", "The isomers are mirror images."], ["no isomerism", "It is chiral: two non-superimposable mirror images."]], "Three bidentate ligands around an octahedron give two non-superimposable mirror images."],
  ["Why does cisplatin work as an anticancer drug?", "it binds to DNA (replacing Cl⁻ ligands with nitrogen atoms of guanine), stopping the cell dividing", [["it is a strong oxidising agent", "It works by ligand exchange with DNA."], ["it releases chlorine gas inside cells", "Cl⁻ ligands are replaced; no chlorine gas forms."], ["the trans isomer binds to DNA", "Only the cis isomer can bind DNA this way."]], "Cl⁻ ligands are replaced by N atoms on DNA bases, preventing replication."],
  ["What type of ligand is EDTA⁴⁻?", "hexadentate", [["monodentate", "It forms six dative bonds."], ["bidentate", "It forms six dative bonds."], ["tetradentate", "Four O⁻ and two N each donate a lone pair: six."]], "EDTA⁴⁻ donates six lone pairs (four O, two N)."]
];

type TM2 = { c: number; q: number };

export const tm2: Pattern<TM2> = {
  pick(rng) {
    return { c: rng.int(0, CPLX.length - 1), q: rng.int(0, HARD_Q.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [cx, , cn, , shape] = CPLX[p.c];
    if (difficulty === "easy") {
      return {
        stem: `Consider the complex ion ${cx}.`,
        parts: [
          calc("a", "(a)", "What is the coordination number of the metal?", { label: "Coordination number:", answer: plain(cn), errors: cx.includes("H₂NCH₂CH₂NH₂") ? [{ match: plain(3), feedback: "Each ethane-1,2-diamine forms two dative bonds." }] : [] }, 1, [`B1 ${cn}`], `The number of dative bonds to the metal: ${cn}.`),
          pickOne("b", "(b)", "What type of bond forms between a ligand and the metal ion?", "a dative covalent (coordinate) bond", [["an ionic bond", "The ligand donates a lone pair."], ["a hydrogen bond", "The ligand donates a lone pair to the metal."], ["a metallic bond", "The ligand donates a lone pair."]], "Each ligand donates a lone pair to the metal ion: a dative covalent bond.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `Consider the complex ion ${cx}.`,
        parts: [
          pickOne("a", "(a)", "What is its shape?", shape, SHAPES.filter((s) => s !== shape).map((s) => [s, `${cn}-coordinate ${cx.includes("Cl₄") ? "chloro complexes are tetrahedral (Cl⁻ is large)" : "complexes"}: ${shape}.`] as [string, string]), `${cn} ligands${cx.includes("Pt") ? " around Pt(II)" : ""}: ${shape}.`),
          calc("b", "(b)", "What is the bond angle between adjacent ligands, in degrees?", { label: "Angle / °:", answer: plain(ANGLE[shape]), errors: shape === "octahedral" ? [{ match: plain(109.5), feedback: "Octahedral complexes have 90° angles." }] : [] }, 1, [`B1 ${ANGLE[shape]}°`], `${shape[0].toUpperCase() + shape.slice(1)}: ${ANGLE[shape]}°.`)
        ]
      };
    }
    const [q, r, w, y] = HARD_Q[p.q];
    const [q2, r2, w2, y2] = HARD_Q[(p.q + 2) % HARD_Q.length];
    return { stem: "This question is about complex ions.", parts: [pickOne("a", "(a)", q, r, w, y), pickOne("b", "(b)", q2, r2, w2, y2)] };
  }
};

// ---------------------------------------------------------------------------
// TM3 · Colour
// ---------------------------------------------------------------------------

const COLOURLESS: Array<[string, string]> = [["Zn²⁺", "3d¹⁰"], ["Sc³⁺", "3d⁰"], ["Cu⁺", "3d¹⁰"], ["Ti⁴⁺", "3d⁰"]];
const COLOURED = ["Cu²⁺", "Fe³⁺", "V³⁺", "Cr³⁺", "Ni²⁺", "Co²⁺"];
const WHY: Point[] = [
  { id: "split", text: "The ligands split the d orbitals into two energy levels", accept: [["split*|different energ*|two energy levels|two levels|energy gap|separat*", "d orbital*|d-orbital*|d subshell|d sub-shell|orbitals"]] },
  { id: "absorb", text: "An electron absorbs visible light of a particular frequency and is promoted to the higher level", accept: [["absorb*", "light|frequenc*|wavelength*|energy|photon*|colour*"]], reject: [["emit*|emission|give* out light|release* light|fall* back"], ["colour we see is absorbed|colour that we see is absorbed|colour you see is absorbed|absorb* the colour we see|absorb* the colour that we see|absorb* the colour you see|absorb* the colour seen|colour seen is absorbed|absorb* the colour of the solution|absorb* the same colour|colour of the solution is absorbed|colour we see * absorbed|colour that is seen is absorbed|colour we see is the colour that is absorbed|colour we see is the colour absorbed|colour we see is the one absorbed|colour seen is the colour absorbed|colour seen is the colour that is absorbed|we see the colour that is absorbed|we see the colour absorbed|we see the absorbed colour|see the colour * absorbed|colour we see * * colour * * absorbed|colour we see * * colour * absorbed"]] },
  { id: "transmit", text: "The remaining frequencies are transmitted (or reflected), giving the complementary colour", accept: [["transmit*|reflect*|pass* through|remaining|rest of|complementary|not absorbed|that are left"]], reject: [["emit*|emission"]] }
];
const WHEEL: Array<[string, string]> = [["blue", "orange"], ["green", "red"], ["violet", "yellow"], ["orange", "blue"], ["red", "green"], ["yellow", "violet"]];

type TM3 = { z: number; c: number; w: number; v: number };

export const tm3: Pattern<TM3> = {
  pick(rng) {
    return { z: rng.int(0, COLOURLESS.length - 1), c: rng.int(0, COLOURED.length - 1), w: rng.int(0, WHEEL.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [ion, d] = COLOURLESS[p.z];
      return {
        stem: `Aqueous ${ion} ions are colourless, but aqueous ${COLOURED[p.c]} ions are coloured.`,
        parts: [
          pickOne("a", "(a)", `Why is ${ion}(aq) colourless?`, `it is ${d}, so no d–d electron transitions are possible`, [["it has no ligands", "It is surrounded by water ligands."], ["its d orbitals are not split", "The orbitals are split, but there are no electrons that can move between them."], ["it absorbs all visible light", "Then it would look black."]], `${ion} is ${d}: with ${d === "3d⁰" ? "no d electrons" : "a full d subshell"}, no electron can be promoted between d levels.`),
          pickOne("b", "(b)", `A solution appears ${WHEEL[p.w][0]}. Which colour of light does it mainly absorb?`, WHEEL[p.w][1], WHEEL.filter(([c]) => c !== WHEEL[p.w][1] && c !== WHEEL[p.w][0]).slice(0, 3).map(([c]) => [c, `The colour seen is complementary to the colour absorbed: ${WHEEL[p.w][0]} ↔ ${WHEEL[p.w][1]}.`] as [string, string]), `We see the complementary colour of the light absorbed: ${WHEEL[p.w][1]} absorbed, ${WHEEL[p.w][0]} seen.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const ion = COLOURED[p.c];
      const [seen, absorbed] = WHEEL[p.w];
      return {
        stem: `Aqueous solutions containing ${ion} ions are coloured.`,
        parts: [
          explain("a", "(a)", `Explain why aqueous ${ion} ions are coloured.`, WHY, 3, "The water ligands split the d orbitals into two energy levels. An electron absorbs visible light of a particular frequency and is promoted to the higher level. The remaining frequencies are transmitted, giving the complementary colour."),
          pickOne("b", "(b)", `Another complex absorbs mainly ${absorbed} light. What colour does its solution appear?`, seen, WHEEL.filter(([c]) => c !== seen && c !== absorbed).slice(0, 3).map(([c]) => [c, `The colour seen is complementary to the colour absorbed: ${absorbed} ↔ ${seen}.`] as [string, string]), `Absorbing ${absorbed} light leaves the complementary colour, ${seen}.`)
        ]
      };
    }
    const sets: Array<[string, string, string]> = [
      ["[Cu(H₂O)₆]²⁺ (pale blue), [Cu(NH₃)₄(H₂O)₂]²⁺ (deep blue)", "a different ligand", "the ligand"],
      ["[Co(H₂O)₆]²⁺ (pink), [CoCl₄]²⁻ (blue)", "a different ligand and coordination number", "the ligand and coordination number"],
      ["[Fe(H₂O)₆]²⁺ (pale green), [Fe(H₂O)₆]³⁺ (yellow-brown)", "a different oxidation state of the metal", "the oxidation state"]
    ];
    const [pair, cause, short] = sets[p.v];
    return {
      stem: `These complexes have different colours: ${pair}.`,
      parts: [
        pickOne("a", "(a)", "What causes the difference?", `${cause} changes the energy gap between the split d orbitals, so a different frequency of light is absorbed`, [["the metal is a different element", "It is the same metal."], ["the electrons emit different frequencies as they fall back", "Colour comes from light absorbed, not emitted."], ["the concentration of the solution is different", "Concentration changes the depth of colour, not the colour."]], `Changing ${short} changes ΔE, so the frequency absorbed (and colour seen) changes.`),
        pickOne("b", "(b)", "How is the energy gap ΔE related to the frequency f of light absorbed?", "ΔE = hf", [["ΔE = f/h", "ΔE = hf, with h the Planck constant."], ["ΔE = h/f", "ΔE is proportional to f."], ["ΔE = hλ", "ΔE = hf = hc/λ."]], "ΔE = hf: a larger gap absorbs a higher frequency.")
      ]
    };
  }
};
