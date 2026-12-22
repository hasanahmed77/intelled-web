// Diagram: separation apparatus (backlog C-7; pattern catalogue: mixtures-and-separation.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { separationDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch1-mixtures-and-separation-separation-apparatus",
  subject: "chemistry",
  paper: 1,
  topic: "mixtures-and-separation",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: separation apparatus",
  ...separationDiagram
});
