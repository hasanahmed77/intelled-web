// EM4: calculations with EM waves (pattern catalogue: electromagnetic-spectrum.md). Shared logic: content/physics/lib/electromagnetic-spectrum.ts.
import { defineTemplate } from "@/features/content/template";
import { em4 } from "../../../lib/electromagnetic-spectrum";

export default defineTemplate({
  id: "ph2-electromagnetic-spectrum-calculations",
  subject: "physics",
  paper: 2,
  topic: "electromagnetic-spectrum",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EM4: calculations with EM waves",
  ...em4
});
