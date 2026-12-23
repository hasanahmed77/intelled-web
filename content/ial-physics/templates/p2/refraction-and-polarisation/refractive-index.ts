// RP1: refractive index, Snell's law, identify a liquid. Shared logic: content/ial-physics/lib/optics.ts.
import { defineTemplate } from "@/features/content/template";
import { rp1 } from "../../../lib/optics";

export default defineTemplate({
  id: "iph2-refraction-and-polarisation-refractive-index",
  subject: "ial-physics",
  paper: 2,
  topic: "refraction-and-polarisation",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RP1: refractive index, Snell's law, identify a liquid",
  ...rp1
});
