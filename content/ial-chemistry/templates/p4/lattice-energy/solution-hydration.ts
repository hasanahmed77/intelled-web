// LE3: enthalpy of solution expression and value, a missing hydration enthalpy, why one ion's hydration is more exothermic. Shared logic: content/ial-chemistry/lib/lattice.ts.
import { defineTemplate } from "@/features/content/template";
import { le3 } from "../../../lib/lattice";

export default defineTemplate({
  id: "ich4-lattice-solution-hydration",
  subject: "ial-chemistry",
  paper: 4,
  topic: "lattice-energy",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LE3: enthalpy of solution expression and value, a missing hydration enthalpy, why one ion's hydration is more exothermic",
  ...le3
});
