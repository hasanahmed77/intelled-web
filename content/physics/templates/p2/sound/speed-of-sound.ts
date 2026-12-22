// SO4: measuring the speed of sound (pattern catalogue: sound.md). Shared logic: content/physics/lib/sound.ts.
import { defineTemplate } from "@/features/content/template";
import { so4 } from "../../../lib/sound";

export default defineTemplate({
  id: "ph2-sound-speed-of-sound",
  subject: "physics",
  paper: 2,
  topic: "sound",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SO4: measuring the speed of sound",
  ...so4
});
