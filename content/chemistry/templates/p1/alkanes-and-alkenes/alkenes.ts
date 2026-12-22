// AK2: alkenes and bromine water (pattern catalogue: alkanes-and-alkenes.md). Shared logic: content/chemistry/lib/alkanes-and-alkenes.ts.
import { defineTemplate } from "@/features/content/template";
import { ak2 } from "../../../lib/alkanes-and-alkenes";

export default defineTemplate({
  id: "ch1-alkanes-and-alkenes-alkenes",
  subject: "chemistry",
  paper: 1,
  topic: "alkanes-and-alkenes",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AK2: alkenes and bromine water",
  ...ak2
});
