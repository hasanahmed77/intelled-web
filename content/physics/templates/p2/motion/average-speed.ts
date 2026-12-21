// MO1: average speed, distance and time (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo1 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph2-motion-average-speed",
  subject: "physics",
  paper: 2,
  topic: "motion",
  specRefs: ["1A", "1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MO1: average speed, distance and time",
  ...mo1
});
