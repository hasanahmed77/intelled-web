// EN2: entropy change of the surroundings, total entropy and feasibility, temperature at which a reaction becomes feasible, kinetic stability. Shared logic: content/ial-chemistry/lib/entropy.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { en2 } from "../../../lib/entropy";

export default defineTemplate({
  id: "ich4-entropy-feasibility",
  subject: "ial-chemistry",
  paper: 4,
  topic: "entropy",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EN2: entropy change of the surroundings, total entropy and feasibility, temperature at which a reaction becomes feasible, kinetic stability",
  ...minusSigns(en2)
});
