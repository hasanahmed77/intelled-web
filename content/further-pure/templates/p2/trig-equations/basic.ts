// TE1: sin, cos or tan of a multiple or shifted angle equal to a value (pattern catalogue: trig-equations.md). Shared logic: content/further-pure/lib/trig-equations.ts.
import { defineTemplate } from "@/features/content/template";
import { te1 } from "../../../lib/trig-equations";

export default defineTemplate({
  id: "fp2-trig-equations-basic",
  subject: "further-pure",
  paper: 2,
  topic: "trig-equations",
  specRefs: ["10H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE1: sin, cos or tan of a multiple or shifted angle equal to a value",
  ...te1
});
