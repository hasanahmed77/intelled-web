// FT1: use the factor theorem to find an unknown coefficient (pattern catalogue: factor-theorem.md). Shared logic: content/further-pure/lib/factor.ts.
import { defineTemplate } from "@/features/content/template";
import { ft1 } from "../../../lib/factor";

export default defineTemplate({
  id: "fp1-factor-theorem-find-unknown",
  subject: "further-pure",
  paper: 1,
  topic: "factor-theorem",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT1: use the factor theorem to find an unknown coefficient",
  ...ft1
});
