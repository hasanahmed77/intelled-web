// Diagram: alcohols, carboxylic acids and esters (backlog C-7; pattern catalogue: alcohols-acids-and-esters.md). Shared logic: content/chemistry/lib/diagrams-organic.ts.
import { defineTemplate } from "@/features/content/template";
import { functionalDiagram } from "../../../lib/diagrams-organic";

export default defineTemplate({
  id: "ch2-alcohols-acids-and-esters-functional-groups",
  subject: "chemistry",
  paper: 2,
  topic: "alcohols-acids-and-esters",
  specRefs: ["4F", "4G", "4H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: alcohols, carboxylic acids and esters",
  ...functionalDiagram
});
