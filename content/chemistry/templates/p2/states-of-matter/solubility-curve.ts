// Graph: solubility curves (backlog C-7; pattern catalogue: states-of-matter.md). Shared logic: content/chemistry/lib/diagrams-graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { solubilityGraph } from "../../../lib/diagrams-graphs";

export default defineTemplate({
  id: "ch2-states-of-matter-solubility-curve",
  subject: "chemistry",
  paper: 2,
  topic: "states-of-matter",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Graph: solubility curves",
  ...solubilityGraph
});
