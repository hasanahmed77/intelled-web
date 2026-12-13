// FT5: a quadratic factor of a cubic (pattern catalogue: factor-theorem.md). Shared logic: content/further-pure/lib/factor.ts.
import { defineTemplate } from "@/features/content/template";
import { ft5 } from "../../../lib/factor";

export default defineTemplate({
  id: "fp2-factor-theorem-quadratic-factor",
  subject: "further-pure",
  paper: 2,
  topic: "factor-theorem",
  specRefs: ["3A", "3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT5: a quadratic factor of a cubic",
  ...ft5
});
