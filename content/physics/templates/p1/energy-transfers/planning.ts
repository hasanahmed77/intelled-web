// ET4: planning an energy investigation (pattern catalogue: energy-transfers.md). Shared logic: content/physics/lib/energy-transfers.ts.
import { defineTemplate } from "@/features/content/template";
import { et4 } from "../../../lib/energy-transfers";

export default defineTemplate({
  id: "ph1-energy-transfers-planning",
  subject: "physics",
  paper: 1,
  topic: "energy-transfers",
  specRefs: ["4B"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "ET4: planning an energy investigation",
  ...et4
});
