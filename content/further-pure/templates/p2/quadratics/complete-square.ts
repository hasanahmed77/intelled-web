// QD1/QD2: complete the square and read off the turning point (pattern catalogue: quadratics.md). Shared logic: content/further-pure/lib/quadratics.ts.
import { defineTemplate } from "@/features/content/template";
import { qd1 } from "../../../lib/quadratics";

export default defineTemplate({
  id: "fp2-quadratics-complete-square",
  subject: "further-pure",
  paper: 2,
  topic: "quadratics",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "QD1/QD2: complete the square and read off the turning point",
  ...qd1
});
