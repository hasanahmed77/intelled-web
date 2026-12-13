// IL6: combine logs and solve (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs-equations.ts.
import { defineTemplate } from "@/features/content/template";
import { il6 } from "../../../lib/logs-equations";

export default defineTemplate({
  id: "fp2-logarithms-combine-and-solve",
  subject: "further-pure",
  paper: 2,
  topic: "logarithms",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL6: combine logs and solve",
  ...il6
});
