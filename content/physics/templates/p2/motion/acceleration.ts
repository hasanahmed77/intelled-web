// MO2: acceleration from a change in velocity (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo2 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph2-motion-acceleration",
  subject: "physics",
  paper: 2,
  topic: "motion",
  specRefs: ["1A", "1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MO2: acceleration from a change in velocity",
  ...mo2
});
