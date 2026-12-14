// BN2: n and k from the coefficients (pattern catalogue: binomial.md). Shared logic: content/further-pure/lib/binomial.ts.
import { defineTemplate } from "@/features/content/template";
import { bn2 } from "../../../lib/binomial";

export default defineTemplate({
  id: "fp2-binomial-find-n-and-k",
  subject: "further-pure",
  paper: 2,
  topic: "binomial",
  specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BN2: n and k from the coefficients",
  ...bn2
});
