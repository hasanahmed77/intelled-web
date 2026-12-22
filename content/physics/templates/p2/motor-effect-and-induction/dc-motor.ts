// MI2: the d.c. motor (pattern catalogue: motor-effect-and-induction.md). Shared logic: content/physics/lib/motor-effect-and-induction.ts.
import { defineTemplate } from "@/features/content/template";
import { mi2 } from "../../../lib/motor-effect-and-induction";

export default defineTemplate({
  id: "ph2-motor-effect-and-induction-dc-motor",
  subject: "physics",
  paper: 2,
  topic: "motor-effect-and-induction",
  specRefs: ["6D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "MI2: the d.c. motor",
  ...mi2
});
