// TH5: thermal transfer investigations (without plotting the bar chart) (pattern catalogue: thermal-energy-transfer.md). Shared logic: content/physics/lib/thermal-energy-transfer.ts.
import { defineTemplate } from "@/features/content/template";
import { th5 } from "../../../lib/thermal-energy-transfer";

export default defineTemplate({
  id: "ph1-thermal-energy-transfer-investigations",
  subject: "physics",
  paper: 1,
  topic: "thermal-energy-transfer",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TH5: thermal transfer investigations (without plotting the bar chart)",
  ...th5
});
