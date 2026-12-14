// SR2: an arithmetic series from two conditions (pattern catalogue: series.md). Shared logic: content/further-pure/lib/series.ts.
import { defineTemplate } from "@/features/content/template";
import { sr2 } from "../../../lib/series";

export default defineTemplate({
  id: "fp2-series-arithmetic-conditions",
  subject: "further-pure",
  paper: 2,
  topic: "series",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR2: an arithmetic series from two conditions",
  ...sr2
});
