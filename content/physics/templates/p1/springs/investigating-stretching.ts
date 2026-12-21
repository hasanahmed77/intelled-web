// SP4: investigating stretching (no plotting) (pattern catalogue: springs.md). Shared logic: content/physics/lib/springs.ts.
import { defineTemplate } from "@/features/content/template";
import { sp4 } from "../../../lib/springs";

export default defineTemplate({
  id: "ph1-springs-investigating-stretching",
  subject: "physics",
  paper: 1,
  topic: "springs",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP4: investigating stretching (no plotting)",
  ...sp4
});
