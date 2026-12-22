// LI4: critical angle and total internal reflection (pattern catalogue: light.md). Shared logic: content/physics/lib/light.ts.
import { defineTemplate } from "@/features/content/template";
import { li4 } from "../../../lib/light";

export default defineTemplate({
  id: "ph1-light-critical-angle",
  subject: "physics",
  paper: 1,
  topic: "light",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LI4: critical angle and total internal reflection",
  ...li4
});
