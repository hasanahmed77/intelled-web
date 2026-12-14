// GR4: the straight line to draw on a printed curve, and the roots it gives (pattern catalogue: graphs.md). Shared logic: content/further-pure/lib/graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { gr4 } from "../../../lib/graphs";

export default defineTemplate({
  id: "fp2-graphs-line-for-roots",
  subject: "further-pure",
  paper: 2,
  topic: "graphs",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GR4: the straight line to draw on a printed curve, and the roots it gives",
  ...gr4
});
