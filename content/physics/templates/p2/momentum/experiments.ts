// MM7: momentum experiments (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm7 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-experiments",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM7: momentum experiments",
  ...mm7
});
