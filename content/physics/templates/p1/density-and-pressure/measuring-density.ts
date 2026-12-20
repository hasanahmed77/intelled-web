// DP1: measuring density (pattern catalogue: density-and-pressure.md). Shared logic: content/physics/lib/density-and-pressure.ts.
import { defineTemplate } from "@/features/content/template";
import { dp1 } from "../../../lib/density-and-pressure";

export default defineTemplate({
  id: "ph1-density-and-pressure-measuring-density",
  subject: "physics",
  paper: 1,
  topic: "density-and-pressure",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DP1: measuring density",
  ...dp1
});
