// MI5: generators, a.c. and d.c. (pattern catalogue: motor-effect-and-induction.md). Shared logic: content/physics/lib/motor-effect-and-induction.ts.
import { defineTemplate } from "@/features/content/template";
import { mi5 } from "../../../lib/motor-effect-and-induction";

export default defineTemplate({
  id: "ph2-motor-effect-and-induction-generators",
  subject: "physics",
  paper: 2,
  topic: "motor-effect-and-induction",
  specRefs: ["6E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "MI5: generators, a.c. and d.c.",
  ...mi5
});
