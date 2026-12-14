// GR3: complete a table of values (drawing the curve needs M-9) (pattern catalogue: graphs.md). Shared logic: content/further-pure/lib/graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { gr3 } from "../../../lib/graphs";

export default defineTemplate({
  id: "fp2-graphs-table-of-values",
  subject: "further-pure",
  paper: 2,
  topic: "graphs",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GR3: complete a table of values (drawing the curve needs M-9)",
  ...gr3
});
