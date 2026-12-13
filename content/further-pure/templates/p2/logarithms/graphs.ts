// IL5: intercepts and asymptote of a log or exponential curve (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs-equations.ts.
import { defineTemplate } from "@/features/content/template";
import { il5 } from "../../../lib/logs-equations";

export default defineTemplate({
  id: "fp2-logarithms-graphs",
  subject: "further-pure",
  paper: 2,
  topic: "logarithms",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL5: intercepts and asymptote of a log or exponential curve",
  ...il5
});
