// MI3: loudspeakers and microphones (pattern catalogue: motor-effect-and-induction.md). Shared logic: content/physics/lib/motor-effect-and-induction.ts.
import { defineTemplate } from "@/features/content/template";
import { mi3 } from "../../../lib/motor-effect-and-induction";

export default defineTemplate({
  id: "ph1-motor-effect-and-induction-loudspeakers-and-microphones",
  subject: "physics",
  paper: 1,
  topic: "motor-effect-and-induction",
  specRefs: ["6D", "6E"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "MI3: loudspeakers and microphones",
  ...mi3
});
