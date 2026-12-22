// EK2: Kc and units from equilibrium concentrations, Kc from initial and equilibrium amounts, Kp from percentage dissociation and total pressure. Shared logic: content/ial-chemistry/lib/kc.ts.
import { defineTemplate } from "@/features/content/template";
import { ek2 } from "../../../lib/kc";

export default defineTemplate({
  id: "ich4-kc-calculations",
  subject: "ial-chemistry",
  paper: 4,
  topic: "equilibrium-constants",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EK2: Kc and units from equilibrium concentrations, Kc from initial and equilibrium amounts, Kp from percentage dissociation and total pressure",
  ...ek2
});
