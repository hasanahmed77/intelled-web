// RR1–RR2: measuring rate, effects of conditions and collision theory (pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/rates-of-reaction.ts.
import { defineTemplate } from "@/features/content/template";
import { rr1 } from "../../../lib/rates-of-reaction";

export default defineTemplate({
  id: "ch1-rates-of-reaction-measuring-rate",
  subject: "chemistry",
  paper: 1,
  topic: "rates-of-reaction",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RR1–RR2: measuring rate, effects of conditions and collision theory",
  ...rr1
});
