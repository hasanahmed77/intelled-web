// PO3: condensation polymers (C) (pattern catalogue: polymers.md). Shared logic: content/chemistry/lib/polymers.ts.
import { defineTemplate } from "@/features/content/template";
import { po3 } from "../../../lib/polymers";

export default defineTemplate({
  id: "ch2-polymers-condensation-polymers",
  subject: "chemistry",
  paper: 2,
  topic: "polymers",
  specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PO3: condensation polymers (C)",
  ...po3
});
