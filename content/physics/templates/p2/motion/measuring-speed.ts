// MO5: measuring speed in an experiment (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo5 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph2-motion-measuring-speed",
  subject: "physics",
  paper: 2,
  topic: "motion",
  specRefs: ["1B"],
  difficulties: ["easy", "hard"],
  status: "approved",
  modelledOn: "MO5: measuring speed in an experiment",
  ...mo5
});
