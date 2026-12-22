// SO2: pitch, loudness and traces (described) (pattern catalogue: sound.md). Shared logic: content/physics/lib/sound.ts.
import { defineTemplate } from "@/features/content/template";
import { so2 } from "../../../lib/sound";

export default defineTemplate({
  id: "ph2-sound-pitch-and-loudness",
  subject: "physics",
  paper: 2,
  topic: "sound",
  specRefs: ["3F"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "SO2: pitch, loudness and traces (described)",
  ...so2
});
