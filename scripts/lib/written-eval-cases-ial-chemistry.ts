import { generateQuestion, type Difficulty, type Template } from "@/features/content/template";
import type { WrittenPoint } from "@/features/marking/types";
import p1_fuels from "../../content/ial-chemistry/templates/p1/alkanes/fuels";
import p1_ez_isomerism from "../../content/ial-chemistry/templates/p1/alkenes/ez-isomerism";
import p1_polymers from "../../content/ial-chemistry/templates/p1/alkenes/polymers";
import p1_mass_spectrometer from "../../content/ial-chemistry/templates/p1/atomic-structure/mass-spectrometer";
import p1_particles from "../../content/ial-chemistry/templates/p1/atomic-structure/particles";
import p1_giant_covalent from "../../content/ial-chemistry/templates/p1/covalent-and-metallic-bonding/giant-covalent";
import p1_metallic from "../../content/ial-chemistry/templates/p1/covalent-and-metallic-bonding/metallic";
import p1_polarity from "../../content/ial-chemistry/templates/p1/covalent-and-metallic-bonding/polarity";
import p1_ionisation_equations from "../../content/ial-chemistry/templates/p1/electronic-structure/ionisation-equations";
import p1_ionisation_trends from "../../content/ial-chemistry/templates/p1/electronic-structure/ionisation-trends";
import p1_periodicity from "../../content/ial-chemistry/templates/p1/electronic-structure/periodicity";
import p1_moving_ions from "../../content/ial-chemistry/templates/p1/formulae-and-equations/moving-ions";
import p1_homologous_series from "../../content/ial-chemistry/templates/p1/introductory-organic/homologous-series";
import p1_ionic_radii from "../../content/ial-chemistry/templates/p1/ionic-bonding/ionic-radii";
import p1_lattice from "../../content/ial-chemistry/templates/p1/ionic-bonding/lattice";
import p1_polarisation from "../../content/ial-chemistry/templates/p1/ionic-bonding/polarisation";
import p1_compare_angles from "../../content/ial-chemistry/templates/p1/shapes-of-molecules/compare-angles";
import p1_shape_and_angle from "../../content/ial-chemistry/templates/p1/shapes-of-molecules/shape-and-angle";
import p2_calorimetry from "../../content/ial-chemistry/templates/p2/enthalpy-changes/calorimetry";
import p2_combustion_trends from "../../content/ial-chemistry/templates/p2/enthalpy-changes/combustion-trends";
import p2_industrial from "../../content/ial-chemistry/templates/p2/equilibria-introduction/industrial";
import p2_le_chatelier from "../../content/ial-chemistry/templates/p2/equilibria-introduction/le-chatelier";
import p2_sulfuric_acid from "../../content/ial-chemistry/templates/p2/group-7/sulfuric-acid";
import p2_trends_displacement from "../../content/ial-chemistry/templates/p2/group-7/trends-displacement";
import p2_flame_tests from "../../content/ial-chemistry/templates/p2/groups-1-and-2/flame-tests";
import p2_group2_trends from "../../content/ial-chemistry/templates/p2/groups-1-and-2/group2-trends";
import p2_thermal_stability from "../../content/ial-chemistry/templates/p2/groups-1-and-2/thermal-stability";
import p2_bond_enthalpies from "../../content/ial-chemistry/templates/p2/hess-law-and-bond-enthalpies/bond-enthalpies";
import p2_boiling_temperatures from "../../content/ial-chemistry/templates/p2/intermolecular-forces/boiling-temperatures";
import p2_solubility from "../../content/ial-chemistry/templates/p2/intermolecular-forces/solubility";
import p2_distributions_catalysts from "../../content/ial-chemistry/templates/p2/kinetics-introduction/distributions-catalysts";
import p2_disproportionation from "../../content/ial-chemistry/templates/p2/redox/disproportionation";

import p4_optical_activity from "../../content/ial-chemistry/templates/p4/chirality/optical-activity";
import p4_solution_hydration from "../../content/ial-chemistry/templates/p4/lattice-energy/solution-hydration";
import p4_theoretical_trends from "../../content/ial-chemistry/templates/p4/lattice-energy/theoretical-trends";
import p4_buffers from "../../content/ial-chemistry/templates/p4/titration-curves-and-buffers/buffers";
import p5_benzene_structure from "../../content/ial-chemistry/templates/p5/arenes/benzene-structure";
import p5_phenol from "../../content/ial-chemistry/templates/p5/arenes/phenol";
import p5_amino_acids from "../../content/ial-chemistry/templates/p5/organic-nitrogen/amino-acids";
import p5_colour from "../../content/ial-chemistry/templates/p5/transition-metal-complexes/colour";
import p1_hazard_risk from "../../content/ial-chemistry/templates/p1/introductory-organic/hazard-risk";
/**
 * IAL Chemistry eval cases. Each takes its question and points live from the template (a fixed seed,
 * difficulty and part), so the cases always test the points students are marked on. Wrong answers
 * that use the right words (a flipped direction, two species swapped, a vague claim) and full-mark
 * answers that mention the wrong idea only as a contrast.
 */
function live(template: Template<unknown>, difficulty: Difficulty, seed: number, partId: string): { question: string; points: WrittenPoint[] } {
  const q = generateQuestion(template, { seed, difficulty });
  const part = q.content.parts.find((p) => p.id === partId);
  const box = part?.boxes.find((b) => b.answer.type === "written");
  if (!part || !box || box.answer.type !== "written") throw new Error(`${template.id} ${difficulty} ${seed}: no written part ${partId}`);
  return { question: [q.content.stem, part.stem].filter(Boolean).join("\n"), points: box.answer.points };
}

