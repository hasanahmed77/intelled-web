// MO5: measuring speed in an experiment (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo5 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph1-motion-measuring-speed",
  subject: "physics",
  paper: 1,
  topic: "motion",
  specRefs: ["1B"],
  difficulties: ["easy", "hard"],
  status: "approved",
  modelledOn: "MO5: measuring speed in an experiment",
  ...mo5
});
