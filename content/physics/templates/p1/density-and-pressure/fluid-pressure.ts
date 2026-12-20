// DP4: pressure in liquids, p = hρg (pattern catalogue: density-and-pressure.md). Shared logic: content/physics/lib/density-and-pressure.ts.
import { defineTemplate } from "@/features/content/template";
import { dp4 } from "../../../lib/density-and-pressure";

export default defineTemplate({
  id: "ph1-density-and-pressure-fluid-pressure",
  subject: "physics",
  paper: 1,
  topic: "density-and-pressure",
  specRefs: ["5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DP4: pressure in liquids, p = hρg",
  ...dp4
});
