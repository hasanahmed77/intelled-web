// LE2: electron affinity equations, which lattice energy is most or least exothermic, theoretical vs Born-Haber values and polarisation. Shared logic: content/ial-chemistry/lib/lattice.ts.
import { defineTemplate } from "@/features/content/template";
import { le2 } from "../../../lib/lattice";

export default defineTemplate({
  id: "ich4-lattice-theoretical-trends",
  subject: "ial-chemistry",
  paper: 4,
  topic: "lattice-energy",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LE2: electron affinity equations, which lattice energy is most or least exothermic, theoretical vs Born-Haber values and polarisation",
  ...le2
});
