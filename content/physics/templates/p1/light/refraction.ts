// LI2: refraction, which way a ray bends (pattern catalogue: light.md). Shared logic: content/physics/lib/light.ts.
import { defineTemplate } from "@/features/content/template";
import { li2 } from "../../../lib/light";

export default defineTemplate({
  id: "ph1-light-refraction",
  subject: "physics",
  paper: 1,
  topic: "light",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LI2: refraction, which way a ray bends",
  ...li2
});
