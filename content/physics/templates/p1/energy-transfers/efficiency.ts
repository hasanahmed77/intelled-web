// ET2: efficiency from powers and kinetic energy (pattern catalogue: energy-transfers.md). Shared logic: content/physics/lib/energy-transfers.ts.
import { defineTemplate } from "@/features/content/template";
import { et2 } from "../../../lib/energy-transfers";

export default defineTemplate({
  id: "ph1-energy-transfers-efficiency",
  subject: "physics",
  paper: 1,
  topic: "energy-transfers",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ET2: efficiency from powers and kinetic energy",
  ...et2
});
