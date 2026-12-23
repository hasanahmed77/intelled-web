// Diagram: dot-and-cross molecules (backlog C-7; pattern catalogue: covalent-bonding.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { moleculeDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch1-covalent-bonding-dot-and-cross",
  subject: "chemistry",
  paper: 1,
  topic: "covalent-bonding",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: dot-and-cross molecules",
  ...moleculeDiagram
});
