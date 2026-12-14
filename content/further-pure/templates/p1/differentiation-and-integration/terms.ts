// DI1: differentiate and integrate sums of powers, sin ax, cos ax and e^{ax}; exact definite integrals (pattern catalogue: differentiation-and-integration.md). Shared logic: content/further-pure/lib/calculus.ts.
import { defineTemplate } from "@/features/content/template";
import { di1 } from "../../../lib/calculus";

export default defineTemplate({
  id: "fp1-differentiation-and-integration-terms",
  subject: "further-pure",
  paper: 1,
  topic: "differentiation-and-integration",
  specRefs: ["9A", "9B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI1: differentiate and integrate sums of powers, sin ax, cos ax and e^{ax}; exact definite integrals",
  ...di1
});
