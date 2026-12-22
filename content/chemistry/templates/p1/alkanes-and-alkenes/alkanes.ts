// AK1: alkanes (pattern catalogue: alkanes-and-alkenes.md). Shared logic: content/chemistry/lib/alkanes-and-alkenes.ts.
import { defineTemplate } from "@/features/content/template";
import { ak1 } from "../../../lib/alkanes-and-alkenes";

export default defineTemplate({
  id: "ch1-alkanes-and-alkenes-alkanes",
  subject: "chemistry",
  paper: 1,
  topic: "alkanes-and-alkenes",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AK1: alkanes",
  ...ak1
});
