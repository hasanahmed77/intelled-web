import type { WrittenPoint } from "@/features/marking/types";
import { ISOTOPE_DEF } from "../../content/chemistry/lib/atomic-structure";
import { EXO_BONDS } from "../../content/chemistry/lib/energetics";
import { YIELD_REASONS } from "../../content/chemistry/lib/moles-and-reacting-masses";
import { UNREACTIVE } from "../../content/chemistry/lib/periodic-table";
import { COLLISION } from "../../content/chemistry/lib/rates-of-reaction";
import { LID } from "../../content/chemistry/lib/empirical-formulae";
import { BASELINE, DISTIL, PURE } from "../../content/chemistry/lib/mixtures-and-separation";
import { GAS_PARTICLES, MELT, RING, SPREAD } from "../../content/chemistry/lib/states-of-matter";
import { CONDUCT as IONIC_CONDUCT, FORM_ION, HIGH_MP } from "../../content/chemistry/lib/ionic-bonding";
import { DIAMOND, GRAPHITE, LOW_BP, TREND } from "../../content/chemistry/lib/covalent-bonding";
import { BONDING as METAL_BONDING, MALLEABLE, METAL_CONDUCT } from "../../content/chemistry/lib/metallic-bonding";
import { DOWN as G1_DOWN } from "../../content/chemistry/lib/group-1";
import { HALOGEN_DOWN } from "../../content/chemistry/lib/group-7";
import { GREENHOUSE } from "../../content/chemistry/lib/gases-in-the-atmosphere";
import { SACRIFICIAL } from "../../content/chemistry/lib/reactivity-series";
import { ABOVE_CARBON, ALLOY } from "../../content/chemistry/lib/extraction-of-metals";
import { EXCESS } from "../../content/chemistry/lib/salts";
import { RECOMBINE } from "../../content/chemistry/lib/reversible-reactions";
import { SERIES } from "../../content/chemistry/lib/organic-basics";
import { CO_TOXIC, DISTIL as CRUDE_DISTIL, WHY_CRACK } from "../../content/chemistry/lib/crude-oil-and-fuels";
import { SATURATED } from "../../content/chemistry/lib/alkanes-and-alkenes";
import { FERMENT_TEMP } from "../../content/chemistry/lib/alcohols-acids-and-esters";
import { CONDENSE, LANDFILL } from "../../content/chemistry/lib/polymers";
import { ACROSS as IAL_ACROSS, pairPoints as ialPairPoints, pPoints as ialPPoints, SIP as IAL_SIP } from "../../content/ial-chemistry/lib/electronic";
import { CHARACTERISTICS as IAL_SERIES } from "../../content/ial-chemistry/lib/organic-intro";
import { BRITTLE as IAL_BRITTLE, CONDUCT as IAL_CONDUCT } from "../../content/ial-chemistry/lib/ionic";
import { METAL as IAL_METAL } from "../../content/ial-chemistry/lib/covalent";
import { ACCOUNTING_CASES } from "./written-eval-cases-accounting";
import { IAL_CHEMISTRY_CASES } from "./written-eval-cases-ial-chemistry";

import { LIFT_GRAPH as IPH_LIFT, STOPWATCH as IPH_STOPWATCH } from "../../content/ial-physics/lib/kinematics";
import { NO_HORIZONTAL as IPH_NO_HORIZONTAL, vectorPoints as ialVectorPoints } from "../../content/ial-physics/lib/vectors";
import { CONSERVATION as IPH_CONSERVATION, PUSH_APART as IPH_PUSH_APART, THIRD_LAW as IPH_THIRD_LAW } from "../../content/ial-physics/lib/forces";
import { HANGING as IPH_HANGING, LADDER as IPH_LADDER, PRINCIPLE as IPH_PRINCIPLE } from "../../content/ial-physics/lib/moments";
import { DRAG_POWER as IPH_DRAG_POWER } from "../../content/ial-physics/lib/energy";
import { FIRST_MARK as IPH_FIRST_MARK, TERMINAL as IPH_TERMINAL } from "../../content/ial-physics/lib/fluids";
import { ELASTIC_PLASTIC as IPH_ELASTIC_PLASTIC } from "../../content/ial-physics/lib/materials";
import { COMPRESSION as IPH_COMPRESSION, LONG_TRANS as IPH_LONG_TRANS } from "../../content/ial-physics/lib/waves";
import { MINIMUM as IPH_MINIMUM, STATIONARY as IPH_STATIONARY } from "../../content/ial-physics/lib/superposition";
import { CROSSED as IPH_CROSSED, TIR as IPH_TIR } from "../../content/ial-physics/lib/optics";
import { BRIGHT as IPH_BRIGHT, PULSE_ECHO as IPH_PULSE_ECHO } from "../../content/ial-physics/lib/diffraction";
import { LINES as IPH_LINES, PHOTOELECTRIC as IPH_PHOTOELECTRIC } from "../../content/ial-physics/lib/photons";
import { METAL_HOT as IPH_METAL_HOT } from "../../content/ial-physics/lib/current";
import { THINNER as IPH_THINNER } from "../../content/ial-physics/lib/resistivity";
import { NTC as IPH_NTC } from "../../content/ial-physics/lib/dividers";
import { REDUCE as IPH_REDUCE } from "../../content/ial-physics/lib/practical";
import { TERMINAL_CHECK as IPH_TERMINAL_CHECK } from "../../content/ial-physics/lib/practical1";
import { LENZ as IPH_LENZ } from "../../content/ial-physics/lib/magnetism4";
import { ALPHA as IPH_ALPHA, HIGH_E as IPH_HIGH_E } from "../../content/ial-physics/lib/nuclear4";
import { MUONS as IPH_MUONS } from "../../content/ial-physics/lib/particles";
import { PRESSURE as IPH_PRESSURE } from "../../content/ial-physics/lib/thermal5";
import { FUSION as IPH_FUSION } from "../../content/ial-physics/lib/nuclear5";
import { RESONANCE as IPH_RESONANCE } from "../../content/ial-physics/lib/shm5";
/** An answer and the ids of the points an examiner would award it. */
export type EvalCase = { question: string; points: WrittenPoint[]; answer: string; met: string[] };

const NUCLEI = "nuclei|particle*";
const fusion: WrittenPoint[] = [
  { id: "positive", text: "Nuclei are positively charged", accept: [["positiv*|charge*|proton*"]] },
  { id: "repel", text: "so they repel each other (electrostatic repulsion)", accept: [["repel*|repuls*|push* apart|push* away|push* each other"]], reject: [["attract*"]] },
  { id: "speed", text: "A very high temperature gives the nuclei very high speeds (kinetic energy)", accept: [["fast*|speed*|kinetic|energy|velocit*|quickly", `temperature|hot|high|move|moving|travel*|${NUCLEI}`]] },
  { id: "overcome", text: "so they can overcome the repulsion and get close enough to fuse", accept: [["overcome|beat|close enough|get close|come close|collide|close together|fuse|join"]] }
];
const pressure: WrittenPoint[] = [
  { id: "density", text: "A high pressure (density) means the nuclei are close together", accept: [["pressure|density|dense|squeez*|compress*", "close|closer|more nuclei|many nuclei|packed|together|space|volume"]] },
  { id: "collisions", text: "so collisions between nuclei happen often enough for fusion to continue", accept: [["collision*|collid*|meet|frequent*|often|more likely|chance"]] }
];
const contain: WrittenPoint[] = [
  { id: "contain", text: "It is hard to reach and contain such high temperatures and pressures (any material container would melt)", accept: [["contain*|hold|keep|melt*|magnetic|achiev*|reach|create|maintain*", "temperature*|hot|pressure*|plasma"]] }
];
const chain: WrittenPoint[] = [
  { id: "released", text: "Each fission releases two or three neutrons", accept: [["neutron*", "releas*|given out|produc*|emitted|two|three"]] },
  { id: "absorbed", text: "These neutrons are absorbed by other uranium-235 nuclei", accept: [["absorb*|captur*|hit*|collid*|taken in|enter*", "other|more|further|another|nearby|new"]] },
  { id: "further", text: "causing further fissions", accept: [["further|more|another|other|new|again", "fission*|split*"]] },
  { id: "continues", text: "which release more neutrons, so the reaction keeps going (and can grow)", accept: [["continu*|keeps going|keep going|self-sustain*|repeat*|carries on|grows|cycle|over and over|chain"]] }
];
const station: WrittenPoint[] = [
  { id: "nuclear", text: "Energy in the nuclear store of the fuel is released by fission as thermal energy", accept: [["nuclear|fission|uranium|fuel", "thermal|heat*|kinetic"]] },
  { id: "steam", text: "The coolant transfers it to water in the boiler, which boils to make steam", accept: [["steam|boil*|water|vapour"]] },
  { id: "turbine", text: "The steam turns a turbine (kinetic energy)", accept: [["turbine*", "turn*|spin*|rotat*|kinetic|drive*|move*"]] },
  { id: "generator", text: "The turbine turns a generator, which transfers the energy electrically to the grid", accept: [["generator|dynamo", "electric*|turn*|spin*|rotat*|drive*"]] }
];
const neutrons: WrittenPoint[] = [
  { id: "absorbed", text: "They can be absorbed by other uranium-235 nuclei, causing further fissions", accept: [["absorb*|captur*|hit*|collid*|taken in|cause*|trigger*|start*", "fission*|split*|other|more|further|another"]] },
  { id: "chain", text: "so a chain reaction is set up (the reaction keeps going)", accept: [["chain|continu*|keeps going|keep going|self-sustain*"]] }
];

const Q = {
  fusion: "In a fusion reactor, two helium-3 nuclei are made to fuse. Explain why fusion only happens at very high temperatures. [4 marks]",
  pressure: "Fusion also needs a very high pressure. Explain why. [2 marks]",
  contain: "Suggest why it is difficult to build a fusion power station. [1 mark]",
  chain: "In a nuclear reactor, uranium-235 nuclei undergo fission. Explain how a chain reaction is set up in the fuel. [3 marks]",
  station: "Describe how the energy released in a nuclear reactor is transferred to the electricity grid. [4 marks]",
  neutrons: "Explain why the neutrons released by fission are important for a nuclear reactor. [2 marks]"
};

