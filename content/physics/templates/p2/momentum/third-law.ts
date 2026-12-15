// MM5: Newton's third law in collisions (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm5 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-third-law",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM5: Newton's third law in collisions",
  ...mm5
});
