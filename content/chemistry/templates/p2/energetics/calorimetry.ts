// EN2: calorimetry, Q = mcΔT and molar ΔH (pattern catalogue: energetics.md). Shared logic: content/chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { en2 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ch2-energetics-calorimetry",
  subject: "chemistry",
  paper: 2,
  topic: "energetics",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EN2: calorimetry, Q = mcΔT and molar ΔH",
  ...en2
});
