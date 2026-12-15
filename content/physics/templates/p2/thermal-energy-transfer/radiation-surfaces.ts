// TH2: radiation and surfaces (pattern catalogue: thermal-energy-transfer.md). Shared logic: content/physics/lib/thermal-energy-transfer.ts.
import { defineTemplate } from "@/features/content/template";
import { th2 } from "../../../lib/thermal-energy-transfer";

export default defineTemplate({
  id: "ph2-thermal-energy-transfer-radiation-surfaces",
  subject: "physics",
  paper: 2,
  topic: "thermal-energy-transfer",
  specRefs: ["4C"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "TH2: radiation and surfaces",
  ...th2
});
