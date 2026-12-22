// AS1: protons, neutrons and electrons in atoms and ions (pattern catalogue: atomic-structure.md). Shared logic: content/chemistry/lib/atomic-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { as1 } from "../../../lib/atomic-structure";

export default defineTemplate({
  id: "ch1-atomic-structure-particles",
  subject: "chemistry",
  paper: 1,
  topic: "atomic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS1: protons, neutrons and electrons in atoms and ions",
  ...as1
});
