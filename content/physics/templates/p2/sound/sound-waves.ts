// Sound as a longitudinal wave: echoes and refraction (3.23) (pattern catalogue: sound.md). Shared logic: content/physics/lib/sound.ts.
import { defineTemplate } from "@/features/content/template";
import { soundWaves } from "../../../lib/sound";

export default defineTemplate({
  id: "ph2-sound-sound-waves",
  subject: "physics",
  paper: 2,
  topic: "sound",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "Sound as a longitudinal wave: echoes and refraction (3.23)",
  ...soundWaves
});
