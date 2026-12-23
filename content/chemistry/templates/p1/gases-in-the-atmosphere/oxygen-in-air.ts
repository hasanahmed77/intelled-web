// Diagram: gas syringes and the oxygen in air (backlog C-7; pattern catalogue: gases-in-the-atmosphere.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { airDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch1-gases-in-the-atmosphere-oxygen-in-air",
  subject: "chemistry",
  paper: 1,
  topic: "gases-in-the-atmosphere",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: gas syringes and the oxygen in air",
  ...airDiagram
});
