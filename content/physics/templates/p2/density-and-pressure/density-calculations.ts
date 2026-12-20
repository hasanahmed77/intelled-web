// DP2: density calculations (pattern catalogue: density-and-pressure.md). Shared logic: content/physics/lib/density-and-pressure.ts.
import { defineTemplate } from "@/features/content/template";
import { dp2 } from "../../../lib/density-and-pressure";

export default defineTemplate({
  id: "ph2-density-and-pressure-density-calculations",
  subject: "physics",
  paper: 2,
  topic: "density-and-pressure",
  specRefs: ["5A", "5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DP2: density calculations",
  ...dp2
});
