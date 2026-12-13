// EI2: quadratic and linear inequalities, and both together (pattern catalogue: equations-and-inequalities.md). Shared logic: content/further-pure/lib/inequalities.ts.
import { defineTemplate } from "@/features/content/template";
import { ei2 } from "../../../lib/inequalities";

export default defineTemplate({
  id: "fp1-equations-and-inequalities-combined-inequalities",
  subject: "further-pure",
  paper: 1,
  topic: "equations-and-inequalities",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EI2: quadratic and linear inequalities, and both together",
  ...ei2
});
