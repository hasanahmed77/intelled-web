// LI6: refraction practical (method and mean n) (pattern catalogue: light.md). Shared logic: content/physics/lib/light.ts.
import { defineTemplate } from "@/features/content/template";
import { li6 } from "../../../lib/light";

export default defineTemplate({
  id: "ph1-light-refraction-practical",
  subject: "physics",
  paper: 1,
  topic: "light",
  specRefs: ["3E"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "LI6: refraction practical (method and mean n)",
  ...li6
});
