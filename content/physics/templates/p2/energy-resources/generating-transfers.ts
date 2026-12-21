// ER1: energy transfers in generating electricity (pattern catalogue: energy-resources.md). Shared logic: content/physics/lib/energy-resources.ts.
import { defineTemplate } from "@/features/content/template";
import { er1 } from "../../../lib/energy-resources";

export default defineTemplate({
  id: "ph2-energy-resources-generating-transfers",
  subject: "physics",
  paper: 2,
  topic: "energy-resources",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ER1: energy transfers in generating electricity",
  ...er1
});
