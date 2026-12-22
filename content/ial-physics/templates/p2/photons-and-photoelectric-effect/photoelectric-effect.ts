// PH2: the photoelectric effect. Shared logic: content/ial-physics/lib/photons.ts.
import { defineTemplate } from "@/features/content/template";
import { ph2 } from "../../../lib/photons";

export default defineTemplate({
  id: "iph2-photons-and-photoelectric-effect-photoelectric-effect",
  subject: "ial-physics",
  paper: 2,
  topic: "photons-and-photoelectric-effect",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PH2: the photoelectric effect",
  ...ph2
});