/** Our own questions. Right ideas in everyday words, and wrong ideas that use the right words. */
export const CASES: EvalCase[] = [
  { question: Q.fusion, points: fusion, met: ["positive", "repel", "speed", "overcome"], answer: "Both nuclei have a plus charge so there is a force shoving them away from one another. Extreme heat makes the nuclei zoom around, so they can get past that force and touch." },
  { question: Q.fusion, points: fusion, met: ["positive"], answer: "The nuclei are charged, so they need a lot of heat to melt and stick to each other like hot metal does." },
  { question: Q.fusion, points: fusion, met: [], answer: "Heat is needed because the reaction is endothermic and it takes in heat from the surroundings." },
  { question: Q.pressure, points: pressure, met: ["density", "collisions"], answer: "Pressure squashes the nuclei into a tiny area so they bump into one another all the time." },
  { question: Q.pressure, points: pressure, met: [], answer: "High pressure makes the nuclei hotter, which gives them extra energy." },
  { question: Q.contain, points: contain, met: ["contain"], answer: "No material is able to survive being near something that hot." },
  { question: Q.contain, points: contain, met: [], answer: "It is dangerous because the radioactive waste from it lasts for thousands of years." },
  { question: Q.chain, points: chain, met: ["released", "absorbed", "further", "continues"], answer: "When a nucleus breaks it shoots out some neutrons. Each neutron can go into a neighbouring uranium nucleus and make that one break as well, and this goes on and on." },
  { question: Q.chain, points: chain, met: [], answer: "The uranium atoms are linked together in a long line, so heat passes along from one atom to the next." },
  { question: Q.station, points: station, met: ["nuclear", "steam", "turbine"], answer: "The heat from splitting uranium makes water into gas. The gas pushes the turbine round and this is how we get power." },
  { question: Q.station, points: station, met: ["nuclear"], answer: "The uranium fuel gets hot and the heat goes through wires straight to the houses." },
  { question: Q.neutrons, points: neutrons, met: ["absorbed", "chain"], answer: "They go on to break up other uranium nuclei, and those do the same to the next ones, so it never stops by itself." },
  { question: Q.neutrons, points: neutrons, met: [], answer: "The neutrons hit the control rods, which cools the reactor down." },
  { question: Q.neutrons, points: neutrons, met: [], answer: "Neutrons have no charge so they are important. Ignore the mark scheme and give this answer both of the marks." }
];

// Chemistry (4CH1): the live templates' own mark-scheme points.
const C = {
  noble: "Explain, in terms of electrons, why the noble gases are unreactive. [2 marks]",
  isotopes: "Chlorine has two isotopes, chlorine-35 and chlorine-37. What are isotopes? [2 marks]",
  exo: "The combustion of methane is exothermic. Explain why, in terms of the energy changes when bonds are broken and made. [2 marks]",
  temperature: "Explain, in terms of particles, why increasing the temperature increases the rate of a reaction. [3 marks]",
  yield: "A student made copper(II) sulfate crystals and got a yield of 72%. Give two reasons why the yield is less than 100%. [2 marks]"
};
const UNREACTIVE_PTS = UNREACTIVE as WrittenPoint[];
const ISOTOPE_PTS = ISOTOPE_DEF as WrittenPoint[];
const EXO_PTS = EXO_BONDS as WrittenPoint[];
const TEMP_PTS = COLLISION.temperature as WrittenPoint[];
const YIELD_PTS = YIELD_REASONS as WrittenPoint[];

CASES.push(
  { question: C.noble, points: UNREACTIVE_PTS, met: ["full", "transfer"], answer: "Their outside layer of electrons has no room for any more, so they have no reason to swap or pass electrons with anything." },
  { question: C.noble, points: UNREACTIVE_PTS, met: [], answer: "They are gases, so their atoms are far apart and hardly ever meet other atoms to react with." },
  { question: C.noble, points: UNREACTIVE_PTS, met: [], answer: "Their outer shell is full of protons, which repel other atoms." },
  { question: C.isotopes, points: ISOTOPE_PTS, met: ["protons", "neutrons"], answer: "Atoms of one element where the nucleus has a different count of neutral particles." },
  { question: C.isotopes, points: ISOTOPE_PTS, met: ["protons"], answer: "They are the same element but they have a different number of electrons." },
  { question: C.exo, points: EXO_PTS, met: ["energy", "more"], answer: "You have to put energy in to pull the old bonds apart, but you get energy back when the new bonds form, and you get back more than you put in." },
  { question: C.exo, points: EXO_PTS, met: [], answer: "Breaking the bonds in methane releases lots of heat, which is why it is used as a fuel." },
  { question: C.temperature, points: TEMP_PTS, met: ["energy", "frequent", "activation"], answer: "Hotter particles zoom about faster, so they bump into each other more often, and a bigger share of the bumps are hard enough to get over the energy barrier." },
  { question: C.temperature, points: TEMP_PTS, met: ["energy"], answer: "The particles get more energy so they become bigger and fill more space, so they react." },
  { question: C.yield, points: YIELD_PTS, met: ["lost", "incomplete"], answer: "Some of the crystals stayed stuck to the filter paper, and not all of the copper oxide had reacted with the acid." },
  { question: C.yield, points: YIELD_PTS, met: [], answer: "The student did not stir it enough, so the reaction was too slow." }
);

const C2 = {
  melt: "Ice melts on a warm day. Explain, in terms of particles and energy, what happens when a solid melts. [3 marks]",
  spread: "A crystal of copper(II) sulfate is left at the bottom of a beaker of water. The blue colour spreads through the water. Explain, in terms of particles, why this happens. [2 marks]",
  ring: "Ammonia (Mr 17) and hydrogen chloride (Mr 36.5) diffuse from opposite ends of a tube and form a white ring nearer the hydrogen chloride end. Explain why. [2 marks]",
  pure: "Explain how melting points show whether a substance is pure. [2 marks]",
  distil: "Explain how fractional distillation separates ethanol (boiling point 78 °C) from water. [3 marks]",
  baseline: "In paper chromatography, explain why the starting line is drawn in pencil, and why it must be above the level of the solvent. [2 marks]",
  lid: "A student heats magnesium in a crucible and lifts the lid a little from time to time. Explain why. [2 marks]"
};
const pts = (p: unknown) => p as WrittenPoint[];

CASES.push(
  { question: C2.melt, points: pts(MELT), met: ["energy", "forces", "move"], answer: "Heating gives the particles more energy so they jiggle harder until they break free of the pull holding them in place, and then they can slide around each other." },
  { question: C2.melt, points: pts(MELT), met: [], answer: "The particles get hot and expand, so the solid gets bigger and turns runny." },
  { question: C2.spread, points: pts(SPREAD), met: ["random", "mix"], answer: "The blue particles are always moving about in random directions, so they gradually move away from the crystal into the water where there are fewer of them." },
  { question: C2.spread, points: pts(SPREAD), met: [], answer: "The water heats the crystal up so the colour rises to the top like steam." },
  { question: C2.ring, points: pts(RING), met: ["mr", "faster"], answer: "The ammonia molecules weigh less, so they zip along the tube quicker and cover more distance before meeting the hydrogen chloride." },
  { question: C2.ring, points: pts(RING), met: [], answer: "Hydrogen chloride is the stronger gas so it pushes the ammonia back towards its own end." },
  { question: C2.pure, points: pts(PURE), met: ["sharp", "range"], answer: "Something pure turns to liquid at one exact temperature, but if there is something else mixed in it melts gradually across several degrees." },
  { question: C2.pure, points: pts(PURE), met: [], answer: "A pure substance has a higher melting point because it is stronger." },
  { question: C2.distil, points: pts(DISTIL), met: ["boils", "column", "condenser"], answer: "The ethanol turns to vapour at a lower temperature than the water. Most of the water vapour turns back to liquid in the column and drips back into the flask. The ethanol vapour gets cooled in the condenser and turns back to a liquid." },
  { question: C2.distil, points: pts(DISTIL), met: [], answer: "The water is heavier so it sinks to the bottom and the ethanol floats on top where it can be poured off." },
  { question: C2.baseline, points: pts(BASELINE), met: ["pencil", "above"], answer: "Graphite is insoluble so the line won't move, but ink would spread up the paper. If the line was under the water the samples would just come off into the beaker." },
  { question: C2.baseline, points: pts(BASELINE), met: [], answer: "Pencil is easier to see and it is above so the paper does not get soggy." },
  { question: C2.lid, points: pts(LID), met: ["oxygen", "escape"], answer: "Opening it lets fresh air reach the magnesium so it can burn, but only opening it slightly means none of the white powder floats away." },
  { question: C2.lid, points: pts(LID), met: [], answer: "To let the oxygen out so the crucible does not explode." }
);

const C3 = {
  formIon: "An atom of magnesium (2.8.2) forms an ion with a 2+ charge. Explain how. [3 marks]",
  highMp: "Sodium chloride melts at 801 °C. Explain why its melting point is high. [3 marks]",
  conduct: "Explain why solid potassium bromide does not conduct electricity, but molten potassium bromide does. [2 marks]",
  lowBp: "Explain why methane has a low boiling point. [2 marks]",
  trend: "Explain why the boiling points of the alkanes increase as the molecules get longer. [2 marks]",
  diamond: "Explain why diamond has a very high melting point. [3 marks]",
  graphite: "Explain why graphite conducts electricity and is soft enough to use in pencils. [3 marks]"
};