export const IAL_CHEMISTRY_CASES: Array<{ question: string; points: WrittenPoint[]; answer: string; met: string[] }> = [
  { ...live(p1_fuels, "hard", 1, "a"), met: ["absorbed", "energy"], answer: "The sugar cane took in carbon dioxide while growing, but tractors and distilling the ethanol use fossil fuels which add extra carbon dioxide." },
  { ...live(p1_fuels, "hard", 1, "a"), met: [], answer: "Burning bioethanol releases more carbon than petrol does because it is a bigger molecule." },
  { ...live(p1_ez_isomerism, "medium", 1, "a"), met: ["rotation", "same"], answer: "The double bond stops the ends turning, but both carbons only have hydrogens on them so swapping them round makes no difference." },
  { ...live(p1_ez_isomerism, "medium", 1, "a"), met: [], answer: "Ethene can rotate freely about its double bond." },
  { ...live(p1_polymers, "hard", 1, "b"), met: ["landfill", "burn"], answer: "They sit in landfill for centuries because they are not biodegradable, and burning them gives off poisonous fumes." },
  { ...live(p1_polymers, "hard", 1, "b"), met: [], answer: "They are biodegradable and rot away quickly in the ground, and burning them releases only water." },
  { ...live(p1_polymers, "hard", 1, "b"), met: [], answer: "They take a lot of energy to make and are expensive, and they go to landfill." },
  { ...live(p1_mass_spectrometer, "medium", 1, "b"), met: [], answer: "It has a larger mass so it is deflected more." },
  { ...live(p1_particles, "hard", 1, "b"), met: ["same", "diff"], answer: "Both have three protons, but one has an extra neutron." },
  { ...live(p1_particles, "hard", 1, "b"), met: [], answer: "They have the same number of neutrons but different numbers of protons." },
  { ...live(p1_giant_covalent, "medium", 1, "a"), met: [], answer: "Silicon dioxide is made of small molecules with strong forces between the molecules." },
  { ...live(p1_giant_covalent, "hard", 1, "a"), met: ["deloc", "move", "slide"], answer: "One electron per carbon is left over and is free to travel along the sheets as a current. The sheets are only weakly held so they rub off." },
  { ...live(p1_giant_covalent, "hard", 1, "a"), met: [], answer: "Graphite has ions that move and carry the charge, and its layers are held by strong covalent bonds so they cannot slide." },
  { ...live(p1_metallic, "hard", 7, "a"), met: [], answer: "Magnesium has a smaller charge than sodium so its electrons are held less strongly." },
  { ...live(p1_polarity, "hard", 2, "a"), met: ["en", "shape", "cancel"], answer: "Fluorine pulls the shared electrons more than carbon, but the molecule is symmetrical so the dipoles cancel." },
  { ...live(p1_polarity, "hard", 2, "a"), met: [], answer: "Carbon is more electronegative than fluorine, and the molecule is not symmetrical so the dipoles do not cancel." },
  { ...live(p1_ionisation_equations, "medium", 1, "a"), met: ["mole", "gas"], answer: "The energy needed to take one mole of electrons from one mole of gaseous atoms to make one mole of gaseous 1+ ions." },
  { ...live(p1_ionisation_equations, "medium", 1, "a"), met: [], answer: "The energy released when an atom in its solid state gains an electron." },
  { ...live(p1_ionisation_trends, "medium", 1, "a"), met: [], answer: "Going down the group the outer electron is closer to the nucleus and there is less shielding, so it is held more strongly." },
  { ...live(p1_ionisation_trends, "hard", 7, "b"), met: [], answer: "Oxygen has more protons so its electrons are attracted more and more energy is needed." },
  { ...live(p1_periodicity, "hard", 1, "a"), met: [], answer: "Silicon has weak intermolecular forces and phosphorus has a giant structure with strong covalent bonds." },
  { ...live(p1_moving_ions, "hard", 1, "a"), met: ["paper", "dc", "move"], answer: "Put a crystal on damp filter paper, clip wires from a battery to each end, and watch the blue colour creep to the negative side and yellow to the positive side." },
  { ...live(p1_ionic_radii, "medium", 2, "b"), met: ["same", "protons"], answer: "They are isoelectronic, but aluminium has 13 protons pulling on them and nitrogen only 7." },
  { ...live(p1_ionic_radii, "medium", 2, "b"), met: [], answer: "Aluminium has fewer protons than nitrogen so its electrons are held more loosely." },
  { ...live(p1_ionic_radii, "hard", 6, "a"), met: [], answer: "The sodium ion is bigger than the potassium ion so the attraction is weaker." },
  { ...live(p1_lattice, "medium", 1, "a"), met: [], answer: "In the solid the electrons are fixed, but when molten the electrons are free to move." },
  { ...live(p1_lattice, "hard", 1, "a"), met: ["shift", "repel", "metal"], answer: "Hitting the salt pushes a layer across so like charges line up and push apart. In sodium the sea of electrons keeps holding the ions as they slide." },
  { ...live(p1_polarisation, "medium", 1, "b"), met: [], answer: "Al3+ is a large ion with a low charge density so it hardly distorts the anion." },
  { ...live(p1_compare_angles, "medium", 20, "c"), met: ["small", "big", "lone"], answer: "Water has two lone pairs and ammonia one, and lone pairs push harder than bonding pairs." },
  { ...live(p1_compare_angles, "medium", 20, "c"), met: [], answer: "Water has one lone pair and ammonia has two lone pairs, and bond pairs repel more than lone pairs." },
  { ...live(p1_shape_and_angle, "hard", 4, "d"), met: ["pairs", "repel"], answer: "The five bonding pairs push each other away until they are as far apart as they can get." },
  { ...live(p1_shape_and_angle, "hard", 4, "d"), met: [], answer: "Phosphorus has a lone pair which attracts the chlorine atoms." },
  { ...live(p2_calorimetry, "easy", 1, "b"), met: ["loss"], answer: "Some of the heat warmed up the air instead of the water." },
  { ...live(p2_calorimetry, "easy", 1, "b"), met: [], answer: "The water absorbed too much heat, so the value was too big." },
  { ...live(p2_combustion_trends, "hard", 1, "c"), met: ["ch2", "bonds"], answer: "Every step along adds a CH2, so you break and make the same extra bonds each time." },
  { ...live(p2_combustion_trends, "hard", 1, "c"), met: [], answer: "Each alkane has one more hydrogen atom, so it is heavier and burns faster." },
  { ...live(p2_industrial, "medium", 1, "b"), met: ["cost", "safety"], answer: "You would need thick-walled reactors which cost a lot, and they could burst." },
  { ...live(p2_industrial, "medium", 1, "b"), met: [], answer: "A higher pressure would lower the yield of ammonia and slow the reaction down." },
  { ...live(p2_industrial, "hard", 1, "a"), met: ["yield", "rate", "catalyst", "recycle"], answer: "A cooler reactor would give more ammonia as it is exothermic, but it would be far too slow, so 450 is a compromise. Iron speeds it up without changing the yield, and leftover gases go round again." },
  { ...live(p2_industrial, "hard", 1, "a"), met: [], answer: "A lower temperature would give a lower yield, and the catalyst increases the yield of ammonia." },
  { ...live(p2_industrial, "hard", 1, "a"), met: [], answer: "The catalyst shifts the equilibrium to the right. Leftover gases are released into the air." },
  { ...live(p2_le_chatelier, "medium", 6, "b"), met: ["kind"], answer: "The forward reaction is exothermic, so heating it moves the equilibrium to make more ammonia." },
  { ...live(p2_le_chatelier, "medium", 2, "b"), met: [], answer: "The forward reaction is exothermic so the equilibrium moves to give out heat." },
  { ...live(p2_sulfuric_acid, "hard", 1, "a"), met: ["iodide", "h2s", "so2", "chloride"], answer: "Iodide is the best reducing agent as it takes sulfur all the way to hydrogen sulfide. Bromide only gets to sulfur dioxide. Chloride does not reduce it at all." },
  { ...live(p2_sulfuric_acid, "hard", 1, "a"), met: [], answer: "Chloride is the strongest reducing agent and iodide is the weakest, because iodide does not reduce sulfuric acid." },
  { ...live(p2_trends_displacement, "hard", 1, "a"), met: ["size", "closer", "attract"], answer: "Bromine has one less shell, so the shared electrons are nearer the nucleus and pulled in harder." },
  { ...live(p2_trends_displacement, "hard", 1, "a"), met: [], answer: "Bromine is a bigger atom than iodine with more shells, so the bonding electrons are further away and less strongly attracted." },
  { ...live(p2_flame_tests, "hard", 1, "a"), met: ["excite", "fall", "light"], answer: "The heat promotes electrons to a higher level, then they drop back and give out light of a certain colour." },
  { ...live(p2_flame_tests, "hard", 1, "a"), met: [], answer: "Electrons fall to a lower level when heated and absorb light as they go back up." },
  { ...live(p2_group2_trends, "hard", 1, "b"), met: ["insoluble", "layer"], answer: "The barium sulfate made does not dissolve, so it coats the metal and the acid cannot get to it." },
  { ...live(p2_group2_trends, "hard", 1, "b"), met: [], answer: "Barium sulfate is soluble so it dissolves off the surface and uses up all the acid." },
  { ...live(p2_thermal_stability, "medium", 10, "a"), met: ["size", "polarise", "weaken"], answer: "Calcium ions are smaller so more charge dense. They distort the nitrate ion more, which weakens the N-O bond." },
  { ...live(p2_thermal_stability, "medium", 10, "a"), met: [], answer: "Calcium ions are bigger than barium ions so they polarise the nitrate less and the N-O bonds are stronger." },
  { ...live(p2_bond_enthalpies, "hard", 3, "b"), met: ["mean"], answer: "They are average values taken from lots of different molecules, not these exact ones." },
  { ...live(p2_bond_enthalpies, "hard", 3, "b"), met: [], answer: "Bond enthalpies are exact values but Hess cycles are only estimates." },
  { ...live(p2_boiling_temperatures, "medium", 1, "b"), met: ["electrons", "london", "energy"], answer: "Bigger alkanes have more electrons, so stronger London forces, and it takes more energy to pull the molecules apart." },
  { ...live(p2_boiling_temperatures, "medium", 1, "b"), met: [], answer: "Longer alkanes have more covalent bonds, and these strong covalent bonds need more energy to break when boiling." },
  { ...live(p2_boiling_temperatures, "hard", 7, "a"), met: ["hbond", "stronger", "energy"], answer: "Ethanol molecules hydrogen bond to each other, which is a stronger force than those in methoxymethane, so separating them takes more energy." },
  { ...live(p2_boiling_temperatures, "hard", 7, "a"), met: [], answer: "Methoxymethane has hydrogen bonds, and ethanol has only weak London forces, which are stronger." },
  { ...live(p2_solubility, "medium", 1, "a"), met: ["hbond", "oh"], answer: "Its OH group can hydrogen bond to the water molecules." },
  { ...live(p2_solubility, "medium", 1, "a"), met: [], answer: "It cannot form hydrogen bonds with water because it is non-polar." },
  { ...live(p2_solubility, "hard", 1, "a"), met: [], answer: "It forms strong hydrogen bonds with water because the C-Br bond is polar." },
  { ...live(p2_distributions_catalysts, "medium", 1, "a"), met: ["ea", "coll"], answer: "At the higher temperature a bigger share of molecules have at least the activation energy, so there are more successful collisions each second." },
  { ...live(p2_distributions_catalysts, "medium", 1, "a"), met: [], answer: "Heating lowers the activation energy, so fewer molecules have enough energy and collisions are less successful." },
  { ...live(p2_distributions_catalysts, "hard", 1, "a"), met: ["route", "more"], answer: "It gives another pathway that needs less activation energy, so more of the molecules can react when they collide." },
  { ...live(p2_distributions_catalysts, "hard", 1, "a"), met: [], answer: "A catalyst gives the molecules more energy and raises the activation energy." },
  { ...live(p2_disproportionation, "medium", 1, "c"), met: ["both"], answer: "Chlorine goes from 0 up to +1 and also down to -1, so it is oxidised and reduced at once." },
  { ...live(p2_disproportionation, "medium", 1, "c"), met: [], answer: "Chlorine is oxidised and oxygen is reduced, so two different elements change." },
  { ...live(p1_ionisation_trends, "medium", 1, "a"), met: [], answer: "There is less shielding, so the electron is harder to remove." },
  { ...live(p1_ionisation_trends, "medium", 1, "a"), met: ["shells", "shield", "pull"], answer: "The outer electron is in a shell further from the nucleus. There is more shielding from the inner electrons, so the attraction to the nucleus is weaker, even though there are more protons." },
  { ...live(p1_ionisation_trends, "hard", 4, "b"), met: ["sub"], answer: "The 3p electron has less shielding and is closer to the nucleus." },
  { ...live(p1_homologous_series, "medium", 1, "b"), met: [], answer: "They have the same boiling point and different chemical properties." },
  { ...live(p1_homologous_series, "medium", 1, "b"), met: ["general", "group", "ch2"], answer: "They have the same general formula and the same functional group, so they react in the same way. Each member differs from the next by CH2." },
  { ...live(p1_giant_covalent, "medium", 2, "a"), met: [], answer: "The bonds are weak so little energy is needed to break them." },
  { ...live(p1_giant_covalent, "medium", 2, "a"), met: ["four", "giant", "energy"], answer: "Each carbon atom is covalently bonded to four other carbon atoms in a giant lattice. A lot of energy is needed to break these strong covalent bonds." },
  { ...live(p1_giant_covalent, "medium", 1, "a"), met: [], answer: "There are weak bonds between the molecules, so little energy is needed to break them." },
  { ...live(p1_periodicity, "hard", 1, "a"), met: [], answer: "Silicon has weak bonds between molecules that break easily." },
  { ...live(p1_periodicity, "hard", 1, "a"), met: ["giant", "bonds", "weak"], answer: "Silicon has a giant covalent lattice, so melting it breaks many strong covalent bonds. Phosphorus is simple molecular, with only weak London forces between its P4 molecules, not covalent bonds." },
  { ...live(p1_ionisation_trends, "hard", 1, "b"), met: [], answer: "Phosphorus has a pair of electrons in the same orbital, which repel." },
  { ...live(p1_ionisation_trends, "hard", 1, "b"), met: ["pair", "repel", "easier"], answer: "In sulfur the 3p electron removed is paired with another in the same orbital, whereas phosphorus has no paired 3p electrons. The paired electrons repel each other, so less energy is needed to remove one." },
  { ...live(p1_metallic, "easy", 1, "a"), met: ["ions", "deloc", "attract"], answer: "Positive ions in a sea of delocalised electrons, held by electrostatic attraction between the positive ions and the electrons, unlike ionic bonding where there are negative ions." },
  { ...live(p1_lattice, "medium", 1, "a"), met: ["solid", "molten"], answer: "In the solid the ions are fixed and cannot move, but when molten the ions, not electrons, are free to move and carry charge." },
  { ...live(p1_polymers, "hard", 1, "b"), met: ["landfill", "burn"], answer: "They are not biodegradable, so they stay in landfill for hundreds of years. Burning them gives off toxic gases such as carbon monoxide." },
  { ...live(p1_polarisation, "medium", 1, "b"), met: ["cation", "anion"], answer: "Al3+ is a very small ion with a 3+ charge, so it has a high charge density. It strongly distorts the electron cloud of the anion, unlike a large 1+ ion, which hardly distorts it at all." },
  { ...live(p1_compare_angles, "medium", 20, "c"), met: ["small", "big", "lone"], answer: "Water has two lone pairs and ammonia has one lone pair. Lone pairs repel more than bond pairs, so the bonds in water are pushed closer together." },
  { ...live(p1_compare_angles, "medium", 20, "c"), met: ["lone"], answer: "Both have lone pairs. Lone pairs repel more than bond pairs, so the angle is smaller." },
  { ...live(p2_industrial, "hard", 1, "a"), met: ["yield", "rate", "catalyst", "recycle"], answer: "A lower temperature would give a higher equilibrium yield because the forward reaction is exothermic. But the rate would be too slow at a low temperature, so a compromise temperature is used. The catalyst increases the rate; it does not increase the yield. Unreacted gases are recycled." },
  { ...live(p2_sulfuric_acid, "hard", 1, "a"), met: ["iodide", "h2s", "so2", "chloride"], answer: "Iodide ions are the strongest reducing agent and reduce sulfur all the way to −2 in H2S. Bromide reduces it only to +4, in SO2. Chloride ions do not reduce the acid, so only HCl forms." },
  { ...live(p2_trends_displacement, "hard", 1, "a"), met: ["size", "closer", "attract"], answer: "A bromine atom is smaller, with fewer shells. The bonding pair is closer to the nucleus and less shielded. So the bonding pair is attracted more strongly than in iodine." },
  { ...live(p2_flame_tests, "hard", 1, "a"), met: ["excite", "fall", "light"], answer: "Heat excites electrons to higher energy levels. They then fall back to lower levels and give out the energy as light of a particular colour." },
  { ...live(p2_group2_trends, "hard", 1, "b"), met: ["insoluble", "layer"], answer: "Barium sulfate forms and it is insoluble. It coats the barium and stops the acid reaching the metal." },
  { ...live(p2_thermal_stability, "medium", 10, "a"), met: ["size", "polarise", "weaken"], answer: "The calcium ion is smaller than the strontium ion with the same charge, so it has a higher charge density. It polarises the nitrate ion more than strontium does. This weakens the N–O bonds, so it decomposes at a lower temperature." },
  { ...live(p2_boiling_temperatures, "medium", 1, "b"), met: ["electrons", "london", "energy"], answer: "Longer alkanes have more electrons, so the London forces between the molecules are stronger. More energy is needed to overcome them. No covalent bonds are broken when an alkane boils." },
  { ...live(p2_boiling_temperatures, "hard", 7, "a"), met: ["hbond", "stronger", "energy"], answer: "Ethanol molecules form hydrogen bonds with each other. Hydrogen bonds are stronger than the London forces between methoxymethane molecules. So more energy is needed to separate the ethanol molecules." },
  { ...live(p2_solubility, "hard", 1, "a"), met: ["cannot", "water"], answer: "1-bromobutane cannot form hydrogen bonds with water. The hydrogen bonds between water molecules are stronger than its attractions to water, so too much energy is needed to break them." },
  { ...live(p2_distributions_catalysts, "hard", 1, "a"), met: ["route", "more"], answer: "A catalyst provides an alternative route with a lower activation energy. It does not give the molecules more energy. More molecules now have energy at least equal to the activation energy, so there are more successful collisions." },
  { ...live(p2_distributions_catalysts, "medium", 1, "a"), met: [], answer: "Raising the temperature raises the activation energy, so more energy is needed to react." },
  { ...live(p1_metallic, "hard", 1, "a"), met: [], answer: "Calcium ions are smaller than magnesium ions." },
  { ...live(p1_metallic, "hard", 1, "a"), met: ["ion", "attract"], answer: "Magnesium ions are smaller than calcium ions, which are larger. So the attraction between the positive ions and the delocalised electrons is stronger and needs more energy to overcome." },
  { ...live(p1_metallic, "hard", 4, "a"), met: [], answer: "Sodium ions have a larger charge than aluminium ions." },
  { ...live(p1_periodicity, "hard", 1, "a"), met: [], answer: "Phosphorus has a giant covalent lattice." },
  { ...live(p1_polarisation, "hard", 1, "b"), met: [], answer: "Al3+ is large and has a low charge density." },
  { ...live(p1_polarisation, "hard", 1, "b"), met: ["cation", "anion"], answer: "Al3+ is small and highly charged, unlike Na+ which is large. The iodide ion is large, so its electron cloud is easily distorted." },
  { ...live(p2_industrial, "hard", 1, "a"), met: [], answer: "At a high temperature the rate would be too slow." },
  { ...live(p2_sulfuric_acid, "hard", 1, "a"), met: [], answer: "Iodide ions are the strongest oxidising agent." },
  { ...live(p2_trends_displacement, "hard", 1, "a"), met: [], answer: "An iodine atom is smaller than a bromine atom, with fewer shells." },
  { ...live(p2_trends_displacement, "hard", 1, "a"), met: ["size"], answer: "A bromine atom is smaller than an iodine atom, with fewer shells." },
  { ...live(p2_flame_tests, "hard", 1, "a"), met: ["excite"], answer: "Heat excites electrons to higher energy levels. Then they fall back to higher energy levels." },
  { ...live(p2_thermal_stability, "medium", 10, "a"), met: [], answer: "It polarises the calcium ion more." },
  { ...live(p2_boiling_temperatures, "hard", 7, "a"), met: [], answer: "Methoxymethane molecules form hydrogen bonds with each other." },
  { ...live(p4_solution_hydration, "hard", 1, "b"), met: [], answer: "K+ is smaller and has a higher charge density. So it attracts the water molecules less strongly." },
  { ...live(p4_solution_hydration, "hard", 1, "b"), met: [], answer: "The potassium ion is smaller, so it attracts water molecules more strongly." },
  { ...live(p4_solution_hydration, "hard", 1, "b"), met: ["density", "attract"], answer: "Li+ is smaller than K+, so it has a higher charge density. It attracts the lone pairs on the water molecules more strongly." },
  { ...live(p4_theoretical_trends, "hard", 1, "a"), met: [], answer: "The iodide ion polarises the lithium ion, distorting its electron cloud." },
  { ...live(p4_theoretical_trends, "hard", 1, "a"), met: ["polarise", "covalent"], answer: "The small Li+ ion distorts the electron cloud of the large iodide ion. So the bonding has some covalent character, and the ionic model underestimates the lattice energy." },
  { ...live(p4_buffers, "hard", 5, "a"), met: [], answer: "Added hydrogen ions react with the benzoic acid, and added hydroxide ions react with the benzoate ions." },
  { ...live(p4_buffers, "hard", 5, "a"), met: ["acid", "base", "ratio"], answer: "Added H+ ions react with the benzoate ions to form benzoic acid. Added OH- ions react with benzoic acid to form benzoate and water. There are large amounts of both, so the ratio [HA]/[A-] hardly changes." },
  { ...live(p5_benzene_structure, "hard", 1, "b"), met: ["expect"], answer: "Three C=C double bonds would give three times the cyclohexene value. The actual value is more exothermic, so benzene is less stable than expected." },
  { ...live(p5_benzene_structure, "hard", 1, "b"), met: ["expect"], answer: "Three double bonds would give three times the cyclohexene value. The actual value is less exothermic, so cyclohexene is more stable than expected." },
  { ...live(p5_benzene_structure, "hard", 1, "b"), met: ["expect", "less", "deloc"], answer: "A Kekulé structure with three C=C bonds would give three times −120 kJ mol⁻¹. The actual value for benzene is less exothermic, so benzene is more stable than expected. This is because its p electrons are delocalised in a ring above and below the plane." },
  { ...live(p5_phenol, "medium", 1, "a"), met: [], answer: "The electron density of the ring decreases, so the ring polarises bromine less." },
  { ...live(p5_phenol, "medium", 1, "a"), met: ["lone", "dense", "polarise"], answer: "A lone pair on the oxygen is delocalised into the ring, so the electron density of the ring increases. The ring polarises bromine more, so no halogen carrier is needed, unlike benzene." },
  { ...live(p5_amino_acids, "medium", 1, "b"), met: ["ionic"], answer: "Amino acids exist as zwitterions, but the attractions between them are weak and need little energy to break." },
  { ...live(p5_amino_acids, "medium", 1, "b"), met: ["ionic", "strong"], answer: "Valine exists as zwitterions, so there are strong ionic attractions between the molecules, which need a lot of energy to break. No covalent bonds are broken." },
  { ...live(p5_colour, "medium", 1, "a"), met: ["split"], answer: "The ligands split the d orbitals into two energy levels. Light of the colour we see is absorbed." },
  { ...live(p5_colour, "medium", 1, "a"), met: ["split", "absorb", "transmit"], answer: "The water ligands split the d orbitals into two levels. An electron absorbs a particular frequency of visible light and is promoted to the higher level. The rest of the light passes through, so we see the complementary colour." },
  { ...live(p4_optical_activity, "hard", 1, "b"), met: [], answer: "The C=O group is not planar, so the nucleophile attacks from one side only and one enantiomer forms." },
  { ...live(p4_optical_activity, "hard", 1, "b"), met: ["planar", "sides"], answer: "The C=O group is planar, so the hydride ion attacks equally from either side. A racemic mixture forms, with equal amounts of each enantiomer, so it does not rotate the light." },
  // Fresh answers from the peer review of Units 1-2 (2026-12-23), on live points.
  { ...live(p1_fuels, "hard", 1, "a"), met: [], answer: "Bioethanol is carbon neutral because the plants release carbon dioxide as they grow." },
  { ...live(p1_fuels, "hard", 1, "a"), met: ["energy"], answer: "Growing and transporting the crop burns diesel, which gives out more carbon dioxide." },
  { ...live(p1_ez_isomerism, "medium", 1, "a"), met: [], answer: "Propene has two different groups on both carbons of the double bond." },
  { ...live(p1_polymers, "hard", 7, "b"), met: [], answer: "They dissolve in water in landfill, and burning them absorbs carbon dioxide." },
  { ...live(p1_polymers, "hard", 7, "b"), met: ["burn"], answer: "When burnt they make toxic gases like hydrogen chloride." },
  { ...live(p1_mass_spectrometer, "easy", 1, "b"), met: ["collide"], answer: "So the ions do not bump into air particles on the way." },
  { ...live(p1_mass_spectrometer, "easy", 1, "b"), met: [], answer: "So that the air can ionise the sample more easily." },
  { ...live(p1_mass_spectrometer, "medium", 8, "b"), met: [], answer: "They have the same mass but a different charge." },
  { ...live(p1_giant_covalent, "medium", 2, "a"), met: [], answer: "Each carbon makes three bonds and there are weak forces between the layers." },
  { ...live(p1_giant_covalent, "medium", 1, "a"), met: [], answer: "Silicon dioxide has strong ionic bonds in a giant lattice of ions." },
  { ...live(p1_metallic, "easy", 4, "a"), met: [], answer: "Negative ions attracted to positive electrons in a lattice." },
  { ...live(p1_metallic, "easy", 4, "a"), met: ["ions", "deloc", "attract"], answer: "Cations sit in a regular pattern with electrons free to roam between them, and the two are pulled together by opposite charges." },
  { ...live(p1_metallic, "medium", 16, "a"), met: [], answer: "The positive ions move through the metal and carry the charge." },
  { ...live(p1_metallic, "hard", 7, "a"), met: [], answer: "Sodium ions have a larger charge so the attraction is stronger in sodium." },
  { ...live(p1_metallic, "hard", 14, "a"), met: [], answer: "Lithium ions are larger than sodium ions so the attraction is weaker." },
  { ...live(p1_polarity, "hard", 24, "a"), met: [], answer: "Sulfur attracts the electrons more than fluorine and the dipoles add up." },
  { ...live(p1_ionisation_equations, "medium", 1, "a"), met: ["mole"], answer: "The energy to remove one electron from each atom in a mole of atoms." },
  { ...live(p1_ionisation_equations, "medium", 1, "a"), met: [], answer: "The energy given out when a gaseous atom gains one electron." },
  { ...live(p1_ionisation_trends, "medium", 3, "a"), met: [], answer: "The nuclear charge decreases and the shielding increases so the electron is easier to remove." },
  { ...live(p1_ionisation_trends, "medium", 3, "a"), met: ["charge", "shield", "pull"], answer: "Each element has another proton while the inner shells stay the same, so the outside electrons are gripped more tightly." },
  { ...live(p1_ionisation_trends, "medium", 1, "a"), met: ["shells", "shield", "pull"], answer: "There are more shells, so more shielding and more distance, and the nucleus has a weaker hold." },
  { ...live(p1_ionisation_trends, "hard", 7, "b"), met: [], answer: "Nitrogen has a pair of electrons in one p orbital that repel, so it is easier to remove one." },
  { ...live(p1_ionisation_trends, "hard", 2, "b"), met: [], answer: "Boron loses its electron from the 2s sub-shell, which is lower in energy than 2p." },
  { ...live(p1_periodicity, "hard", 1, "a"), met: [], answer: "Phosphorus has stronger London forces than silicon." },
  { ...live(p1_moving_ions, "hard", 7, "a"), met: [], answer: "Dissolve the salt in water and filter it, then evaporate the water to get crystals." },
  { ...live(p1_hazard_risk, "medium", 7, "a"), met: ["flame"], answer: "Warm it in a water bath instead of over a Bunsen." },
  { ...live(p1_hazard_risk, "medium", 7, "a"), met: [], answer: "Heat it directly with a Bunsen burner and wear a lab coat." },
  { ...live(p1_homologous_series, "medium", 1, "b"), met: ["general", "ch2"], answer: "They fit the same general formula and each one has an extra CH2." },
  { ...live(p1_homologous_series, "medium", 1, "b"), met: [], answer: "They have the same molecular formula and different functional groups." },
  { ...live(p1_ionic_radii, "medium", 1, "b"), met: [], answer: "The nitride ion has more protons so it is bigger." },
  { ...live(p1_ionic_radii, "hard", 19, "a"), met: [], answer: "Sodium fluoride has a higher charge on its ions, so its attraction is stronger." },
  { ...live(p1_ionic_radii, "hard", 19, "a"), met: ["size", "attract"], answer: "Mg is 2+ and O is 2-, against 1+ and 1- in NaF, so they attract much more strongly." },
  { ...live(p1_lattice, "easy", 7, "a"), met: [], answer: "A shared pair of electrons between two atoms." },
  { ...live(p1_lattice, "easy", 7, "a"), met: [], answer: "The attraction between ions with the same charge." },
  { ...live(p1_lattice, "medium", 7, "a"), met: ["solid", "molten"], answer: "The ions are locked in a lattice when solid, but melting lets them move about and carry charge." },
  { ...live(p1_lattice, "hard", 7, "a"), met: [], answer: "Sodium chloride has delocalised electrons that let its layers slide, but in sodium the ions repel." },
  { ...live(p1_polarisation, "medium", 5, "b"), met: ["cation", "anion"], answer: "Mg2+ is tiny for its double charge, so it pulls the anion's electrons out of shape." },
  { ...live(p1_polarisation, "medium", 5, "b"), met: [], answer: "Mg2+ has a low charge and a large radius, so it is easily polarised by the anion." },
  { ...live(p1_polarisation, "hard", 1, "b"), met: [], answer: "The iodide ion is small so it is hard to distort, and Al3+ has a low charge density." },
  { ...live(p1_compare_angles, "medium", 15, "c"), met: [], answer: "CH4 has two lone pairs and H2O has none, so water is squeezed." },
  { ...live(p1_shape_and_angle, "medium", 11, "d"), met: [], answer: "Bond pairs repel more than lone pairs, and N has three lone pairs." },
  { ...live(p1_shape_and_angle, "hard", 16, "d"), met: [], answer: "There are 2 bond pairs and 4 lone pairs which attract each other." },
  { ...live(p1_shape_and_angle, "hard", 2, "d"), met: ["pairs", "repel"], answer: "Six pairs of bonding electrons spread out as evenly as they can because they repel." },
  { ...live(p2_calorimetry, "easy", 1, "b"), met: [], answer: "More heat went into the water than was released." },
  { ...live(p2_calorimetry, "easy", 1, "b"), met: ["loss"], answer: "Some of the fuel did not burn completely." },
  { ...live(p2_industrial, "medium", 7, "b"), met: [], answer: "High pressure is cheap and safe but it lowers the rate." },
  { ...live(p2_industrial, "hard", 7, "a"), met: [], answer: "A higher temperature gives a higher yield as the reaction is exothermic, and it slows the rate." },
  { ...live(p2_industrial, "hard", 7, "a"), met: ["catalyst"], answer: "Iron makes the reaction faster but does not alter how much ammonia you get at equilibrium." },
  { ...live(p2_le_chatelier, "medium", 17, "b"), met: [], answer: "It absorbs heat because the forward reaction is exothermic." },
  { ...live(p2_sulfuric_acid, "hard", 1, "a"), met: [], answer: "Bromide is the strongest, reducing sulfur to hydrogen sulfide, and iodide only makes sulfur dioxide." },
  { ...live(p2_trends_displacement, "hard", 4, "a"), met: [], answer: "Fluorine has more shells and more shielding, so its nucleus attracts the pair less." },
  { ...live(p2_trends_displacement, "hard", 9, "a"), met: [], answer: "Chlorine has a larger nuclear charge than bromine so it attracts electrons more." },
  { ...live(p2_flame_tests, "hard", 1, "a"), met: ["excite"], answer: "Electrons gain energy and move up a level, giving out light as they go up." }, // "gain energy and move up a level" is the excitation mark; the light is wrongly given out going up
  { ...live(p2_group2_trends, "hard", 2, "b"), met: [], answer: "The acid runs out because the metal is so reactive." },
  { ...live(p2_thermal_stability, "medium", 11, "a"), met: [], answer: "The bigger ion has a higher charge density, so it strengthens the bonds in the nitrate." },
  { ...live(p2_thermal_stability, "medium", 5, "a"), met: ["size", "polarise", "weaken"], answer: "Be2+ is much smaller, so it is more charge dense and distorts the carbonate ion more, making the C-O bond weaker." },
  { ...live(p2_bond_enthalpies, "hard", 3, "b"), met: [], answer: "Because the enthalpies of formation are averages." },
  { ...live(p2_boiling_temperatures, "medium", 6, "b"), met: [], answer: "Krypton has fewer electrons, so weaker London forces and less energy needed." },
  { ...live(p2_boiling_temperatures, "medium", 6, "b"), met: [], answer: "The covalent bonds between krypton atoms are stronger and take more energy to break." },
  { ...live(p2_boiling_temperatures, "hard", 20, "a"), met: [], answer: "Water has weaker hydrogen bonds than hydrogen sulfide, so less energy is needed to separate them." },
  { ...live(p2_solubility, "medium", 1, "a"), met: [], answer: "The carbon chain forms hydrogen bonds with water and the OH group does not." },
  { ...live(p2_solubility, "hard", 5, "b"), met: ["cannot"], answer: "It is not able to hydrogen bond to water molecules." },
  { ...live(p2_solubility, "hard", 5, "b"), met: [], answer: "The hydrogen bonds in water are weak so they break easily and let it dissolve." },
  { ...live(p2_distributions_catalysts, "medium", 9, "a"), met: [], answer: "More molecules have less than the activation energy so collisions are less frequent." },
  { ...live(p2_distributions_catalysts, "hard", 9, "a"), met: [], answer: "It raises the temperature so molecules move faster and collide more often." },
  { ...live(p2_distributions_catalysts, "hard", 9, "a"), met: ["route"], answer: "It offers a different route whose activation energy is lower." },
  { ...live(p2_disproportionation, "medium", 1, "c"), met: [], answer: "Chlorine is only reduced because it gains electrons." },
  { ...live(p2_sulfuric_acid, "hard", 1, "a"), met: [], answer: "Chloride is the strongest and reduces the acid to hydrogen sulfide, while iodide only makes HI." }, // chloride named as the reducing agent
  { ...live(p1_polarity, "hard", 24, "a"), met: ["shape", "cancel"], answer: "It has a symmetrical octahedral shape, so the dipoles cancel." }, // says nothing about electronegativity, so no en mark
  { ...live(p1_metallic, "hard", 12, "a"), met: [], answer: "Potassium ions have a bigger charge than calcium ions, so the attraction is stronger." }, // wrong metal
  { ...live(p1_mass_spectrometer, "easy", 1, "b"), met: [], answer: "It is kept under a vacuum so that the ions collide with more air molecules." }, // opposite purpose
  { ...live(p1_ionisation_equations, "medium", 1, "a"), met: [], answer: "The energy released when one mole of gaseous atoms gains one mole of electrons." }, // electron affinity, not ionisation: an examiner gives 0 for a definition of the wrong process
  { ...live(p1_polarisation, "hard", 1, "b"), met: [], answer: "The iodide ion is small, so it polarises the aluminium ion." }, // anion and cation swapped
  { ...live(p2_thermal_stability, "medium", 3, "a"), met: ["weaken"], answer: "The strontium ion is smaller than the magnesium ion, so it polarises the carbonate ion more and weakens the C-O bonds." }, // wrong ion; the weakening still follows
  // Peer review of Units 3-6 (2026-12-23).
  { ...live(p4_solution_hydration, "hard", 1, "b"), met: [], answer: "A larger ion has a higher charge density, so it attracts water more strongly." },
  { ...live(p4_solution_hydration, "hard", 1, "b"), met: [], answer: "The smaller ion has a lower charge density, so it attracts water less." },
  { ...live(p4_solution_hydration, "hard", 1, "b"), met: ["density", "attract"], answer: "Li+ is a smaller ion than K+ with the same charge, so it has a higher charge density and attracts the lone pairs on water molecules more strongly." },
  { ...live(p5_benzene_structure, "hard", 1, "b"), met: [], answer: "The value is more exothermic than expected, so benzene is less stable than the three double bond structure." },
  { ...live(p5_phenol, "medium", 1, "a"), met: [], answer: "The lone pair on oxygen lowers the electron density of the ring." },
  { ...live(p5_phenol, "medium", 1, "a"), met: ["lone", "dense"], answer: "A lone pair from the oxygen overlaps with the ring's delocalised electrons, which increases the electron density of the ring." },
  { ...live(p5_colour, "medium", 1, "a"), met: [], answer: "The colour we see is the colour that is absorbed by the electrons." },
];
