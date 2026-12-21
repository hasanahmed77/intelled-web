// ER2: advantages and disadvantages of resources (pattern catalogue: energy-resources.md). Shared logic: content/physics/lib/energy-resources.ts.
import { defineTemplate } from "@/features/content/template";
import { er2 } from "../../../lib/energy-resources";

export default defineTemplate({
  id: "ph2-energy-resources-advantages-disadvantages",
  subject: "physics",
  paper: 2,
  topic: "energy-resources",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ER2: advantages and disadvantages of resources",
  ...er2
});
