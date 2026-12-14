// BN1/BN4: expand (a + bx)^n for rational n, then the range of validity (pattern catalogue: binomial.md). Shared logic: content/further-pure/lib/binomial.ts.
import { defineTemplate } from "@/features/content/template";
import { bn1 } from "../../../lib/binomial";

export default defineTemplate({
  id: "fp1-binomial-expand-and-validity",
  subject: "further-pure",
  paper: 1,
  topic: "binomial",
  specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BN1/BN4: expand (a + bx)^n for rational n, then the range of validity",
  ...bn1
});
