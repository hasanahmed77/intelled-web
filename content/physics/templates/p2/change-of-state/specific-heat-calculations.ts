// CS3: calculations with ΔQ = mcΔT and E = IVt (pattern catalogue: change-of-state.md). Shared logic: content/physics/lib/change-of-state.ts.
import { defineTemplate } from "@/features/content/template";
import { cs3 } from "../../../lib/change-of-state";

export default defineTemplate({
  id: "ph2-change-of-state-specific-heat-calculations",
  subject: "physics",
  paper: 2,
  topic: "change-of-state",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CS3: calculations with ΔQ = mcΔT and E = IVt",
  ...cs3
});
