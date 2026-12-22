// MI4: electromagnetic induction (pattern catalogue: motor-effect-and-induction.md). Shared logic: content/physics/lib/motor-effect-and-induction.ts.
import { defineTemplate } from "@/features/content/template";
import { mi4 } from "../../../lib/motor-effect-and-induction";

export default defineTemplate({
  id: "ph2-motor-effect-and-induction-induction",
  subject: "physics",
  paper: 2,
  topic: "motor-effect-and-induction",
  specRefs: ["6E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MI4: electromagnetic induction",
  ...mi4
});
