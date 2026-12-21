// HL1: background radiation and count rate (pattern catalogue: half-life.md). Shared logic: content/physics/lib/half-life.ts.
import { defineTemplate } from "@/features/content/template";
import { hl1 } from "../../../lib/half-life";

export default defineTemplate({
  id: "ph2-half-life-background",
  subject: "physics",
  paper: 2,
  topic: "half-life",
  specRefs: ["7C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HL1: background radiation and count rate",
  ...hl1
});
