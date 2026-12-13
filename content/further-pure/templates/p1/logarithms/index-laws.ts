// IL7: an index expression that is a constant (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs-equations.ts.
import { defineTemplate } from "@/features/content/template";
import { il7 } from "../../../lib/logs-equations";

export default defineTemplate({
  id: "fp1-logarithms-index-laws",
  subject: "further-pure",
  paper: 1,
  topic: "logarithms",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL7: an index expression that is a constant",
  ...il7
});
