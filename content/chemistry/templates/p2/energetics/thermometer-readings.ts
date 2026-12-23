// Diagram: thermometer readings and heat energy (backlog C-7; pattern catalogue: energetics.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { thermometerDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch2-energetics-thermometer-readings",
  subject: "chemistry",
  paper: 2,
  topic: "energetics",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: thermometer readings and heat energy",
  ...thermometerDiagram
});
