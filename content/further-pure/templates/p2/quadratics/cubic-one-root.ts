// QD5: a cubic with a known factor crosses the x-axis once (pattern catalogue: quadratics.md). Shared logic: content/further-pure/lib/quadratics.ts.
import { defineTemplate } from "@/features/content/template";
import { qd5 } from "../../../lib/quadratics";

export default defineTemplate({
  id: "fp2-quadratics-cubic-one-root",
  subject: "further-pure",
  paper: 2,
  topic: "quadratics",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "QD5: a cubic with a known factor crosses the x-axis once",
  ...qd5
});
