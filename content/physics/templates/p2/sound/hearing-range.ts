// SO1: range of human hearing (pattern catalogue: sound.md). Shared logic: content/physics/lib/sound.ts.
import { defineTemplate } from "@/features/content/template";
import { so1 } from "../../../lib/sound";

export default defineTemplate({
  id: "ph2-sound-hearing-range",
  subject: "physics",
  paper: 2,
  topic: "sound",
  specRefs: ["3F"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "SO1: range of human hearing",
  ...so1
});
