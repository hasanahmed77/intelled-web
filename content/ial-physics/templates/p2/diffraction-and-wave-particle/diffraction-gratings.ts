// DW2: diffraction gratings (core practical 6). Shared logic: content/ial-physics/lib/diffraction.ts.
import { defineTemplate } from "@/features/content/template";
import { dw2 } from "../../../lib/diffraction";

export default defineTemplate({
  id: "iph2-diffraction-and-wave-particle-diffraction-gratings",
  subject: "ial-physics",
  paper: 2,
  topic: "diffraction-and-wave-particle",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DW2: diffraction gratings (core practical 6)",
  ...dw2
});
