// FT3: unknown coefficients from a factor and a remainder (pattern catalogue: factor-theorem.md). Shared logic: content/further-pure/lib/factor.ts.
import { defineTemplate } from "@/features/content/template";
import { ft3 } from "../../../lib/factor";

export default defineTemplate({
  id: "fp1-factor-theorem-remainders",
  subject: "further-pure",
  paper: 1,
  topic: "factor-theorem",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT3: unknown coefficients from a factor and a remainder",
  ...ft3
});
