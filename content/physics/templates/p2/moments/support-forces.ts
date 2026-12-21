// MT4: support forces as a load moves (pattern catalogue: moments.md). Shared logic: content/physics/lib/moments.ts.
import { defineTemplate } from "@/features/content/template";
import { mt4 } from "../../../lib/moments";

export default defineTemplate({
  id: "ph2-moments-support-forces",
  subject: "physics",
  paper: 2,
  topic: "moments",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT4: support forces as a load moves",
  ...mt4
});
