// AL3: monomer from repeat unit, repeat units, disposal problems. Shared logic: content/ial-chemistry/lib/alkenes.ts.
import { defineTemplate } from "@/features/content/template";
import { al3 } from "../../../lib/alkenes";

export default defineTemplate({
  id: "ich1-alkenes-polymers",
  subject: "ial-chemistry",
  paper: 1,
  topic: "alkenes",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AL3: monomer from repeat unit, repeat units, disposal problems",
  ...al3
});
