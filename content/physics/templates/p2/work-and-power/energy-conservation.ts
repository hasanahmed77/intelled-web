// WP6: conservation of energy reasoning (pattern catalogue: work-and-power.md). Shared logic: content/physics/lib/work-and-power.ts.
import { defineTemplate } from "@/features/content/template";
import { wp6 } from "../../../lib/work-and-power";

export default defineTemplate({
  id: "ph2-work-and-power-energy-conservation",
  subject: "physics",
  paper: 2,
  topic: "work-and-power",
  specRefs: ["4D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "WP6: conservation of energy reasoning",
  ...wp6
});
