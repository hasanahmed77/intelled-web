// Diagram: the fractionating column (backlog C-7; pattern catalogue: crude-oil-and-fuels.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { columnDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch1-crude-oil-and-fuels-fractionating-column",
  subject: "chemistry",
  paper: 1,
  topic: "crude-oil-and-fuels",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: the fractionating column",
  ...columnDiagram
});
