// OB3: reaction types (pattern catalogue: organic-basics.md). Shared logic: content/chemistry/lib/organic-basics.ts.
import { defineTemplate } from "@/features/content/template";
import { ob3 } from "../../../lib/organic-basics";

export default defineTemplate({
  id: "ch1-organic-basics-reaction-types",
  subject: "chemistry",
  paper: 1,
  topic: "organic-basics",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OB3: reaction types",
  ...ob3
});
