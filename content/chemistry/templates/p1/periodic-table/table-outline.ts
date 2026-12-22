// Diagram: lettered places in the Periodic Table (backlog C-7; pattern catalogue: periodic-table.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { tableDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch1-periodic-table-table-outline",
  subject: "chemistry",
  paper: 1,
  topic: "periodic-table",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: lettered places in the Periodic Table",
  ...tableDiagram
});
