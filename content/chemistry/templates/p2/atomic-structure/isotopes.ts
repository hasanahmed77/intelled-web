// AS2: isotopes and relative atomic mass (pattern catalogue: atomic-structure.md). Shared logic: content/chemistry/lib/atomic-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { as2 } from "../../../lib/atomic-structure";

export default defineTemplate({
  id: "ch2-atomic-structure-isotopes",
  subject: "chemistry",
  paper: 2,
  topic: "atomic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS2: isotopes and relative atomic mass",
  ...as2
});
