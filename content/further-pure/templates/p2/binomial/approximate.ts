// BN5: use the series to estimate a value or an integral (pattern catalogue: binomial.md). Shared logic: content/further-pure/lib/binomial.ts.
import { defineTemplate } from "@/features/content/template";
import { bn5 } from "../../../lib/binomial";

export default defineTemplate({
  id: "fp2-binomial-approximate",
  subject: "further-pure",
  paper: 2,
  topic: "binomial",
  specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BN5: use the series to estimate a value or an integral",
  ...bn5
});