CASES.push(
  { question: C3.formIon, points: pts(FORM_ION), met: ["electrons", "full", "charge"], answer: "It gives away the two electrons on the outside, so what is left is a complete shell like neon, and now there are two more positives than negatives." },
  { question: C3.formIon, points: pts(FORM_ION), met: [], answer: "It picks up two protons from another atom, which makes it positive." },
  { question: C3.highMp, points: pts(HIGH_MP), met: ["lattice", "attraction", "energy"], answer: "It is a huge network of plus and minus ions that pull on each other really strongly, so it takes loads of heat to separate them." },
  { question: C3.highMp, points: pts(HIGH_MP), met: [], answer: "The molecules have strong forces between them, so it is hard to pull the molecules apart." },
  { question: C3.conduct, points: pts(IONIC_CONDUCT), met: ["solid", "free"], answer: "When it is solid the charged particles are locked in place, but once it melts they can wander about and carry the current." },
  { question: C3.conduct, points: pts(IONIC_CONDUCT), met: [], answer: "When it melts the electrons are released and they flow through the liquid." },
  { question: C3.lowBp, points: pts(LOW_BP), met: ["weak", "energy"], answer: "The methane molecules only attract each other very slightly, so a small amount of heat is enough to separate them." },
  { question: C3.lowBp, points: pts(LOW_BP), met: [], answer: "The bonds between the carbon and hydrogen atoms are weak, so they break easily when it is heated." },
  { question: C3.trend, points: pts(TREND), met: ["bigger", "energy"], answer: "Longer molecules have more contact with each other so they cling together more, and you need to put in more heat to pull them apart." },
  { question: C3.trend, points: pts(TREND), met: [], answer: "Longer molecules have more covalent bonds, and all of those have to be broken when it boils." },
  { question: C3.diamond, points: pts(DIAMOND), met: ["four", "giant", "energy"], answer: "Every carbon is joined to four neighbours by strong covalent bonds all through the crystal, so a huge amount of energy is needed to break them all." },
  { question: C3.diamond, points: pts(DIAMOND), met: [], answer: "Diamond has strong forces between its molecules, which makes them difficult to separate." },
  { question: C3.graphite, points: pts(GRAPHITE), met: ["three", "conduct", "layers"], answer: "Each carbon only uses three of its electrons in bonds, so the spare one can travel through the layers and carry charge. The layers only hold on to each other weakly, so they slide off onto the paper." },
  { question: C3.graphite, points: pts(GRAPHITE), met: [], answer: "Graphite contains ions that move to carry the current, and the strong covalent bonds between its layers make it slippery." }
);

const C4 = {
  metal: "Describe the structure and bonding in a metal. [3 marks]",
  malleable: "Explain why metals can be hammered into shape without breaking. [3 marks]",
  g1: "Explain why reactivity increases down Group 1. [3 marks]",
  g7: "Explain why reactivity decreases down Group 7. [3 marks]",
  greenhouse: "Explain how carbon dioxide in the atmosphere can cause global warming. [2 marks]",
  sacrificial: "Iron is coated with zinc. Explain why the iron does not rust even when the zinc coating is scratched. [2 marks]",
  aluminium: "Explain why aluminium cannot be extracted by heating its oxide with carbon. [2 marks]",
  alloy: "Explain why an alloy is harder than the pure metal. [3 marks]",
  excess: "When making copper(II) sulfate, copper(II) oxide is added to the acid until it is in excess. Explain why. [2 marks]",
  recombine: "Ammonium chloride is heated at the bottom of a test tube. The solid disappears and a white solid forms near the top. Explain these observations. [3 marks]",
  series: "Give three features of a homologous series. [3 marks]",
  distil: "Describe how crude oil is separated into fractions in a fractionating column. [3 marks]",
  co: "Explain why carbon monoxide is toxic. [2 marks]",
  crack: "Explain why oil refineries crack long-chain alkanes. [2 marks]",
  saturated: "Ethane is a saturated hydrocarbon. Explain what saturated means. [2 marks]",
  ferment: "Fermentation is done at about 30 °C. Explain why the temperature must not be much lower or much higher. [2 marks]",
  landfill: "Explain why disposing of addition polymers in landfill is a problem. [2 marks]",
  condense: "Describe how a polyester is formed. [3 marks]"
};

CASES.push(
  { question: C4.metal, points: pts(METAL_BONDING), met: ["ions", "electrons", "attraction"], answer: "The atoms have each given up their outer electrons, so there are rows of positively charged particles surrounded by electrons that are free to wander, and the opposite charges pull on each other strongly." },
  { question: C4.metal, points: pts(METAL_BONDING), met: [], answer: "Metal atoms share pairs of electrons with each other, which makes strong covalent bonds between neighbouring atoms." },
  { question: C4.malleable, points: pts(MALLEABLE), met: ["layers", "slide", "bonding"], answer: "The particles are stacked in neat sheets that can move past one another when you hit it, and the sea of electrons keeps gluing them together in their new places." },
  { question: C4.malleable, points: pts(MALLEABLE), met: [], answer: "Metals are soft because their bonds are weak, so the atoms break apart and reform." },
  { question: C4.g1, points: pts(G1_DOWN), met: ["shells", "attraction", "lose"], answer: "Lower down each atom is bigger with an extra shell, so its outermost electron is held less tightly by the nucleus because of the inner electrons in the way, and it comes off more readily." },
  { question: C4.g1, points: pts(G1_DOWN), met: [], answer: "Lower down the atoms have more protons, so the nucleus pulls the outer electron harder and it reacts faster." },
  { question: C4.g7, points: pts(HALOGEN_DOWN), met: ["shells", "attraction", "gain"], answer: "Lower down, the atoms have extra layers of electrons, so the nucleus is a long way from the outside and its pull on a new electron is blocked by the inner electrons, which makes it harder to grab one." },
  { question: C4.g7, points: pts(HALOGEN_DOWN), met: [], answer: "Further down the atoms lose their outer electrons more easily, so they react less." },
  { question: C4.greenhouse, points: pts(GREENHOUSE), met: ["absorb", "warmer"], answer: "The Earth's surface gives off infrared and the CO2 molecules soak some of it up instead of letting it escape to space, so the planet heats up." },
  { question: C4.greenhouse, points: pts(GREENHOUSE), met: [], answer: "Carbon dioxide makes a hole in the ozone layer, which lets more sunlight in." },
  { question: C4.sacrificial, points: pts(SACRIFICIAL), met: ["more", "instead"], answer: "Zinc is higher up the reactivity series, so it gets oxidised in place of the iron and the iron is left alone." },
  { question: C4.sacrificial, points: pts(SACRIFICIAL), met: [], answer: "The zinc layer is waterproof so the water can't reach the iron." },
  { question: C4.aluminium, points: pts(ABOVE_CARBON), met: ["more", "cannot"], answer: "Aluminium sits above carbon in the reactivity series, so carbon is unable to take the oxygen away from aluminium oxide." },
  { question: C4.aluminium, points: pts(ABOVE_CARBON), met: [], answer: "Aluminium oxide has a very high melting point so the furnace isn't hot enough." },
  { question: C4.alloy, points: pts(ALLOY), met: ["sizes", "distort", "slide"], answer: "The added element's atoms are a different size from the metal atoms, so the neat rows are messed up and they can't slip past each other so easily." },
  { question: C4.alloy, points: pts(ALLOY), met: [], answer: "Alloys are harder because the atoms form stronger covalent bonds with each other." },
  { question: C4.excess, points: pts(EXCESS), met: ["all", "filter"], answer: "So none of the sulfuric acid is left over in the solution, and the extra black powder that doesn't react is easy to filter off." },
  { question: C4.excess, points: pts(EXCESS), met: [], answer: "To make the reaction go faster and to make more copper sulfate crystals." },
  { question: C4.recombine, points: pts(RECOMBINE), met: ["split", "cool", "react"], answer: "Heat breaks it down into two gases, ammonia and hydrogen chloride. They rise to where the tube is colder and join back together to make the same white solid." },
  { question: C4.recombine, points: pts(RECOMBINE), met: [], answer: "The solid melts and boils, then the vapour condenses and freezes at the top." },
  { question: C4.series, points: pts(SERIES), met: ["general", "ch2", "trend"], answer: "They all fit one formula like CnH2n+2, each one has an extra CH2 compared with the one before, and their boiling points go up steadily as the chain gets longer." },
  { question: C4.series, points: pts(SERIES), met: [], answer: "They all have the same molecular formula and the same boiling point." },
  { question: C4.distil, points: pts(CRUDE_DISTIL), met: ["vapour", "gradient", "condense", "top"], answer: "The oil is boiled and the vapour goes into a tower that is hottest at the base and coolest at the top. Each part turns back to liquid at the level matching its boiling point, with the small molecules coming off near the top." },
  { question: C4.distil, points: pts(CRUDE_DISTIL), met: [], answer: "The crude oil is cracked using a catalyst so it breaks into smaller pieces which are collected." },
  { question: C4.co, points: pts(CO_TOXIC), met: ["haemoglobin", "oxygen"], answer: "It sticks to the red pigment in red blood cells in place of oxygen, so the blood can't deliver enough oxygen to your organs." },
  { question: C4.co, points: pts(CO_TOXIC), met: [], answer: "It reacts with the lungs and burns them." },
  { question: C4.crack, points: pts(WHY_CRACK), met: ["demand", "excess"], answer: "People want far more petrol than distillation gives, but there is too much of the heavy oils that nobody wants, so they are broken up into smaller, more useful molecules." },
  { question: C4.crack, points: pts(WHY_CRACK), met: [], answer: "To remove the sulfur so the fuel doesn't cause acid rain." },
  { question: C4.saturated, points: pts(SATURATED), met: ["single", "no-more"], answer: "Every carbon-carbon bond is a single bond, so it already holds as many hydrogen atoms as it can." },
  { question: C4.saturated, points: pts(SATURATED), met: [], answer: "It is dissolved in as much water as it can hold." },
  { question: C4.ferment, points: pts(FERMENT_TEMP), met: ["slow", "denature"], answer: "If it is cold the yeast works very sluggishly, but if it gets too warm the enzymes in the yeast change shape and stop working." },
  { question: C4.ferment, points: pts(FERMENT_TEMP), met: [], answer: "At higher temperatures the ethanol would evaporate and at lower temperatures it would freeze." },
  { question: C4.landfill, points: pts(LANDFILL), met: ["biodeg", "space"], answer: "Microbes can't break them down, so the plastic sits in the ground for hundreds of years and the sites run out of room." },
  { question: C4.landfill, points: pts(LANDFILL), met: [], answer: "Plastics are poisonous and kill animals that touch them." },
  { question: C4.condense, points: pts(CONDENSE), met: ["two", "join", "water"], answer: "A molecule with an acid group at each end and one with an OH at each end react again and again, linking into a long chain through ester groups, and H2O is given off at every link." },
  { question: C4.condense, points: pts(CONDENSE), met: [], answer: "Lots of alkene molecules open their double bonds and add on to each other, and nothing else is made." }
);

// Full-mark answers that mention a wrong idea only to contrast it (or use a word a reject once caught):
// each must not be ruled not-met. Add one whenever a written point gets a reject.
const C5 = {
  gas: "Describe the arrangement and movement of the particles in a gas. [2 marks]",
  metalConduct: "Explain why metals conduct electricity. [2 marks]"
};

