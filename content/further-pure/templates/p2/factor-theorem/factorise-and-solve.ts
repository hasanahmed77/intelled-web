// FT2: factorise a cubic fully and solve it (pattern catalogue: factor-theorem.md). Shared logic: content/further-pure/lib/factor.ts.
import { defineTemplate } from "@/features/content/template";
import { ft2 } from "../../../lib/factor";

export default defineTemplate({
  id: "fp2-factor-theorem-factorise-and-solve",
  subject: "further-pure",
  paper: 2,
  topic: "factor-theorem",
  specRefs: ["3A", "3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT2: factorise a cubic fully and solve it",
  ...ft2
});
