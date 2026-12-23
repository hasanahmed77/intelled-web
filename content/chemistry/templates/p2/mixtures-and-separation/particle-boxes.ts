// Diagram: elements, compounds and mixtures (backlog C-7; pattern catalogue: mixtures-and-separation.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { boxDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch2-mixtures-and-separation-particle-boxes",
  subject: "chemistry",
  paper: 2,
  topic: "mixtures-and-separation",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: elements, compounds and mixtures",
  ...boxDiagram
});
