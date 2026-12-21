// ET3: Sankey diagram numbers and arrow widths (no drawing) (pattern catalogue: energy-transfers.md). Shared logic: content/physics/lib/energy-transfers.ts.
import { defineTemplate } from "@/features/content/template";
import { et3 } from "../../../lib/energy-transfers";

export default defineTemplate({
  id: "ph1-energy-transfers-sankey",
  subject: "physics",
  paper: 1,
  topic: "energy-transfers",
  specRefs: ["4B"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "ET3: Sankey diagram numbers and arrow widths (no drawing)",
  ...et3
});
