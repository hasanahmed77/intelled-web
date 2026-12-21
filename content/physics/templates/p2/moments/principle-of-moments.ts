// MT2: principle of moments (pattern catalogue: moments.md). Shared logic: content/physics/lib/moments.ts.
import { defineTemplate } from "@/features/content/template";
import { mt2 } from "../../../lib/moments";

export default defineTemplate({
  id: "ph2-moments-principle-of-moments",
  subject: "physics",
  paper: 2,
  topic: "moments",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT2: principle of moments",
  ...mt2
});
