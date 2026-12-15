// MM6: elastic or not (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm6 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-elastic",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "MM6: elastic or not",
  ...mm6
});
