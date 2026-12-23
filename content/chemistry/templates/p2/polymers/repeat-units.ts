// Diagram: monomers and repeat units (backlog C-7; pattern catalogue: polymers.md). Shared logic: content/chemistry/lib/diagrams-organic.ts.
import { defineTemplate } from "@/features/content/template";
import { polymerDiagram } from "../../../lib/diagrams-organic";

export default defineTemplate({
  id: "ch2-polymers-repeat-units",
  subject: "chemistry",
  paper: 2,
  topic: "polymers",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: monomers and repeat units",
  ...polymerDiagram
});
