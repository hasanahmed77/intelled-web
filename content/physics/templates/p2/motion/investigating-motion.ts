// MO6: variables and testing a relationship (no plotting) (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo6 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph2-motion-investigating-motion",
  subject: "physics",
  paper: 2,
  topic: "motion",
  specRefs: ["1B", "1C"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "MO6: variables and testing a relationship (no plotting)",
  ...mo6
});
