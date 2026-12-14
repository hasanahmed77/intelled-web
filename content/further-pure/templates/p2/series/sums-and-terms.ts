// SR6: an equation linking sums and terms (pattern catalogue: series.md). Shared logic: content/further-pure/lib/series.ts.
import { defineTemplate } from "@/features/content/template";
import { sr6 } from "../../../lib/series";

export default defineTemplate({
  id: "fp2-series-sums-and-terms",
  subject: "further-pure",
  paper: 2,
  topic: "series",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR6: an equation linking sums and terms",
  ...sr6
});
