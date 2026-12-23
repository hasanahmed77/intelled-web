// PH3: energy levels and line spectra. Shared logic: content/ial-physics/lib/photons.ts.
import { defineTemplate } from "@/features/content/template";
import { ph3 } from "../../../lib/photons";

export default defineTemplate({
  id: "iph2-photons-and-photoelectric-effect-energy-levels",
  subject: "ial-physics",
  paper: 2,
  topic: "photons-and-photoelectric-effect",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PH3: energy levels and line spectra",
  ...ph3
});
