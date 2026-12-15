// MM4: safety features (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm4 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-safety-features",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["easy", "hard"],
  status: "approved",
  modelledOn: "MM4: safety features",
  ...mm4
});
