// WP1: work done = force × distance (pattern catalogue: work-and-power.md). Shared logic: content/physics/lib/work-and-power.ts.
import { defineTemplate } from "@/features/content/template";
import { wp1 } from "../../../lib/work-and-power";

export default defineTemplate({
  id: "ph1-work-and-power-work-done",
  subject: "physics",
  paper: 1,
  topic: "work-and-power",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP1: work done = force × distance",
  ...wp1
});
