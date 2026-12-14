// SR1: evaluate a sum in sigma notation (pattern catalogue: series.md). Shared logic: content/further-pure/lib/series.ts.
import { defineTemplate } from "@/features/content/template";
import { sr1 } from "../../../lib/series";

export default defineTemplate({
  id: "fp1-series-sigma-sums",
  subject: "further-pure",
  paper: 1,
  topic: "series",
  specRefs: ["5A", "5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR1: evaluate a sum in sigma notation",
  ...sr1
});
