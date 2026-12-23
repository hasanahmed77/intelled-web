// Diagram: atoms in a pure metal and an alloy (backlog C-7; pattern catalogue: extraction-of-metals.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { alloyDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch2-extraction-of-metals-alloy-diagrams",
  subject: "chemistry",
  paper: 2,
  topic: "extraction-of-metals",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: atoms in a pure metal and an alloy",
  ...alloyDiagram
});
