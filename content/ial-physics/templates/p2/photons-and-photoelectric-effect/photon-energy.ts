// PH1: photon energy, eV, photons per second. Shared logic: content/ial-physics/lib/photons.ts.
import { defineTemplate } from "@/features/content/template";
import { ph1 } from "../../../lib/photons";

export default defineTemplate({
  id: "iph2-photons-and-photoelectric-effect-photon-energy",
  subject: "ial-physics",
  paper: 2,
  topic: "photons-and-photoelectric-effect",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PH1: photon energy, eV, photons per second",
  ...ph1
});
