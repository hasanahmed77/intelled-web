// Diagram: electrolysis of a molten compound (backlog C-7; pattern catalogue: electrolysis.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { cellDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch2-electrolysis-electrolysis-cell",
  subject: "chemistry",
  paper: 2,
  topic: "electrolysis",
  specRefs: ["1N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: electrolysis of a molten compound",
  ...cellDiagram
});
