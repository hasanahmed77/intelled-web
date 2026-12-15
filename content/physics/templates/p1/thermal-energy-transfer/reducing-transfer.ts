// TH3: reducing unwanted energy transfer (pattern catalogue: thermal-energy-transfer.md). Shared logic: content/physics/lib/thermal-energy-transfer.ts.
import { defineTemplate } from "@/features/content/template";
import { th3 } from "../../../lib/thermal-energy-transfer";

export default defineTemplate({
  id: "ph1-thermal-energy-transfer-reducing-transfer",
  subject: "physics",
  paper: 1,
  topic: "thermal-energy-transfer",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TH3: reducing unwanted energy transfer",
  ...th3
});
