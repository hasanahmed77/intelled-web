// MO3: v² = u² + 2as (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo3 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph1-motion-velocity-squared",
  subject: "physics",
  paper: 1,
  topic: "motion",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MO3: v² = u² + 2as",
  ...mo3
});
