// RQ3: an unknown coefficient from a condition on the roots (pattern catalogue: roots-of-quadratics.md). Shared logic: content/further-pure/lib/roots.ts.
import { defineTemplate } from "@/features/content/template";
import { rq3 } from "../../../lib/roots";

export default defineTemplate({
  id: "fp2-roots-of-quadratics-unknown-coefficient",
  subject: "further-pure",
  paper: 2,
  topic: "roots-of-quadratics",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RQ3: an unknown coefficient from a condition on the roots",
  ...rq3
});
