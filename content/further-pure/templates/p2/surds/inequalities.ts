// S3: a linear inequality with surd coefficients (pattern catalogue: surds.md). Shared logic: content/further-pure/lib/surds.ts.
import { defineTemplate } from "@/features/content/template";
import { s3 } from "../../../lib/surds";

export default defineTemplate({
  id: "fp2-surds-inequalities",
  subject: "further-pure",
  paper: 2,
  topic: "surds",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S3: a linear inequality with surd coefficients",
  ...s3
});
