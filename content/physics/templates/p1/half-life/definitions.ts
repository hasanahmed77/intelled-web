// HL2: activity and half-life definitions (pattern catalogue: half-life.md). Shared logic: content/physics/lib/half-life.ts.
import { defineTemplate } from "@/features/content/template";
import { hl2 } from "../../../lib/half-life";

export default defineTemplate({
  id: "ph1-half-life-definitions",
  subject: "physics",
  paper: 1,
  topic: "half-life",
  specRefs: ["7C"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "HL2: activity and half-life definitions",
  ...hl2
});
