// PO2: disposal problems (pattern catalogue: polymers.md). Shared logic: content/chemistry/lib/polymers.ts.
import { defineTemplate } from "@/features/content/template";
import { po2 } from "../../../lib/polymers";

export default defineTemplate({
  id: "ch1-polymers-disposal",
  subject: "chemistry",
  paper: 1,
  topic: "polymers",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PO2: disposal problems",
  ...po2
});
