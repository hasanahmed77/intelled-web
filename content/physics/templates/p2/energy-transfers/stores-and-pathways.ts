// ET1: energy stores and transfers (pattern catalogue: energy-transfers.md). Shared logic: content/physics/lib/energy-transfers.ts.
import { defineTemplate } from "@/features/content/template";
import { et1 } from "../../../lib/energy-transfers";

export default defineTemplate({
  id: "ph2-energy-transfers-stores-and-pathways",
  subject: "physics",
  paper: 2,
  topic: "energy-transfers",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ET1: energy stores and transfers",
  ...et1
});
