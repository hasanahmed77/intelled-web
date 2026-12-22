// Diagram: electrons in atoms and ions (backlog C-7; pattern catalogue: ionic-bonding.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { ionDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch1-ionic-bonding-ion-diagrams",
  subject: "chemistry",
  paper: 1,
  topic: "ionic-bonding",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: electrons in atoms and ions",
  ...ionDiagram
});
