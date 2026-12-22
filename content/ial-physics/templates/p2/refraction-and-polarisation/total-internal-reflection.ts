// RP2: critical angle and total internal reflection. Shared logic: content/ial-physics/lib/optics.ts.
import { defineTemplate } from "@/features/content/template";
import { rp2 } from "../../../lib/optics";

export default defineTemplate({
  id: "iph2-refraction-and-polarisation-total-internal-reflection",
  subject: "ial-physics",
  paper: 2,
  topic: "refraction-and-polarisation",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RP2: critical angle and total internal reflection",
  ...rp2
});
