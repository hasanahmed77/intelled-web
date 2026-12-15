// MM3: force as rate of change of momentum (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm3 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-force-change",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM3: force as rate of change of momentum",
  ...mm3
});
