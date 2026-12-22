// RR3: catalysts (pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/rates-of-reaction.ts.
import { defineTemplate } from "@/features/content/template";
import { rr3 } from "../../../lib/rates-of-reaction";

export default defineTemplate({
  id: "ch1-rates-of-reaction-catalysts",
  subject: "chemistry",
  paper: 1,
  topic: "rates-of-reaction",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RR3: catalysts",
  ...rr3
});
