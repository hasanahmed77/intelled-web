// WP2: gravitational potential energy (pattern catalogue: work-and-power.md). Shared logic: content/physics/lib/work-and-power.ts.
import { defineTemplate } from "@/features/content/template";
import { wp2 } from "../../../lib/work-and-power";

export default defineTemplate({
  id: "ph2-work-and-power-gpe",
  subject: "physics",
  paper: 2,
  topic: "work-and-power",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP2: gravitational potential energy",
  ...wp2
});
