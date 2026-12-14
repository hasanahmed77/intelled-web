// TE2: equations that factorise or become a quadratic in one ratio (pattern catalogue: trig-equations.md). Shared logic: content/further-pure/lib/trig-equations.ts.
import { defineTemplate } from "@/features/content/template";
import { te2 } from "../../../lib/trig-equations";

export default defineTemplate({
  id: "fp2-trig-equations-quadratic",
  subject: "further-pure",
  paper: 2,
  topic: "trig-equations",
  specRefs: ["10H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE2: equations that factorise or become a quadratic in one ratio",
  ...te2
});
