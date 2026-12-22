// Diagram: displayed formulae and isomers (backlog C-7; pattern catalogue: organic-basics.md). Shared logic: content/chemistry/lib/diagrams-organic.ts.
import { defineTemplate } from "@/features/content/template";
import { structureDiagram } from "../../../lib/diagrams-organic";

export default defineTemplate({
  id: "ch2-organic-basics-displayed-formulae",
  subject: "chemistry",
  paper: 2,
  topic: "organic-basics",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: displayed formulae and isomers",
  ...structureDiagram
});
