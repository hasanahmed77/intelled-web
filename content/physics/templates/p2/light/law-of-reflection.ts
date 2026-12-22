// LI1: law of reflection (angles given, no drawing) (pattern catalogue: light.md). Shared logic: content/physics/lib/light.ts.
import { defineTemplate } from "@/features/content/template";
import { li1 } from "../../../lib/light";

export default defineTemplate({
  id: "ph2-light-law-of-reflection",
  subject: "physics",
  paper: 2,
  topic: "light",
  specRefs: ["3E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "LI1: law of reflection (angles given, no drawing)",
  ...li1
});
