// RE3: which property to monitor, excess reagents, initial rates, quenching, showing which ion affects the rate. Shared logic: content/ial-chemistry/lib/rates.ts.
import { defineTemplate } from "@/features/content/template";
import { re3 } from "../../../lib/rates";

export default defineTemplate({
  id: "ich4-rates-methods",
  subject: "ial-chemistry",
  paper: 4,
  topic: "rate-equations",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RE3: which property to monitor, excess reagents, initial rates, quenching, showing which ion affects the rate",
  ...re3
});
