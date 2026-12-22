// Diagram: read an atom's particles from its shells (backlog C-7; pattern catalogue: atomic-structure.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { atomDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch1-atomic-structure-atom-diagrams",
  subject: "chemistry",
  paper: 1,
  topic: "atomic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: read an atom's particles from its shells",
  ...atomDiagram
});
