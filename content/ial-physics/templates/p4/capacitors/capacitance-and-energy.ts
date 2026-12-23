// CA1 capacitance and energy stored. Shared logic: content/ial-physics/lib/efields.ts.
import { defineTemplate } from "@/features/content/template";
import { ca1 } from "../../../lib/efields";

export default defineTemplate({
  id: "iph4-capacitors-capacitance-and-energy",
  subject: "ial-physics",
  paper: 4,
  topic: "capacitors",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA1 capacitance and energy stored",
  ...ca1
});
