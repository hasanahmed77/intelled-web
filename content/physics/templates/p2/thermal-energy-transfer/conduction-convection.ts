// TH1: explaining conduction and convection (pattern catalogue: thermal-energy-transfer.md). Shared logic: content/physics/lib/thermal-energy-transfer.ts.
import { defineTemplate } from "@/features/content/template";
import { th1 } from "../../../lib/thermal-energy-transfer";

export default defineTemplate({
  id: "ph2-thermal-energy-transfer-conduction-convection",
  subject: "physics",
  paper: 2,
  topic: "thermal-energy-transfer",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TH1: explaining conduction and convection",
  ...th1
});
