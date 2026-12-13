// QD3: hence the maximum of k/f(x) or the minimum of f(x³) (pattern catalogue: quadratics.md). Shared logic: content/further-pure/lib/quadratics.ts.
import { defineTemplate } from "@/features/content/template";
import { qd3 } from "../../../lib/quadratics";

export default defineTemplate({
  id: "fp1-quadratics-hence",
  subject: "further-pure",
  paper: 1,
  topic: "quadratics",
  specRefs: ["2A"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "QD3: hence the maximum of k/f(x) or the minimum of f(x³)",
  ...qd3
});
