// PO1: addition polymers (pattern catalogue: polymers.md). Shared logic: content/chemistry/lib/polymers.ts.
import { defineTemplate } from "@/features/content/template";
import { po1 } from "../../../lib/polymers";

export default defineTemplate({
  id: "ch1-polymers-addition-polymers",
  subject: "chemistry",
  paper: 1,
  topic: "polymers",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PO1: addition polymers",
  ...po1
});
