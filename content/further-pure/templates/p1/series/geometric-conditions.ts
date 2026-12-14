// SR3: a geometric series from two conditions (pattern catalogue: series.md). Shared logic: content/further-pure/lib/series.ts.
import { defineTemplate } from "@/features/content/template";
import { sr3 } from "../../../lib/series";

export default defineTemplate({
  id: "fp1-series-geometric-conditions",
  subject: "further-pure",
  paper: 1,
  topic: "series",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR3: a geometric series from two conditions",
  ...sr3
});
