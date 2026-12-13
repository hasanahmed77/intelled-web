// QD4: conditions on k from the discriminant (pattern catalogue: quadratics.md). Shared logic: content/further-pure/lib/quadratics.ts.
import { defineTemplate } from "@/features/content/template";
import { qd4 } from "../../../lib/quadratics";

export default defineTemplate({
  id: "fp1-quadratics-discriminant",
  subject: "further-pure",
  paper: 1,
  topic: "quadratics",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "QD4: conditions on k from the discriminant",
  ...qd4
});
