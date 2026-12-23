// Diagram: particles in solids, liquids and gases (backlog C-7; pattern catalogue: states-of-matter.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { stateDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch2-states-of-matter-particle-diagrams",
  subject: "chemistry",
  paper: 2,
  topic: "states-of-matter",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: particles in solids, liquids and gases",
  ...stateDiagram
});
