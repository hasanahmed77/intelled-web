// Graph: heating curve (backlog C-7; pattern catalogue: states-of-matter.md). Shared logic: content/chemistry/lib/diagrams-graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { heatingCurve } from "../../../lib/diagrams-graphs";

export default defineTemplate({
  id: "ch1-states-of-matter-heating-curve",
  subject: "chemistry",
  paper: 1,
  topic: "states-of-matter",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Graph: heating curve",
  ...heatingCurve
});
