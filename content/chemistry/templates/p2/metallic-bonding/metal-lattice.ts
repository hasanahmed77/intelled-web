// Diagram: positive ions and delocalised electrons (backlog C-7; pattern catalogue: metallic-bonding.md). Shared logic: content/chemistry/lib/diagrams-structure.ts.
import { defineTemplate } from "@/features/content/template";
import { metalDiagram } from "../../../lib/diagrams-structure";

export default defineTemplate({
  id: "ch2-metallic-bonding-metal-lattice",
  subject: "chemistry",
  paper: 2,
  topic: "metallic-bonding",
  specRefs: ["1M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: positive ions and delocalised electrons",
  ...metalDiagram
});
