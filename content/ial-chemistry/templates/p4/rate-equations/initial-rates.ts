// RE1: orders from initial-rate tables, rate equation, k and its units, orders when two concentrations change. Shared logic: content/ial-chemistry/lib/rates.ts.
import { defineTemplate } from "@/features/content/template";
import { re1 } from "../../../lib/rates";

export default defineTemplate({
  id: "ich4-rates-initial-rates",
  subject: "ial-chemistry",
  paper: 4,
  topic: "rate-equations",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RE1: orders from initial-rate tables, rate equation, k and its units, orders when two concentrations change",
  ...re1
});
