// ER4: solar cell investigations (no results table) (pattern catalogue: energy-resources.md). Shared logic: content/physics/lib/energy-resources.ts.
import { defineTemplate } from "@/features/content/template";
import { er4 } from "../../../lib/energy-resources";

export default defineTemplate({
  id: "ph2-energy-resources-solar-investigation",
  subject: "physics",
  paper: 2,
  topic: "energy-resources",
  specRefs: ["4E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "ER4: solar cell investigations (no results table)",
  ...er4
});
