// BN3: multiply by a linear factor and match coefficients (pattern catalogue: binomial.md). Shared logic: content/further-pure/lib/binomial.ts.
import { defineTemplate } from "@/features/content/template";
import { bn3 } from "../../../lib/binomial";

export default defineTemplate({
  id: "fp2-binomial-product-coefficients",
  subject: "further-pure",
  paper: 2,
  topic: "binomial",
  specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BN3: multiply by a linear factor and match coefficients",
  ...bn3
});
