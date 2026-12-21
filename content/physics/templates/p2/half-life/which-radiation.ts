// HL5: deducing the radiation type from absorption data (no plotting) (pattern catalogue: half-life.md). Shared logic: content/physics/lib/half-life.ts.
import { defineTemplate } from "@/features/content/template";
import { hl5 } from "../../../lib/half-life";

export default defineTemplate({
  id: "ph2-half-life-which-radiation",
  subject: "physics",
  paper: 2,
  topic: "half-life",
  specRefs: ["7C"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "HL5: deducing the radiation type from absorption data (no plotting)",
  ...hl5
});
