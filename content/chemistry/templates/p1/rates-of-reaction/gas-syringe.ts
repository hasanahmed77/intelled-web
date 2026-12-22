// Diagram: gas syringe readings and rate (backlog C-7; pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { syringeDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch1-rates-of-reaction-gas-syringe",
  subject: "chemistry",
  paper: 1,
  topic: "rates-of-reaction",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: gas syringe readings and rate",
  ...syringeDiagram
});
