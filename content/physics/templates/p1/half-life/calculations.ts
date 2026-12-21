// HL3: half-life calculations (pattern catalogue: half-life.md). Shared logic: content/physics/lib/half-life.ts.
import { defineTemplate } from "@/features/content/template";
import { hl3 } from "../../../lib/half-life";

export default defineTemplate({
  id: "ph1-half-life-calculations",
  subject: "physics",
  paper: 1,
  topic: "half-life",
  specRefs: ["7C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HL3: half-life calculations",
  ...hl3
});
