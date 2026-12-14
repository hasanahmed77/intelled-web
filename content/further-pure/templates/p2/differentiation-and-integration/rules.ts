// DI2: chain, product and quotient rules, derivatives in a given form (pattern catalogue: differentiation-and-integration.md). Shared logic: content/further-pure/lib/calculus.ts.
import { defineTemplate } from "@/features/content/template";
import { di2 } from "../../../lib/calculus";

export default defineTemplate({
  id: "fp2-differentiation-and-integration-rules",
  subject: "further-pure",
  paper: 2,
  topic: "differentiation-and-integration",
  specRefs: ["9A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI2: chain, product and quotient rules, derivatives in a given form",
  ...di2
});