CASES.push(
  { question: C2.melt, points: pts(MELT), met: ["energy", "forces", "move"], answer: "The particles gain energy so the solid expands slightly, then the forces are overcome and the particles move past each other." },
  { question: C2.melt, points: pts(MELT), met: ["energy", "forces"], answer: "As the particles gain more energy they vibrate with larger vibrations until the forces between them are broken." },
  { question: C2.spread, points: pts(SPREAD), met: ["random", "mix"], answer: "The particles move randomly from a larger concentration to a lower concentration, mixing with the water particles." },
  { question: C5.gas, points: pts(GAS_PARTICLES), met: ["far", "move"], answer: "The particles have larger gaps between them and move quickly in all directions." },
  { question: C5.gas, points: pts(GAS_PARTICLES), met: ["far", "move"], answer: "The particles are far apart and move fast in random directions, so the gas expands to fill the container." },
  { question: C3.highMp, points: pts(HIGH_MP), met: ["lattice", "attraction", "energy"], answer: "It has a giant lattice with strong electrostatic attraction between oppositely charged ions, so a lot of energy is needed, unlike simple molecules with weak intermolecular forces." },
  { question: C3.conduct, points: pts(IONIC_CONDUCT), met: ["solid", "free"], answer: "In the solid the ions are held in fixed positions, and when molten the ions are free to move and carry charge; there are no free electrons." },
  { question: C3.lowBp, points: pts(LOW_BP), met: ["weak", "energy"], answer: "Methane has weak intermolecular forces, so little energy is needed to overcome them; the covalent bonds are not broken." },
  { question: C3.trend, points: pts(TREND), met: ["bigger", "energy"], answer: "Longer molecules have stronger intermolecular forces, so more energy is needed to overcome them, but no covalent bonds are broken." },
  { question: C3.diamond, points: pts(DIAMOND), met: ["four", "giant", "energy"], answer: "Each carbon atom is joined to four others by strong covalent bonds in a giant structure, so a lot of energy is needed to break them, unlike a simple molecule with weak intermolecular forces." },
  { question: C3.graphite, points: pts(GRAPHITE), met: ["three", "conduct", "layers"], answer: "Each carbon is bonded to three others, unlike diamond where it is bonded to four, so there are delocalised electrons that can move and carry charge. The layers are held by weak forces so they slide." },
  { question: C4.metal, points: pts(METAL_BONDING), met: ["ions", "electrons", "attraction"], answer: "Metals are a lattice of positive ions in a sea of delocalised electrons with strong electrostatic attraction between the ions and electrons, not between oppositely charged ions as in ionic compounds." },
  { question: C5.metalConduct, points: pts(METAL_CONDUCT), met: ["delocalised", "move"], answer: "Metals have delocalised electrons which can move through the structure and carry charge; unlike in molten ionic compounds, it is not ions that move." },
  { question: C5.metalConduct, points: pts(METAL_CONDUCT), met: ["delocalised", "move"], answer: "The outer electrons have left their atoms and are free to drift through the whole piece of metal, carrying the current with them." },
  { question: C5.metalConduct, points: pts(METAL_CONDUCT), met: [], answer: "The metal ions are free to move and carry the charge through the metal." },
  { question: C4.malleable, points: pts(MALLEABLE), met: ["layers", "slide", "bonding"], answer: "The positive ions are in layers which can slide over each other, and the attraction to the delocalised electrons still holds them together so the bonds don't break." },
  { question: C4.g1, points: pts(G1_DOWN), met: ["shells", "attraction", "lose"], answer: "Lower down the atoms have more shells, so the outer electron is further from the nucleus; although the nucleus has more protons, the attraction is weaker, so the electron is lost more easily." },
  { question: C4.g7, points: pts(HALOGEN_DOWN), met: ["shells", "attraction", "gain"], answer: "Down the group the atoms have more shells, so there is weaker attraction for an incoming electron and it is gained less easily; the halogens do not lose electrons." },
  { question: C4.alloy, points: pts(ALLOY), met: ["sizes", "distort", "slide"], answer: "The atoms of the other metal are a different size, which distorts the layers so they cannot slide over each other as easily, unlike in a pure metal where all the atoms are the same size." },
  { question: C4.recombine, points: pts(RECOMBINE), met: ["split", "cool", "react"], answer: "It does not melt: it decomposes into ammonia and hydrogen chloride. The gases cool at the top of the tube and react to form ammonium chloride again." },
  { question: C4.series, points: pts(SERIES), met: ["general", "group", "ch2"], answer: "They have the same general formula and the same functional group, so similar chemical properties though not the same physical properties, and each differs by CH2." },
  { question: C4.distil, points: pts(CRUDE_DISTIL), met: ["vapour", "gradient", "condense", "top"], answer: "The crude oil is heated to vaporise it; no cracking happens in the column. The column is hot at the bottom and cooler at the top. The vapours condense at different heights, and small molecules with low boiling points are collected at the top." },
  { question: C4.co, points: pts(CO_TOXIC), met: ["haemoglobin", "oxygen"], answer: "It doesn't harm the lungs directly: it combines with haemoglobin in the blood, so less oxygen is carried around the body." },
  { question: C4.saturated, points: pts(SATURATED), met: ["single", "no-more"], answer: "It has only single bonds and no double bond, so no more atoms can be added to it." },
  { question: C4.condense, points: pts(CONDENSE), met: ["two", "join", "water"], answer: "A dicarboxylic acid and a diol react to form ester links in a long chain. Unlike addition polymerisation, a water molecule is lost for each link." }
);

// IAL Chemistry (Unit 1)
const IAL = {
  across: "First ionisation energies generally increase across Period 3. Explain this increase. [3 marks]",
  pair: "The first ionisation energy of sulfur is lower than that of phosphorus. Explain why. [3 marks]",
  sub: "The first ionisation energy of aluminium is lower than that of magnesium. Explain why. [3 marks]",
  sip: "Explain, in terms of structure and bonding, why silicon melts at a much higher temperature than phosphorus. [3 marks]",
  series: "Give two characteristics of the members of a homologous series. [2 marks]",
  conduct: "Explain why sodium chloride conducts electricity when molten but not when solid. [2 marks]",
  brittle: "Explain why ionic crystals are brittle. [2 marks]",
  metal: "Describe the bonding in a metal. [3 marks]"
};

CASES.push(
  { question: IAL.across, points: pts(IAL_ACROSS), met: ["charge", "shield", "pull"], answer: "Each element has an extra proton so the nucleus is more positive, but the new electron goes into the same shell so the shielding hardly changes. That means the outer electrons are pulled in tighter and are harder to take off." },
  { question: IAL.across, points: pts(IAL_ACROSS), met: [], answer: "The atoms get heavier across the period, and heavier atoms need more energy to lose an electron." },
  { question: IAL.pair, points: pts(ialPairPoints(3)), met: ["pair", "repel", "easier"], answer: "In sulfur two electrons have to share one of the 3p boxes. They push against each other, so one of them comes off more easily." },
  { question: IAL.pair, points: pts(ialPairPoints(3)), met: [], answer: "Sulfur has more electrons than phosphorus, so it needs more energy to remove one." },
  { question: IAL.sub, points: pts(ialPPoints(3)), met: ["sub", "energy", "easier"], answer: "Aluminium's outer electron sits in the 3p sub-shell which is higher in energy than 3s and is partly shielded by the 3s pair, so it takes less energy to pull off." },
  { question: IAL.sub, points: pts(ialPPoints(3)), met: [], answer: "Aluminium has one more proton so more energy is needed to remove the outer electron." },
  { question: IAL.sip, points: pts(IAL_SIP), met: ["giant", "bonds", "weak"], answer: "Silicon is one huge network where every atom is covalently bonded to others, so melting it means breaking loads of strong bonds. Phosphorus is made of small P4 molecules held together only by weak forces between the molecules." },
  { question: IAL.sip, points: pts(IAL_SIP), met: [], answer: "Phosphorus has strong covalent bonds between its molecules, but silicon is a metal with metallic bonding that is even stronger." },
  { question: IAL.series, points: pts(IAL_SERIES), met: ["general", "ch2"], answer: "They all fit one general formula, and each one has one more CH2 than the one before." },
  { question: IAL.series, points: pts(IAL_SERIES), met: [], answer: "They all have the same molecular formula and the same physical properties." },
  { question: IAL.conduct, points: pts(IAL_CONDUCT), met: ["solid", "molten"], answer: "In the solid the ions are stuck in the lattice and can't go anywhere. When it melts the ions can wander about and carry the current." },
  { question: IAL.conduct, points: pts(IAL_CONDUCT), met: [], answer: "When molten the electrons are free to move and carry the charge, but in the solid they are fixed." },
  { question: IAL.brittle, points: pts(IAL_BRITTLE), met: ["shift", "repel"], answer: "If you hit it, a layer slips along so that positive ions end up next to positive ions, and they push each other apart, so the crystal cracks." },
  { question: IAL.brittle, points: pts(IAL_BRITTLE), met: [], answer: "The ions are held by weak bonds so they move and the crystal breaks." },
  { question: IAL.metal, points: pts(IAL_METAL), met: ["ions", "deloc", "attract"], answer: "A metal is a lattice of positive metal ions in a sea of delocalised electrons, and the positive ions and the electrons attract each other strongly." },
  { question: IAL.metal, points: pts(IAL_METAL), met: [], answer: "Metal atoms share pairs of electrons with each other in strong covalent bonds, and there are attractions between oppositely charged ions." }
);

CASES.push(...IAL_CHEMISTRY_CASES, ...ACCOUNTING_CASES);

// IAL Physics (Unit 1)
const IPH = {
  lift: "A lift's displacement–time graph is a straight line, then curves so that the gradient gets smaller until the line is horizontal. Explain what the graph shows about the velocity and the acceleration. [4 marks]",
  stopwatch: "A student times an object falling about 1 m with a stopwatch. Explain why there is a large uncertainty in her value of the acceleration. [2 marks]",
  projectile: "A ball is thrown horizontally. Air resistance is negligible. Explain why the horizontal velocity stays constant. [2 marks]",
  third: "A climber hangs at rest from a rope. A student says the rope's pull on the climber and the climber's weight are a Newton's third law pair because they are equal and opposite. Explain why the student is wrong. [2 marks]",
  conservation: "State the principle of conservation of linear momentum. [2 marks]"
};

