// Diagram: burette readings and titration (backlog C-7; pattern catalogue: acids-and-alkalis.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { buretteDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch2-acids-and-alkalis-burette-readings",
  subject: "chemistry",
  paper: 2,
  topic: "acids-and-alkalis",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: burette readings and titration",
  ...buretteDiagram
});
