// LP1/LP2: the inequalities that define a shaded region (drawing asked as values until M-9) (pattern catalogue: linear-programming.md). Shared logic: content/further-pure/lib/linear-programming.ts.
import { defineTemplate } from "@/features/content/template";
import { lp12 } from "../../../lib/linear-programming";

export default defineTemplate({
  id: "fp1-linear-programming-region-inequalities",
  subject: "further-pure",
  paper: 1,
  topic: "linear-programming",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LP1/LP2: the inequalities that define a shaded region (drawing asked as values until M-9)",
  ...lp12
});
