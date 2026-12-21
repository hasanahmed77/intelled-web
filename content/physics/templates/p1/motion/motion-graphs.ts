// MO4: motion graphs, sections given by coordinates (no drawn graph) (pattern catalogue: motion.md). Shared logic: content/physics/lib/motion.ts.
import { defineTemplate } from "@/features/content/template";
import { mo4 } from "../../../lib/motion";

export default defineTemplate({
  id: "ph1-motion-motion-graphs",
  subject: "physics",
  paper: 1,
  topic: "motion",
  specRefs: ["1B", "1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MO4: motion graphs, sections given by coordinates (no drawn graph)",
  ...mo4
});
