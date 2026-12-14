// SR5: the least n, by logarithms or a quadratic (pattern catalogue: series.md). Shared logic: content/further-pure/lib/series.ts.
import { defineTemplate } from "@/features/content/template";
import { sr5 } from "../../../lib/series";

export default defineTemplate({
  id: "fp2-series-least-n",
  subject: "further-pure",
  paper: 2,
  topic: "series",
  specRefs: ["5A", "5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR5: the least n, by logarithms or a quadratic",
  ...sr5
});
