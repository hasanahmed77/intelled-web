// Diagram: chromatograms and Rf values (backlog C-7; pattern catalogue: mixtures-and-separation.md). Shared logic: content/chemistry/lib/diagrams-practical.ts.
import { defineTemplate } from "@/features/content/template";
import { chromatogramDiagram } from "../../../lib/diagrams-practical";

export default defineTemplate({
  id: "ch2-mixtures-and-separation-chromatograms",
  subject: "chemistry",
  paper: 2,
  topic: "mixtures-and-separation",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: chromatograms and Rf values",
  ...chromatogramDiagram
});
