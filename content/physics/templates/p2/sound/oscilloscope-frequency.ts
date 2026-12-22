// SO3: frequency from an oscilloscope (squares and timebase given) (pattern catalogue: sound.md). Shared logic: content/physics/lib/sound.ts.
import { defineTemplate } from "@/features/content/template";
import { so3 } from "../../../lib/sound";

export default defineTemplate({
  id: "ph2-sound-oscilloscope-frequency",
  subject: "physics",
  paper: 2,
  topic: "sound",
  specRefs: ["3F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "SO3: frequency from an oscilloscope (squares and timebase given)",
  ...so3
});
