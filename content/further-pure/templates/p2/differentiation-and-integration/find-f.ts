// DI4: f(x) from f'(x) and a point on the curve (pattern catalogue: differentiation-and-integration.md). Shared logic: content/further-pure/lib/calculus.ts.
import { defineTemplate } from "@/features/content/template";
import { di4 } from "../../../lib/calculus";

export default defineTemplate({
  id: "fp2-differentiation-and-integration-find-f",
  subject: "further-pure",
  paper: 2,
  topic: "differentiation-and-integration",
  specRefs: ["9B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI4: f(x) from f'(x) and a point on the curve",
  ...di4
});
