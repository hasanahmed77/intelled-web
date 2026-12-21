// ER3: renewable and non-renewable (pattern catalogue: energy-resources.md). Shared logic: content/physics/lib/energy-resources.ts.
import { defineTemplate } from "@/features/content/template";
import { er3 } from "../../../lib/energy-resources";

export default defineTemplate({
  id: "ph2-energy-resources-renewable",
  subject: "physics",
  paper: 2,
  topic: "energy-resources",
  specRefs: ["4E"],
  difficulties: ["easy"],
  status: "approved",
  modelledOn: "ER3: renewable and non-renewable",
  ...er3
});
