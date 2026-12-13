// EI1: where a line meets a curve (pattern catalogue: equations-and-inequalities.md). Shared logic: content/further-pure/lib/inequalities.ts.
import { defineTemplate } from "@/features/content/template";
import { ei1 } from "../../../lib/inequalities";

export default defineTemplate({
  id: "fp1-equations-and-inequalities-line-and-curve",
  subject: "further-pure",
  paper: 1,
  topic: "equations-and-inequalities",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EI1: where a line meets a curve",
  ...ei1
});
