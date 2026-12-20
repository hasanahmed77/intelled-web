// DP3: pressure, force and area (pattern catalogue: density-and-pressure.md). Shared logic: content/physics/lib/density-and-pressure.ts.
import { defineTemplate } from "@/features/content/template";
import { dp3 } from "../../../lib/density-and-pressure";

export default defineTemplate({
  id: "ph2-density-and-pressure-pressure-force-area",
  subject: "physics",
  paper: 2,
  topic: "density-and-pressure",
  specRefs: ["5A", "5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DP3: pressure, force and area",
  ...dp3
});
