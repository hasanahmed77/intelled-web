// DW1: diffraction, gap width, white light, why bright spots form. Shared logic: content/ial-physics/lib/diffraction.ts.
import { defineTemplate } from "@/features/content/template";
import { dw1 } from "../../../lib/diffraction";

export default defineTemplate({
  id: "iph2-diffraction-and-wave-particle-diffraction",
  subject: "ial-physics",
  paper: 2,
  topic: "diffraction-and-wave-particle",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DW1: diffraction, gap width, white light, why bright spots form",
  ...dw1
});