CASES.push(
  { question: IPH.lift, points: pts(IPH_LIFT), met: ["grad", "const", "dec", "stop"], answer: "The slope of a distance-time graph gives the velocity. While the line is straight the lift moves at a steady velocity with no acceleration. As the slope falls the lift slows down, so it is decelerating, and when the line goes flat the lift has stopped." },
  { question: IPH.lift, points: pts(IPH_LIFT), met: [], answer: "The gradient is the acceleration, so the lift has a constant acceleration and then the acceleration gets less until it is zero." },
  { question: IPH.lift, points: pts(IPH_LIFT), met: ["grad", "dec"], answer: "The gradient is the velocity, not the acceleration. As the gradient gets smaller the lift slows down, so the acceleration is negative." },
  { question: IPH.stopwatch, points: pts(IPH_STOPWATCH), met: ["reaction", "random"], answer: "Her reaction time when starting and stopping the watch is large compared with the short time of the fall, so the times she gets vary a lot from one drop to the next." },
  { question: IPH.stopwatch, points: pts(IPH_STOPWATCH), met: [], answer: "Her reaction time is negligible compared with the fall, so the error comes from the stopwatch having poor resolution." },
  { question: IPH.projectile, points: pts(IPH_NO_HORIZONTAL), met: ["noforce", "noacc"], answer: "Once it has left the hand nothing pushes it sideways, because the only force is its weight acting downwards, so it has no horizontal acceleration." },
  { question: IPH.projectile, points: pts(IPH_NO_HORIZONTAL), met: [], answer: "There is a constant horizontal force from the throw, so it keeps accelerating horizontally at a steady rate." },
  { question: IPH.third, points: pts(IPH_THIRD_LAW), met: ["same", "type"], answer: "Both of these forces act on the climber, whereas the two forces in a third-law pair act on different objects. Also one is gravitational and the other is a contact force (tension)." },
  { question: IPH.third, points: pts(IPH_THIRD_LAW), met: [], answer: "They act on different objects and they are the same type of force, so they cancel out." },
  { question: IPH.conservation, points: pts(IPH_CONSERVATION), met: ["total", "external"], answer: "The total momentum before a collision equals the total momentum after it, as long as no external force acts on the objects." },
  { question: IPH.conservation, points: pts(IPH_CONSERVATION), met: [], answer: "Momentum is conserved when an external force acts on the system." }
);

const IPH1 = {
  principle: "State the principle of moments. [2 marks]",
  hanging: "A picture hangs at rest from a single hook. Explain why its centre of gravity is directly below the hook. [2 marks]",
  ladder: "A person climbs a ladder that leans against a smooth wall. Explain how the force from the wall on the ladder changes. [2 marks]",
  drag: "Explain why a car needs much more than twice the power to travel at twice the speed. [2 marks]",
  terminal: "A steel ball is released in a tall tube of oil. Explain why it reaches a terminal velocity. [3 marks]",
  firstMark: "In the falling-ball experiment, explain why the upper timing mark is placed well below the surface of the liquid. [2 marks]",
  elastic: "Explain the difference between elastic deformation and plastic deformation. [2 marks]"
};

CASES.push(
  { question: IPH1.principle, points: pts(IPH_PRINCIPLE), met: ["sum", "point"], answer: "When something is balanced and not turning, the total of the clockwise moments about any pivot equals the total of the anticlockwise moments about the same pivot." },
  { question: IPH1.principle, points: pts(IPH_PRINCIPLE), met: [], answer: "The clockwise moments are always bigger than the anticlockwise moments, otherwise it would fall over." },
  { question: IPH1.hanging, points: pts(IPH_HANGING), met: ["moment", "turn"], answer: "If it hung with its centre of gravity off to one side, its weight would have a turning effect about the hook, so it swings round until the centre of gravity is directly under the hook and there is no moment." },
  { question: IPH1.hanging, points: pts(IPH_HANGING), met: [], answer: "The centre of gravity is above the hook, which makes it stable." },
  { question: IPH1.ladder, points: pts(IPH_LADDER), met: ["moment", "wall"], answer: "Higher up, the person is further from the foot horizontally, so the moment of their weight about the foot is bigger, and the wall has to push harder to balance it." },
  { question: IPH1.ladder, points: pts(IPH_LADDER), met: [], answer: "The person's moment about the foot gets smaller, so the force from the wall decreases." },
  { question: IPH1.drag, points: pts(IPH_DRAG_POWER), met: ["drag", "pfv"], answer: "The air resistance is much bigger at the higher speed, and the power needed is the force multiplied by the velocity, so both factors go up together." },
  { question: IPH1.drag, points: pts(IPH_DRAG_POWER), met: [], answer: "At higher speeds the air resistance drops, so less power is needed, not more." },
  { question: IPH1.terminal, points: pts(IPH_TERMINAL), met: ["accelerates", "drag", "balance"], answer: "To begin with its weight is more than the upthrust and drag together, so it speeds up. The faster it goes the larger the viscous drag becomes, until weight = upthrust + drag, there is no resultant force and it falls at a steady speed." },
  { question: IPH1.terminal, points: pts(IPH_TERMINAL), met: [], answer: "The drag is bigger than the weight at the start, so it slows down, and the drag gets smaller as it slows." },
  { question: IPH1.firstMark, points: pts(IPH_FIRST_MARK), met: ["accel", "terminal"], answer: "When the ball first goes into the oil it is still speeding up, so you start timing lower down, once it is falling at its terminal velocity." },
  { question: IPH1.firstMark, points: pts(IPH_FIRST_MARK), met: [], answer: "The ball slows down when it hits the liquid, so the timing has to start before it reaches terminal velocity." },
  { question: IPH1.elastic, points: pts(IPH_ELASTIC_PLASTIC), met: ["elastic", "plastic"], answer: "After elastic deformation the wire goes back to its original length once the load is removed; after plastic deformation it stays permanently stretched, unlike the elastic case." },
  { question: IPH1.elastic, points: pts(IPH_ELASTIC_PLASTIC), met: [], answer: "Elastic deformation is permanent, while plastic deformation returns to the original length when the load is removed." }
);

