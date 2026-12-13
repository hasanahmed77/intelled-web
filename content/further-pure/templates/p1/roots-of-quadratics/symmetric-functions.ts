// RQ1/RQ4: the value of an expression in the roots, without solving (pattern catalogue: roots-of-quadratics.md). Shared logic: content/further-pure/lib/roots.ts.
import { defineTemplate } from "@/features/content/template";
import { rq1 } from "../../../lib/roots";

export default defineTemplate({
  id: "fp1-roots-of-quadratics-symmetric-functions",
  subject: "further-pure",
  paper: 1,
  topic: "roots-of-quadratics",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RQ1/RQ4: the value of an expression in the roots, without solving",
  ...rq1
});
