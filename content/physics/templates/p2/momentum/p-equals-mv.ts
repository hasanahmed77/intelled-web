// MM1: p = mv (pattern catalogue: momentum.md). Shared logic: content/physics/lib/momentum.ts.
import { defineTemplate } from "@/features/content/template";
import { mm1 } from "../../../lib/momentum";

export default defineTemplate({
  id: "ph2-momentum-p-equals-mv",
  subject: "physics",
  paper: 2,
  topic: "momentum",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM1: p = mv",
  ...mm1
});