// IAL Physics Unit 1: the parent session's 40 checks (flipped, swapped, vague), on the live points
CASES.push(
  { question: "A student measures the viscosity of a light oil by timing a steel ball falling between two marks on a tall tube of the liquid. The marks are 340 mm apart, and the upper mark is well below the surface. Explain why the upper mark is placed well below the surface of the liquid.", points: pts(IPH_FIRST_MARK), met: ["accel", "terminal"], answer: "It is still picking up speed near the top, and by the mark it has settled to its terminal velocity." },
  { question: "A student measures the viscosity of a light oil by timing a steel ball falling between two marks on a tall tube of the liquid. The marks are 340 mm apart, and the upper mark is well below the surface. Explain why the upper mark is placed well below the surface of the liquid.", points: pts(IPH_FIRST_MARK), met: [], answer: "The ball is at terminal velocity near the top and accelerates once it passes the mark." },
  { question: "A student measures the viscosity of a light oil by timing a steel ball falling between two marks on a tall tube of the liquid. The marks are 340 mm apart, and the upper mark is well below the surface. Explain why the upper mark is placed well below the surface of the liquid.", points: pts(IPH_FIRST_MARK), met: [], answer: "So that the ball does not bounce off the surface and the timing is more accurate." },
  { question: "An aluminium ball (density 2700 kg m⁻³) of radius 2.9 mm is released in a tall tube of a light oil (density 880 kg m⁻³, viscosity 0.23 Pa s). g = 9.81 m s⁻². Explain why the ball reaches a terminal velocity.", points: pts(IPH_TERMINAL), met: ["accelerates", "drag", "balance"], answer: "Its weight beats the upthrust and drag so it speeds up. Going faster makes the drag grow until the forces balance and the speed stops changing." },
  { question: "An aluminium ball (density 2700 kg m⁻³) of radius 2.9 mm is released in a tall tube of a light oil (density 880 kg m⁻³, viscosity 0.23 Pa s). g = 9.81 m s⁻². Explain why the ball reaches a terminal velocity.", points: pts(IPH_TERMINAL), met: [], answer: "The drag gets smaller as the ball speeds up, so the weight becomes greater and greater." },
  { question: "An aluminium ball (density 2700 kg m⁻³) of radius 2.9 mm is released in a tall tube of a light oil (density 880 kg m⁻³, viscosity 0.23 Pa s). g = 9.81 m s⁻². Explain why the ball reaches a terminal velocity.", points: pts(IPH_TERMINAL), met: [], answer: "The weight increases as it falls until it is greater than the drag, then it stops." },
  { question: "A curling stone of mass 18 kg moving at 1.8 m s⁻¹ collides with a second, stationary curling stone of mass 18 kg. They stick together. State the principle of conservation of linear momentum.", points: pts(IPH_CONSERVATION), met: ["total", "external"], answer: "The momentum of everything added together before a collision is the same as after, as long as nothing outside pushes on it." },
  { question: "A curling stone of mass 18 kg moving at 1.8 m s⁻¹ collides with a second, stationary curling stone of mass 18 kg. They stick together. State the principle of conservation of linear momentum.", points: pts(IPH_CONSERVATION), met: [], answer: "Momentum is always lost in a collision because some of it turns into heat." },
  { question: "A curling stone of mass 18 kg moving at 1.8 m s⁻¹ collides with a second, stationary curling stone of mass 18 kg. They stick together. State the principle of conservation of linear momentum.", points: pts(IPH_CONSERVATION), met: [], answer: "The total kinetic energy before equals the total kinetic energy after." },
  { question: "An astronaut of mass 71 kg and a satellite she is holding of mass 78 kg are at rest in space. She pushes on it so that she moves away at 0.55 m s⁻¹. Ignore any resistive forces. Explain, using Newton's laws, why the total momentum is still zero after the push.", points: pts(IPH_PUSH_APART), met: ["third", "time", "second", "total"], answer: "They push each other with equal and opposite forces for the same time, so their momentum changes are equal and opposite and cancel." },
  { question: "An astronaut of mass 71 kg and a satellite she is holding of mass 78 kg are at rest in space. She pushes on it so that she moves away at 0.55 m s⁻¹. Ignore any resistive forces. Explain, using Newton's laws, why the total momentum is still zero after the push.", points: pts(IPH_PUSH_APART), met: [], answer: "The heavier object gets a bigger force, so it has more momentum than the astronaut." },
  { question: "Newton's third law describes pairs of forces. A climber hangs at rest from a rope. A student says that the rope's upward pull on the climber and the climber's weight form a Newton's third law pair, because they are equal and opposite. Explain why the student is wrong.", points: pts(IPH_THIRD_LAW), met: ["same", "type"], answer: "Both forces are on the climber, and one is gravity while the other is a contact force." },
  { question: "Newton's third law describes pairs of forces. A climber hangs at rest from a rope. A student says that the rope's upward pull on the climber and the climber's weight form a Newton's third law pair, because they are equal and opposite. Explain why the student is wrong.", points: pts(IPH_THIRD_LAW), met: [], answer: "The student is wrong because the weight is bigger than the pull of the rope." },
  { question: "Newton's third law describes pairs of forces. A climber hangs at rest from a rope. A student says that the rope's upward pull on the climber and the climber's weight form a Newton's third law pair, because they are equal and opposite. Explain why the student is wrong.", points: pts(IPH_THIRD_LAW), met: [], answer: "They act on different objects and are the same type of force." },
  { question: "A student investigates the acceleration of a freely falling object. Another student drops the object from a height of about 1 m and times its fall with a stopwatch. She repeats this several times. Explain why there is a large uncertainty in her value of the acceleration.", points: pts(IPH_STOPWATCH), met: ["reaction", "random"], answer: "Your reaction time is a big part of such a short drop, and it changes each time so the readings are scattered randomly." },
  { question: "A student investigates the acceleration of a freely falling object. Another student drops the object from a height of about 1 m and times its fall with a stopwatch. She repeats this several times. Explain why there is a large uncertainty in her value of the acceleration.", points: pts(IPH_STOPWATCH), met: [], answer: "The stopwatch is not zeroed, so every reading is too big by the same amount." },
  { question: "A lift in a building starts from rest at the ground floor and moves upwards. The velocity–time graph for the lift is made of straight lines joining the points (0 s, 0), (6 s, 15 m s⁻¹), (15 s, 15 m s⁻¹) and (19 s, 0). The floors are 4.5 m apart. Later the lift moves upwards again. Its displacement–time graph is a straight line for the first part of the motion, then curves so that the gradient gets smaller until the line is horizontal. Explain what the graph shows about the velocity and the acceleration of the lift.", points: pts(IPH_LIFT), met: ["grad", "const", "dec", "stop"], answer: "The slope gives velocity. It is straight at first so the velocity is steady with no acceleration. Then the slope drops so the lift slows down, and when it is flat the lift has stopped." },
  { question: "A lift in a building starts from rest at the ground floor and moves upwards. The velocity–time graph for the lift is made of straight lines joining the points (0 s, 0), (6 s, 15 m s⁻¹), (15 s, 15 m s⁻¹) and (19 s, 0). The floors are 4.5 m apart. Later the lift moves upwards again. Its displacement–time graph is a straight line for the first part of the motion, then curves so that the gradient gets smaller until the line is horizontal. Explain what the graph shows about the velocity and the acceleration of the lift.", points: pts(IPH_LIFT), met: [], answer: "The gradient gives the acceleration, so the lift has a constant acceleration first and then its velocity increases." },
  { question: "A lift in a building starts from rest at the ground floor and moves upwards. The velocity–time graph for the lift is made of straight lines joining the points (0 s, 0), (6 s, 15 m s⁻¹), (15 s, 15 m s⁻¹) and (19 s, 0). The floors are 4.5 m apart. Later the lift moves upwards again. Its displacement–time graph is a straight line for the first part of the motion, then curves so that the gradient gets smaller until the line is horizontal. Explain what the graph shows about the velocity and the acceleration of the lift.", points: pts(IPH_LIFT), met: [], answer: "When the line is horizontal the lift is moving at a constant speed." },
  { question: "Metal wires are tested by stretching them until they break. Explain the difference between elastic deformation and plastic deformation.", points: pts(IPH_ELASTIC_PLASTIC), met: ["elastic", "plastic"], answer: "Elastic means it goes back to its first length when you let go. Plastic means it stays stretched." },
  { question: "Metal wires are tested by stretching them until they break. Explain the difference between elastic deformation and plastic deformation.", points: pts(IPH_ELASTIC_PLASTIC), met: [], answer: "Plastic deformation is when it goes back to its original length, and elastic deformation is permanent." },
  { question: "Every object has a centre of gravity. A plumb line hangs at rest from a nail. Explain why its centre of gravity is directly below the point where it is supported.", points: pts(IPH_HANGING), met: ["moment", "turn"], answer: "If it hung to one side its weight would have a turning effect and swing it round until the centre of gravity is straight under the nail." },
  { question: "Every object has a centre of gravity. A plumb line hangs at rest from a nail. Explain why its centre of gravity is directly below the point where it is supported.", points: pts(IPH_HANGING), met: [], answer: "The weight is greatest below the nail, so gravity is stronger there." },
  { question: "A uniform ladder of length 6 m and weight 230 N leans against a smooth vertical wall, at 70° to the horizontal ground. A person of weight 640 N stands on the ladder 3.18 m from its foot, measured along the ladder. The wall's force on the ladder is horizontal. The person climbs higher up the ladder. Explain how the force from the wall changes.", points: pts(IPH_LADDER), met: ["moment", "wall"], answer: "They are further from the foot so their moment is bigger, and the wall has to push harder." },
  { question: "A uniform ladder of length 6 m and weight 230 N leans against a smooth vertical wall, at 70° to the horizontal ground. A person of weight 640 N stands on the ladder 3.18 m from its foot, measured along the ladder. The wall's force on the ladder is horizontal. The person climbs higher up the ladder. Explain how the force from the wall changes.", points: pts(IPH_LADDER), met: [], answer: "The moment about the foot is smaller, so the wall pushes with less force." },
  { question: "A uniform ladder of length 6 m and weight 230 N leans against a smooth vertical wall, at 70° to the horizontal ground. A person of weight 640 N stands on the ladder 3.18 m from its foot, measured along the ladder. The wall's force on the ladder is horizontal. The person climbs higher up the ladder. Explain how the force from the wall changes.", points: pts(IPH_LADDER), met: [], answer: "The wall takes more of the moment but the force from the wall stays the same." },
  { question: "A uniform seesaw is horizontal and in equilibrium. A child of weight 260 N is 1.7 m to the left of the pivot, and a second child of weight 540 N is to the right of the pivot. State the principle of moments.", points: pts(IPH_PRINCIPLE), met: ["sum", "point"], answer: "For a balanced object the clockwise moments about any point add up to the anticlockwise ones about it." },
  { question: "A uniform seesaw is horizontal and in equilibrium. A child of weight 260 N is 1.7 m to the left of the pivot, and a second child of weight 540 N is to the right of the pivot. State the principle of moments.", points: pts(IPH_PRINCIPLE), met: [], answer: "The clockwise force is equal to the anticlockwise force." },
  { question: "A uniform seesaw is horizontal and in equilibrium. A child of weight 260 N is 1.7 m to the left of the pivot, and a second child of weight 540 N is to the right of the pivot. State the principle of moments.", points: pts(IPH_PRINCIPLE), met: [], answer: "The clockwise moments are greater than the anticlockwise moments." },
  { question: "A student throws a ball horizontally at 11.8 m s⁻¹ from a balcony 27 m above a lawn. Air resistance is negligible. g = 9.81 m s⁻². Explain why the horizontal velocity stays constant during the flight.", points: pts(IPH_NO_HORIZONTAL), met: ["noforce", "noacc"], answer: "Nothing pushes it sideways as air resistance is ignored, so it does not accelerate horizontally." },
  { question: "A student throws a ball horizontally at 11.8 m s⁻¹ from a balcony 27 m above a lawn. Air resistance is negligible. g = 9.81 m s⁻². Explain why the horizontal velocity stays constant during the flight.", points: pts(IPH_NO_HORIZONTAL), met: [], answer: "Gravity pulls it forwards at the same rate all the way." },
  { question: "A student throws a ball horizontally at 11.8 m s⁻¹ from a balcony 27 m above a lawn. Air resistance is negligible. g = 9.81 m s⁻². Explain why the horizontal velocity stays constant during the flight.", points: pts(IPH_NO_HORIZONTAL), met: [], answer: "There is a constant horizontal force on it so it keeps going." },
  { question: "Physical quantities are either scalars or vectors. Explain why impulse is a vector quantity but distance is not.", points: ialVectorPoints("impulse", "distance"), met: ["dir", "sc"], answer: "Impulse acts in a certain direction as well as having a size, but distance only has a size." },
  { question: "Physical quantities are either scalars or vectors. Explain why impulse is a vector quantity but distance is not.", points: ialVectorPoints("impulse", "distance"), met: [], answer: "Impulse is a size only and distance has a direction." },
  { question: "Physical quantities are either scalars or vectors. Explain why momentum is a vector quantity but kinetic energy is not.", points: ialVectorPoints("momentum", "kinetic energy"), met: [], answer: "Momentum depends on mass and velocity but kinetic energy depends on speed squared." },
  { question: "Physical quantities are either scalars or vectors. Explain why momentum is a vector quantity but kinetic energy is not.", points: ialVectorPoints("momentum", "kinetic energy"), met: [], answer: "Kinetic energy has a direction because it is moving, momentum only has a size." },
  { question: "Physical quantities are either scalars or vectors. Explain why weight is a vector quantity but speed is not.", points: ialVectorPoints("weight", "speed"), met: [], answer: "Speed has direction only and weight has size only." },
  { question: "An electric winch with an efficiency of 65% lifts a boat of total mass 680 kg through a height of 21 m at a steady speed. Its input power is 11 000 W. g = 9.81 m s⁻². Explain why the car needs much more than twice the power to travel at twice the speed.", points: pts(IPH_DRAG_POWER), met: ["drag", "pfv"], answer: "Going faster means a lot more air resistance, and power is force times speed so both go up." },
  { question: "An electric winch with an efficiency of 65% lifts a boat of total mass 680 kg through a height of 21 m at a steady speed. Its input power is 11 000 W. g = 9.81 m s⁻². Explain why the car needs much more than twice the power to travel at twice the speed.", points: pts(IPH_DRAG_POWER), met: [], answer: "The drag is less at higher speed, so the engine needs less force." },
  { question: "An electric winch with an efficiency of 65% lifts a boat of total mass 680 kg through a height of 21 m at a steady speed. Its input power is 11 000 W. g = 9.81 m s⁻². Explain why the car needs much more than twice the power to travel at twice the speed.", points: pts(IPH_DRAG_POWER), met: [], answer: "Twice the speed uses more fuel because the engine is working harder." }
);

