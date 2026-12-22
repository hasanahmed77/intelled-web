// Diagram: alkanes and alkenes compared (backlog C-7; pattern catalogue: alkanes-and-alkenes.md). Shared logic: content/chemistry/lib/diagrams-organic.ts.
import { defineTemplate } from "@/features/content/template";
import { saturationDiagram } from "../../../lib/diagrams-organic";

export default defineTemplate({
  id: "ch2-alkanes-and-alkenes-saturation-diagrams",
  subject: "chemistry",
  paper: 2,
  topic: "alkanes-and-alkenes",
  specRefs: ["4D", "4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: alkanes and alkenes compared",
  ...saturationDiagram
});
