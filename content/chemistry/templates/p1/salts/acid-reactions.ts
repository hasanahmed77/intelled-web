// SA2: acid reactions and naming salts (pattern catalogue: salts.md). Shared logic: content/chemistry/lib/salts.ts.
import { defineTemplate } from "@/features/content/template";
import { sa2 } from "../../../lib/salts";

export default defineTemplate({
  id: "ch1-salts-acid-reactions",
  subject: "chemistry",
  paper: 1,
  topic: "salts",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SA2: acid reactions and naming salts",
  ...sa2
});
