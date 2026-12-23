// CA2 charging and discharging. Shared logic: content/ial-physics/lib/efields.ts.
import { defineTemplate } from "@/features/content/template";
import { ca2 } from "../../../lib/efields";

export default defineTemplate({
  id: "iph4-capacitors-charging-and-discharging",
  subject: "ial-physics",
  paper: 4,
  topic: "capacitors",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA2 charging and discharging",
  ...ca2
});
