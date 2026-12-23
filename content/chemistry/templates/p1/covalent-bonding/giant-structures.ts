// Diagram: giant covalent structures (backlog C-7; pattern catalogue: covalent-bonding.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { giantDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch1-covalent-bonding-giant-structures",
  subject: "chemistry",
  paper: 1,
  topic: "covalent-bonding",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: giant covalent structures",
  ...giantDiagram
});