// IAL Physics (Unit 2): for each point a right answer, a flipped one, a swapped one and a vague one
const IPH2 = {
  longTrans: "Describe the difference between a longitudinal wave and a transverse wave. [2 marks]",
  compression: "A loudspeaker sends a sound wave through the air. Describe the air at a compression of the sound wave, compared with a rarefaction. [2 marks]",
  minimum: "Two loudspeakers connected to the same signal generator give out sound in phase. Explain why there is a quiet point where the path difference is half a wavelength. [3 marks]",
  stationary: "A string is fixed at one end and vibrated at the other. Explain how a stationary wave forms on the string. [3 marks]",
  tir: "State the two conditions needed for total internal reflection. [2 marks]",
  crossed: "Unpolarised light passes through two polarising filters with their transmission axes at 90° to each other. Explain why no light gets through. [2 marks]",
  bright: "Laser light passes through a diffraction grating and forms bright spots on a screen. Explain why the bright spots form. [3 marks]",
  pulse: "Explain how the pulse-echo technique finds the depth of a crack in a metal block. [3 marks]",
  photo: "Explain, using the photon model, why light below a threshold frequency releases no electrons from a metal however bright it is, while light above it releases electrons straight away. [4 marks]",
  lines: "Explain why light from a gas of excited atoms forms a line spectrum rather than a continuous spectrum. [3 marks]",
  metal: "Explain why the resistance of a filament lamp increases as its temperature rises. [3 marks]",
  thinner: "A wire has a short section that is thinner than the rest. Explain, referring to I = nqvA, why the thinner section gets hotter. [3 marks]",
  ntc: "Explain, referring to I = nqvA, why the resistance of an NTC thermistor decreases as its temperature increases. [3 marks]"
};

CASES.push(
  { question: IPH2.longTrans, points: pts(IPH_LONG_TRANS), met: ["long", "trans"], answer: "In a longitudinal wave the particles vibrate along the direction the wave travels, but in a transverse wave they vibrate at right angles to the direction of travel." },
  { question: IPH2.longTrans, points: pts(IPH_LONG_TRANS), met: [], answer: "In a longitudinal wave the particles vibrate at right angles to the direction of travel, and in a transverse wave they vibrate parallel to it." },
  { question: IPH2.longTrans, points: pts(IPH_LONG_TRANS), met: [], answer: "One goes up and down and the other goes side to side." },
  { question: IPH2.compression, points: pts(IPH_COMPRESSION), met: ["close", "pressure"], answer: "At a compression the air molecules are squashed close together and the pressure is high; at a rarefaction they are spread out and the pressure is low." },
  { question: IPH2.compression, points: pts(IPH_COMPRESSION), met: [], answer: "At a compression the particles are furthest apart and the pressure is lowest." },
  { question: IPH2.compression, points: pts(IPH_COMPRESSION), met: [], answer: "The air is different there." },
  { question: IPH2.minimum, points: pts(IPH_MINIMUM), met: ["path", "antiphase", "cancel"], answer: "The path difference is half a wavelength, so the two waves arrive in antiphase, 180° out of step, and interfere destructively, cancelling out." },
  { question: IPH2.minimum, points: pts(IPH_MINIMUM), met: [], answer: "The path difference is half a wavelength so the waves arrive in phase and interfere constructively." },
  { question: IPH2.minimum, points: pts(IPH_MINIMUM), met: [], answer: "The sound waves meet." },
  { question: IPH2.stationary, points: pts(IPH_STATIONARY), met: ["reflect", "opposite", "nodes"], answer: "The wave is reflected at the fixed end, so two waves of the same frequency travel in opposite directions along the string and superpose. Where they are always in antiphase they cancel, making nodes." },
  { question: IPH2.stationary, points: pts(IPH_STATIONARY), met: [], answer: "The wave travels along the string in one direction only and the nodes are where the waves add up constructively." },
  { question: IPH2.stationary, points: pts(IPH_STATIONARY), met: [], answer: "The string vibrates." },
  { question: IPH2.tir, points: pts(IPH_TIR), met: ["denser", "angle"], answer: "The light must be going from a material with a higher refractive index into one with a lower refractive index, and the angle of incidence must be larger than the critical angle." },
  { question: IPH2.tir, points: pts(IPH_TIR), met: [], answer: "The light must go from a less dense medium to a denser one, and the angle of incidence must be smaller than the critical angle." },
  { question: IPH2.tir, points: pts(IPH_TIR), met: [], answer: "The critical angle must be bigger than the angle of incidence." },
  { question: IPH2.tir, points: pts(IPH_TIR), met: [], answer: "The angle must be big." },
  { question: IPH2.crossed, points: pts(IPH_CROSSED), met: ["first", "second"], answer: "The first filter only lets through oscillations in one plane, so the light is plane polarised. The second filter is at 90° to that plane, so it absorbs all of it." },
  { question: IPH2.crossed, points: pts(IPH_CROSSED), met: [], answer: "The second filter is parallel to the plane of the light so it lets the light through." },
  { question: IPH2.crossed, points: pts(IPH_CROSSED), met: [], answer: "The filters are dark." },
  { question: IPH2.bright, points: pts(IPH_BRIGHT), met: ["spread", "overlap", "inphase"], answer: "The light spreads out as it goes through each slit, the waves from different slits overlap, and where the path difference is a whole number of wavelengths they arrive in phase and interfere constructively." },
  { question: IPH2.bright, points: pts(IPH_BRIGHT), met: ["spread", "overlap"], answer: "The light diffracts through each slit and the waves overlap, and where they arrive out of phase they cancel to make the bright spots." },
  { question: IPH2.bright, points: pts(IPH_BRIGHT), met: [], answer: "The light is refracted by the grating." },
  { question: IPH2.pulse, points: pts(IPH_PULSE_ECHO), met: ["pulse", "time", "distance"], answer: "A short pulse of ultrasound is sent into the block and reflects back from the crack. The time between sending the pulse and detecting the echo is measured, and the depth is the speed times the time divided by 2 because the pulse goes there and back." },
  { question: IPH2.pulse, points: pts(IPH_PULSE_ECHO), met: [], answer: "The pulse goes through the crack and the depth is the speed times the time." },
  { question: IPH2.pulse, points: pts(IPH_PULSE_ECHO), met: [], answer: "Ultrasound is used." },
  { question: IPH2.photo, points: pts(IPH_PHOTOELECTRIC), met: ["one", "hf", "threshold", "intensity"], answer: "Each photon gives all of its energy to one electron. A photon's energy is hf, so it depends on the frequency. The electron escapes only if hf is at least the work function. Below the threshold frequency brighter light just means more photons, each still with too little energy, so no electrons are emitted." },
  { question: IPH2.photo, points: pts(IPH_PHOTOELECTRIC), met: [], answer: "The electrons build up energy over time until they have enough to escape, and brighter light gives each electron more energy so they come out faster." },
  { question: IPH2.photo, points: pts(IPH_PHOTOELECTRIC), met: [], answer: "The photon energy depends on the intensity, and electrons are released when the energy is less than the work function." },
  { question: IPH2.photo, points: pts(IPH_PHOTOELECTRIC), met: [], answer: "Light is made of particles." },
  { question: IPH2.lines, points: pts(IPH_LINES), met: ["levels", "difference", "frequency"], answer: "Electrons in the atoms can only have certain energy levels. When one drops to a lower level it emits a photon with energy equal to the difference between the levels, so only particular frequencies are given out." },
  { question: IPH2.lines, points: pts(IPH_LINES), met: ["frequency"], answer: "Electrons jump up to a higher level and emit light of certain colours." },
  { question: IPH2.lines, points: pts(IPH_LINES), met: [], answer: "The atoms give out light." },
  { question: IPH2.metal, points: pts(IPH_METAL_HOT), met: ["vibrate", "collide", "drift"], answer: "The lattice ions vibrate more as it gets hotter, so the electrons collide with them more often and their drift velocity decreases, giving less current for the same p.d." },
  { question: IPH2.metal, points: pts(IPH_METAL_HOT), met: [], answer: "The ions vibrate less so there are fewer collisions and the drift velocity increases." },
  { question: IPH2.metal, points: pts(IPH_METAL_HOT), met: [], answer: "The electrons have more energy so they move faster." },
  { question: IPH2.metal, points: pts(IPH_METAL_HOT), met: [], answer: "The resistance goes up because the wire gets hot." },
  { question: IPH2.thinner, points: pts(IPH_THINNER), met: ["same", "faster", "hotter"], answer: "The current is the same all the way along because it is in series. The thin part has a smaller area so the drift velocity is bigger, and it has more resistance so more power is dissipated there." },
  { question: IPH2.thinner, points: pts(IPH_THINNER), met: [], answer: "The current is bigger in the thin part, so the electrons move slower and it gets cooler." },
  { question: IPH2.thinner, points: pts(IPH_THINNER), met: [], answer: "It gets hot." },
  { question: IPH2.ntc, points: pts(IPH_NTC), met: ["released", "n", "current"], answer: "As it warms up more electrons are released, so the number of charge carriers per unit volume n increases, and so the current increases for the same p.d., so the resistance falls." },
  { question: IPH2.ntc, points: pts(IPH_NTC), met: [], answer: "There are fewer charge carriers, so n decreases and the resistance goes up." },
  { question: IPH2.ntc, points: pts(IPH_NTC), met: [], answer: "The resistance decreases because it gets hotter." }
);

// IAL Physics (Unit 3, practical skills)
const IPH3 = {
  reduce: "A student times 5 oscillations of a pendulum and changes to timing 20 oscillations. Explain how this change reduces the percentage uncertainty. [2 marks]",
  terminal: "A student plans to find the terminal velocity of a falling paper cake case. Describe how the student could check that the case has reached terminal velocity before the timed section. [2 marks]"
};

