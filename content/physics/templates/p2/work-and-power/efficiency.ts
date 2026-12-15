// WP5: efficiency of machines (without the Sankey diagram) (pattern catalogue: work-and-power.md). Shared logic: content/physics/lib/work-and-power.ts.
import { defineTemplate } from "@/features/content/template";
import { wp5 } from "../../../lib/work-and-power";

export default defineTemplate({
  id: "ph2-work-and-power-efficiency",
  subject: "physics",
  paper: 2,
  topic: "work-and-power",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP5: efficiency of machines (without the Sankey diagram)",
  ...wp5
});
