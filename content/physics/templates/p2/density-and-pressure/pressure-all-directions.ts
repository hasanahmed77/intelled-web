// DP5: pressure acts in all directions (pattern catalogue: density-and-pressure.md). Shared logic: content/physics/lib/density-and-pressure.ts.
import { defineTemplate } from "@/features/content/template";
import { dp5 } from "../../../lib/density-and-pressure";

export default defineTemplate({
  id: "ph2-density-and-pressure-pressure-all-directions",
  subject: "physics",
  paper: 2,
  topic: "density-and-pressure",
  specRefs: ["5C"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "DP5: pressure acts in all directions",
  ...dp5
});
