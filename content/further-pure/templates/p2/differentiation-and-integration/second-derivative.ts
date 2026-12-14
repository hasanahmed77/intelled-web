// DI3: first and second derivatives and a relation y'' + My' + Ny = 0 (pattern catalogue: differentiation-and-integration.md). Shared logic: content/further-pure/lib/calculus.ts.
import { defineTemplate } from "@/features/content/template";
import { di3 } from "../../../lib/calculus";

export default defineTemplate({
  id: "fp2-differentiation-and-integration-second-derivative",
  subject: "further-pure",
  paper: 2,
  topic: "differentiation-and-integration",
  specRefs: ["9A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI3: first and second derivatives and a relation y'' + My' + Ny = 0",
  ...di3
});
