// WP4: power as rate of energy transfer (pattern catalogue: work-and-power.md). Shared logic: content/physics/lib/work-and-power.ts.
import { defineTemplate } from "@/features/content/template";
import { wp4 } from "../../../lib/work-and-power";

export default defineTemplate({
  id: "ph1-work-and-power-power",
  subject: "physics",
  paper: 1,
  topic: "work-and-power",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP4: power as rate of energy transfer",
  ...wp4
});
