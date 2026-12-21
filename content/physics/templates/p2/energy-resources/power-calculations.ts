// ER5: calculations on power stations and fuels (pattern catalogue: energy-resources.md). Shared logic: content/physics/lib/energy-resources.ts.
import { defineTemplate } from "@/features/content/template";
import { er5 } from "../../../lib/energy-resources";

export default defineTemplate({
  id: "ph2-energy-resources-power-calculations",
  subject: "physics",
  paper: 2,
  topic: "energy-resources",
  specRefs: ["4E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "ER5: calculations on power stations and fuels",
  ...er5
});
