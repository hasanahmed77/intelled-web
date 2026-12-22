// MI1: force on a current-carrying wire (direction chosen, not drawn) (pattern catalogue: motor-effect-and-induction.md). Shared logic: content/physics/lib/motor-effect-and-induction.ts.
import { defineTemplate } from "@/features/content/template";
import { mi1 } from "../../../lib/motor-effect-and-induction";

export default defineTemplate({
  id: "ph2-motor-effect-and-induction-force-on-a-wire",
  subject: "physics",
  paper: 2,
  topic: "motor-effect-and-induction",
  specRefs: ["6D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MI1: force on a current-carrying wire (direction chosen, not drawn)",
  ...mi1
});
