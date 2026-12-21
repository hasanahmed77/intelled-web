// EM1: order of the spectrum (pattern catalogue: electromagnetic-spectrum.md). Shared logic: content/physics/lib/electromagnetic-spectrum.ts.
import { defineTemplate } from "@/features/content/template";
import { em1 } from "../../../lib/electromagnetic-spectrum";

export default defineTemplate({
  id: "ph1-electromagnetic-spectrum-order",
  subject: "physics",
  paper: 1,
  topic: "electromagnetic-spectrum",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EM1: order of the spectrum",
  ...em1
});
