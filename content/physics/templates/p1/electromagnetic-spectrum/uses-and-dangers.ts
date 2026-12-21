// EM3: uses and dangers (pattern catalogue: electromagnetic-spectrum.md). Shared logic: content/physics/lib/electromagnetic-spectrum.ts.
import { defineTemplate } from "@/features/content/template";
import { em3 } from "../../../lib/electromagnetic-spectrum";

export default defineTemplate({
  id: "ph1-electromagnetic-spectrum-uses-and-dangers",
  subject: "physics",
  paper: 1,
  topic: "electromagnetic-spectrum",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EM3: uses and dangers",
  ...em3
});
