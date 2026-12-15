// MM2: conservation of momentum (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm2 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-conservation",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM2: conservation of momentum",
  ...mm2
});
