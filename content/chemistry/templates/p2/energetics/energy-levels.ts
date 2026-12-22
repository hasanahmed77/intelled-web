// Diagram: energy levels and bond energies (backlog C-7; pattern catalogue: energetics.md). Shared logic: content/chemistry/lib/diagrams-graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { energyLevels } from "../../../lib/diagrams-graphs";

export default defineTemplate({
  id: "ch2-energetics-energy-levels",
  subject: "chemistry",
  paper: 2,
  topic: "energetics",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: energy levels and bond energies",
  ...energyLevels
});
