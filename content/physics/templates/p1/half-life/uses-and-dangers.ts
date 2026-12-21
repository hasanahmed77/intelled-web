// HL6: uses and dangers of radioactivity (pattern catalogue: half-life.md). Shared logic: content/physics/lib/half-life.ts.
import { defineTemplate } from "@/features/content/template";
import { hl6 } from "../../../lib/half-life";

export default defineTemplate({
  id: "ph1-half-life-uses-and-dangers",
  subject: "physics",
  paper: 1,
  topic: "half-life",
  specRefs: ["7D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "HL6: uses and dangers of radioactivity",
  ...hl6
});
