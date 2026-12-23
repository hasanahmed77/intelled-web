// TM3: colourless d0 and d10 ions, complementary colours, why ions are coloured, why colours change with ligand or oxidation state. Shared logic: content/ial-chemistry/lib/tm.ts.
import { defineTemplate } from "@/features/content/template";
import { tm3 } from "../../../lib/tm";

export default defineTemplate({
  id: "ich5-tm-colour",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-complexes",
  specRefs: ["5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TM3: colourless d0 and d10 ions, complementary colours, why ions are coloured, why colours change with ligand or oxidation state",
  ...tm3
});
