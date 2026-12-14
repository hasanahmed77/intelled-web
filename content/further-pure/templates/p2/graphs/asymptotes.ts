// GR1: asymptotes and intercepts of a rational curve (the sketch needs drawing answers, M-9) (pattern catalogue: graphs.md). Shared logic: content/further-pure/lib/graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { gr1 } from "../../../lib/graphs";

export default defineTemplate({
  id: "fp2-graphs-asymptotes",
  subject: "further-pure",
  paper: 2,
  topic: "graphs",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GR1: asymptotes and intercepts of a rational curve (the sketch needs drawing answers, M-9)",
  ...gr1
});
