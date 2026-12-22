// OB2: homologous series and functional groups (pattern catalogue: organic-basics.md). Shared logic: content/chemistry/lib/organic-basics.ts.
import { defineTemplate } from "@/features/content/template";
import { ob2 } from "../../../lib/organic-basics";

export default defineTemplate({
  id: "ch1-organic-basics-homologous-series",
  subject: "chemistry",
  paper: 1,
  topic: "organic-basics",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OB2: homologous series and functional groups",
  ...ob2
});
