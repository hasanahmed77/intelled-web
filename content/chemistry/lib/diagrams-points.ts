// Mark points for the diagram questions (backlog C-7): the topics' own points with reversed answers
// also refused. The originals are left alone because changing them would change live questions.
import { DISTINGUISH as BROMINE } from "./alkanes-and-alkenes";
import { EXO_BONDS as BONDS } from "./energetics";
import { MOLTEN_WHY as MOLTEN } from "./electrolysis";
import { COOL as COOLED } from "./gases-in-the-atmosphere";
import { FORM_ION as LOSE } from "./ionic-bonding";
import { BASELINE as LINE, DISTIL as DISTILLED } from "./mixtures-and-separation";
import { COLLISION as COLLIDE } from "./rates-of-reaction";
import { BARRIER as COATING } from "./reactivity-series";
import { GAS_PARTICLES as GAS } from "./states-of-matter";

type Points = typeof COATING;
/** The same points, also refusing these phrases (point id → phrases separated by |). */
const refuse = (points: Points, phrases: Record<string, string>): Points =>
  points.map((p) => (phrases[p.id] ? { ...p, reject: [...(p.reject ?? []), [phrases[p.id]]] } : p));

export const DISTIL = refuse(DISTILLED, { column: "ethanol condenses in the column|ethanol vapour condenses in the column|ethanol runs back|ethanol condenses and runs back|ethanol falls back" });
export const BASELINE = refuse(LINE, { above: "line is below the solvent|line must be below|line should be below|line is under the solvent|line is not above the solvent" });
export const BARRIER = refuse(COATING, { keeps: "lets water|lets air|lets oxygen|let water|let air|let oxygen|allows water|allows air|allows oxygen|allow water|allow air|allow oxygen" });
export const MOLTEN_WHY = refuse(MOLTEN, {
  solid: "in the solid the ions are free|in the solid the ions can move|in a solid the ions are free|in a solid the ions can move|ions are free to move in the solid|ions can move in the solid|solid ions are free",
  free: "molten they are fixed|molten the ions are fixed|molten the ions cannot move|molten the ions cant move|molten they cant move|molten they cannot move|ions are fixed when molten"
});
export const EXO_BONDS = refuse(BONDS, { more: "given out breaking|released breaking|given out when bonds are broken|more energy is taken in|more energy is needed to break|more energy is needed to break the bonds" });
export const COLLISION: Record<"surface" | "concentration" | "temperature", Points> = { concentration: COLLIDE.concentration, temperature: COLLIDE.temperature, surface: refuse(COLLIDE.surface, { area: "surface area is smaller|surface area is less|surface area is lower|surface area decreases" }) };
// the volume left does read too big when hot, so only the oxygen or the percentage being too big is refused
export const COOL = refuse(COOLED, { expand: "contract when hot|contract when heated|contract when they are hot|contract when they are heated|shrink when hot|shrink when heated" })
  .map((p) => (p.id === "result" ? { ...p, reject: [["percentage too high|percentage would be too high|percentage is too high|percentage would seem too high|higher percentage|oxygen used would seem too large|oxygen used would be too large|oxygen used would seem too big|oxygen used would be too big|oxygen used would look too big"]] } : p));
export const DISTINGUISH = refuse(BROMINE, { alkene: "alkane turns it colourless|alkane decolourises it|alkane turns the bromine water colourless|alkane turns bromine water colourless|alkane decolourises the bromine water|alkene stays orange|alkene remains orange|alkene does not change|alkene doesnt change|alkene leaves it orange" });
export const GAS_PARTICLES = refuse(GAS, { far: "particles are touching|particles touch|are touching|touching in no pattern|close together|closely packed|regular pattern" });
// only when the metal is what gains: "chlorine gains one electron" in the same sentence is right
const GAINS = ["the atom", "it", ...["lithium", "sodium", "potassium", "magnesium", "calcium"].flatMap((m) => [m, `${m} atom`])]
  .flatMap((who) => ["electrons", "an electron", "one electron", "two electrons", "1 electron", "2 electrons", "more electrons"].map((what) => `${who} gains ${what}`)).join("|");
export const FORM_ION = refuse(LOSE, { electrons: GAINS, full: GAINS });
