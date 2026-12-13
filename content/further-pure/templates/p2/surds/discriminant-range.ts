// S4: the range of k from a discriminant, in surd form (pattern catalogue: surds.md). Shared logic: content/further-pure/lib/surds.ts.
import { defineTemplate } from "@/features/content/template";
import { s4 } from "../../../lib/surds";

export default defineTemplate({
  id: "fp2-surds-discriminant-range",
  subject: "further-pure",
  paper: 2,
  topic: "surds",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S4: the range of k from a discriminant, in surd form",
  ...s4
});
