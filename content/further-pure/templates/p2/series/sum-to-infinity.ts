// SR4: the sum to infinity of a geometric series (pattern catalogue: series.md). Shared logic: content/further-pure/lib/series.ts.
import { defineTemplate } from "@/features/content/template";
import { sr4 } from "../../../lib/series";

export default defineTemplate({
  id: "fp2-series-sum-to-infinity",
  subject: "further-pure",
  paper: 2,
  topic: "series",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR4: the sum to infinity of a geometric series",
  ...sr4
});
