// RQ2: a quadratic with integer coefficients and new roots (pattern catalogue: roots-of-quadratics.md). Shared logic: content/further-pure/lib/roots.ts.
import { defineTemplate } from "@/features/content/template";
import { rq2 } from "../../../lib/roots";

export default defineTemplate({
  id: "fp2-roots-of-quadratics-new-roots",
  subject: "further-pure",
  paper: 2,
  topic: "roots-of-quadratics",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RQ2: a quadratic with integer coefficients and new roots",
  ...rq2
});
