// Diagram: nails in test tubes (backlog C-7; pattern catalogue: reactivity-series.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { nailDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch2-reactivity-series-rusting-tubes",
  subject: "chemistry",
  paper: 2,
  topic: "reactivity-series",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: nails in test tubes",
  ...nailDiagram
});
