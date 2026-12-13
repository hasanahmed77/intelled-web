// IL3: an equation that becomes a quadratic in log x (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs.ts.
import { defineTemplate } from "@/features/content/template";
import { il3 } from "../../../lib/logs";

export default defineTemplate({
  id: "fp2-logarithms-log-quadratic",
  subject: "further-pure",
  paper: 2,
  topic: "logarithms",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL3: an equation that becomes a quadratic in log x",
  ...il3
});
