// WE3: power, efficiency, P = Fv and drag. Shared logic: content/ial-physics/lib/energy.ts.
import { defineTemplate } from "@/features/content/template";
import { we3 } from "../../../lib/energy";

export default defineTemplate({
  id: "iph1-work-energy-and-power-power-and-efficiency",
  subject: "ial-physics",
  paper: 1,
  topic: "work-energy-and-power",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WE3: power, efficiency, P = Fv and drag",
  ...we3
});
