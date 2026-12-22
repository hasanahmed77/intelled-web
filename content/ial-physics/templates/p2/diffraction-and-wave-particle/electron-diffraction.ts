// DW3: electron diffraction and the de Broglie wavelength. Shared logic: content/ial-physics/lib/diffraction.ts.
import { defineTemplate } from "@/features/content/template";
import { dw3 } from "../../../lib/diffraction";

export default defineTemplate({
  id: "iph2-diffraction-and-wave-particle-electron-diffraction",
  subject: "ial-physics",
  paper: 2,
  topic: "diffraction-and-wave-particle",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DW3: electron diffraction and the de Broglie wavelength",
  ...dw3
});
