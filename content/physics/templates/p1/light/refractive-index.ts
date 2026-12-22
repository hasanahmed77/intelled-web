// LI3: refractive index n = sin i / sin r (angles given) (pattern catalogue: light.md). Shared logic: content/physics/lib/light.ts.
import { defineTemplate } from "@/features/content/template";
import { li3 } from "../../../lib/light";

export default defineTemplate({
  id: "ph1-light-refractive-index",
  subject: "physics",
  paper: 1,
  topic: "light",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LI3: refractive index n = sin i / sin r (angles given)",
  ...li3
});