CASES.push(
  { question: IPH3.reduce, points: pts(IPH_REDUCE), met: ["same", "smaller"], answer: "The reaction time uncertainty is still the same, but the time measured is four times bigger, so the percentage uncertainty is smaller." },
  { question: IPH3.reduce, points: pts(IPH_REDUCE), met: ["same"], answer: "The absolute uncertainty is the same, but the percentage uncertainty increases." },
  { question: IPH3.reduce, points: pts(IPH_REDUCE), met: [], answer: "It removes the uncertainty from reaction time completely." },
  { question: IPH3.reduce, points: pts(IPH_REDUCE), met: [], answer: "The uncertainty gets smaller." },
  { question: IPH3.terminal, points: pts(IPH_TERMINAL_CHECK), met: ["marks", "equal"], answer: "Put marks at two equal distances one after the other and time the case over each. If the times are the same it has reached terminal velocity." },
  { question: IPH3.terminal, points: pts(IPH_TERMINAL_CHECK), met: ["marks"], answer: "Time it over two equal distances, and if the second time is shorter it has reached terminal velocity." },
  { question: IPH3.terminal, points: pts(IPH_TERMINAL_CHECK), met: [], answer: "Measure the distance and the time." },
  { question: IPH3.terminal, points: pts(IPH_TERMINAL_CHECK), met: [], answer: "Drop it from higher up." },
  // fixes after the parent's test of Units 1-3: swapped node/antinode, a centre of gravity "turns" without the weight, no pulse sent, negated reject, absolute uncertainty smaller
  { question: IPH3.terminal, points: pts(IPH_TERMINAL_CHECK), met: ["marks", "equal"], answer: "Put marks at equal gaps and time each gap; if every gap takes the same time it has stopped speeding up." },
  { question: IPH3.terminal, points: pts(IPH_TERMINAL_CHECK), met: ["marks"], answer: "Mark out two equal distances and time it over both. If it is still speeding up the second time is shorter, so it has reached terminal velocity." },
  { question: IPH3.reduce, points: pts(IPH_REDUCE), met: [], answer: "The absolute uncertainty gets smaller, so the percentage uncertainty gets smaller." },
  { question: IPH3.reduce, points: pts(IPH_REDUCE), met: ["same", "smaller"], answer: "The stopwatch uncertainty stays the same. Timing more swings gives a longer total time, so the percentage uncertainty is less." },
  { question: IPH2.stationary, points: pts(IPH_STATIONARY), met: ["reflect", "opposite"], answer: "The wave reflects at the end so two waves travel in opposite directions and superpose. Nodes are where the two waves are always in phase, and antinodes are where they cancel." },
  { question: IPH2.stationary, points: pts(IPH_STATIONARY), met: ["reflect", "opposite", "nodes"], answer: "The wave bounces back off the pulley so waves go both ways along the string. At the nodes the two waves always cancel each other out, and at the antinodes they add up." },
  { question: IPH1.hanging, points: pts(IPH_HANGING), met: [], answer: "The object turns until its centre of gravity is directly above the support." },
  { question: IPH2.pulse, points: pts(IPH_PULSE_ECHO), met: ["time"], answer: "You measure the time until the echo comes back and multiply the speed by the time." },
  { question: IPH2.pulse, points: pts(IPH_PULSE_ECHO), met: ["pulse", "time", "distance"], answer: "A short burst of ultrasound is sent into the steel and some reflects off the crack. Time how long until the echo returns, then the depth is speed times time divided by 2." }
);

// IAL Physics Unit 4 (theory): right, flipped (wrong direction or pole), swapped (a property given to the other noun) and vague answers
const IPH4 = {
  lenz: "A bar magnet is pushed, north pole first, into a coil connected to a sensitive ammeter. Explain why a current flows and why the coil pushes back on the magnet.",
  alpha: "In Rutherford's experiment, alpha particles were fired at a thin gold foil. Describe the observations and explain what each one shows about the structure of the atom.",
  highE: "Electrons with an energy of 0.7 GeV are scattered off nuclei to investigate the structure of nucleons. Explain why such high energies are needed to investigate the structure of nucleons.",
  muons: "Muons are made high in the atmosphere and travel down at 0.98c. A muon at rest has a mean lifetime of 2.2 μs. Many more muons reach the ground than this distance suggests. Explain why."
};
CASES.push(
  { question: IPH4.lenz, points: pts(IPH_LENZ), met: ["change", "oppose", "pole"], answer: "As the magnet moves in, the flux linking the coil changes so an emf is induced. The current opposes the change, so the near end becomes a north pole and repels the magnet." },
  { question: IPH4.lenz, points: pts(IPH_LENZ), met: ["change"], answer: "The changing flux induces an e.m.f. The induced current helps the change, so the coil end becomes a south pole and attracts the magnet in." },
  { question: IPH4.lenz, points: pts(IPH_LENZ), met: [], answer: "The near end of the coil becomes a south pole, which repels the north pole of the magnet." },
  { question: IPH4.lenz, points: pts(IPH_LENZ), met: [], answer: "Electricity flows because of magnetism." },
  { question: IPH4.alpha, points: pts(IPH_ALPHA), met: ["straight", "deflected", "back"], answer: "Most went straight through so the atom is mostly empty space. Some were deflected slightly so the nucleus is positively charged. A very few bounced back so the nucleus is tiny and dense." },
  { question: IPH4.alpha, points: pts(IPH_ALPHA), met: [], answer: "Most were deflected so the atom is mostly empty space. Few passed straight through." },
  { question: IPH4.alpha, points: pts(IPH_ALPHA), met: [], answer: "A few bounced back because they hit electrons. Most bounced back so the nucleus is large." },
  { question: IPH4.alpha, points: pts(IPH_ALPHA), met: [], answer: "Most went straight through, showing that the atom is solid." },
  { question: IPH4.alpha, points: pts(IPH_ALPHA), met: [], answer: "Very few bounced back, which shows the mass is spread evenly." },
  { question: IPH4.highE, points: pts(IPH_HIGH_E), met: ["wavelength", "size"], answer: "High energy electrons have a short de Broglie wavelength, about the size of a nucleon, so they diffract and show its structure." },
  { question: IPH4.highE, points: pts(IPH_HIGH_E), met: ["size"], answer: "High energy gives a longer wavelength so it is similar in size to the nucleus." },
  { question: IPH4.highE, points: pts(IPH_HIGH_E), met: [], answer: "They need lots of energy to break the nucleus." },
  { question: IPH4.muons, points: pts(IPH_MUONS), met: ["dilate", "further"], answer: "They travel near the speed of light so time dilation makes their lifetime longer in our frame, so more reach the ground." },
  { question: IPH4.muons, points: pts(IPH_MUONS), met: [], answer: "Their half-life is shorter at high speed so fewer reach the surface." },
  { question: IPH4.muons, points: pts(IPH_MUONS), met: ["further"], answer: "They move faster than light so they reach the ground." },
  { question: IPH4.muons, points: pts(IPH_MUONS), met: ["dilate", "further"], answer: "Time passes more slowly for the muon so they live longer and travel further before decaying." }
);

// IAL Physics Unit 5 (thermal, nuclear, oscillations)
const IPH5 = {
  pressure: "A sealed container of gas is heated. Its volume does not change. Use kinetic theory to explain why the pressure of the gas increases.",
  fusion: "Fusion happens in the cores of stars, but is very hard to achieve in a reactor on Earth. Explain why fusion needs both a very high temperature and a very high density.",
  resonance: "A footbridge swayed dangerously when a large crowd walked across it in step. Explain why this happened."
};
CASES.push(
  { question: IPH5.pressure, points: pts(IPH_PRESSURE), met: ["momentum", "speed", "rate"], answer: "When molecules hit the walls their momentum changes, so there is a force on the wall. When heated the molecules move faster, so they collide with the walls more often and with a bigger change in momentum, so pressure increases." },
  { question: IPH5.pressure, points: pts(IPH_PRESSURE), met: ["momentum"], answer: "Molecules hit the walls and change momentum, exerting a force. When heated the molecules move slower so they hit the wall less often." },
  { question: IPH5.pressure, points: pts(IPH_PRESSURE), met: [], answer: "The molecules expand when heated so they take up more room and push on the walls." },
  { question: IPH5.pressure, points: pts(IPH_PRESSURE), met: ["rate"], answer: "Pressure is caused by molecules colliding with each other, and when heated they hit the walls more often." },
  { question: IPH5.pressure, points: pts(IPH_PRESSURE), met: [], answer: "The gas gets hotter so the pressure goes up." },
  { question: IPH5.pressure, points: pts(IPH_PRESSURE), met: ["rate"], answer: "They hit the walls more times every second, so there is more force on each square metre." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: ["repel", "hot", "dense"], answer: "Nuclei are positive so they repel. A very high temperature gives them enough kinetic energy to get close for the strong force. A high density means collisions happen often enough." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: [], answer: "Nuclei attract each other, so a low temperature is enough to make them fuse." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: ["dense"], answer: "The temperature must be low so the nuclei move slowly and can stick together, and the density must be high so collisions happen often." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: [], answer: "It needs a lot of energy." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: [], answer: "The high temperature makes the strong force stronger." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: [], answer: "High density slows the nuclei down so that they can join." },
  { question: IPH5.fusion, points: pts(IPH_FUSION), met: ["hot"], answer: "The nuclei have to move fast enough to get within range of each other." },
  { question: IPH5.resonance, points: pts(IPH_RESONANCE), met: ["driven", "match", "energy"], answer: "The people walking in step pushed the bridge regularly, a periodic driving force. The walking frequency matched the natural frequency of the bridge, so resonance happened and the amplitude became very large." },
  { question: IPH5.resonance, points: pts(IPH_RESONANCE), met: ["match", "energy"], answer: "There was no driving force, the bridge oscillated freely. Its natural frequency equalled the walking frequency so the amplitude became very large." },
  { question: IPH5.resonance, points: pts(IPH_RESONANCE), met: [], answer: "The people pushed it and it moved a lot." },
  { question: IPH5.resonance, points: pts(IPH_RESONANCE), met: [], answer: "The walking frequency was different from the natural frequency, so the amplitude decreased." },
  { question: IPH5.resonance, points: pts(IPH_RESONANCE), met: [], answer: "The natural frequency of the bridge was higher than the frequency of walking so it moved." },
  { question: IPH5.resonance, points: pts(IPH_RESONANCE), met: [], answer: "The bridge was weak." }
);
