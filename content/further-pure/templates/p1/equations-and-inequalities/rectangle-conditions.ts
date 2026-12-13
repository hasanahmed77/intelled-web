// EI4: a rectangle's perimeter and area give two inequalities (pattern catalogue: equations-and-inequalities.md). Shared logic: content/further-pure/lib/inequalities.ts.
import { defineTemplate } from "@/features/content/template";
import { ei4 } from "../../../lib/inequalities";

export default defineTemplate({
  id: "fp1-equations-and-inequalities-rectangle-conditions",
  subject: "further-pure",
  paper: 1,
  topic: "equations-and-inequalities",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EI4: a rectangle's perimeter and area give two inequalities",
  ...ei4
});
