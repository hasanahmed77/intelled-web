// MA2: manufacturing account. Shared logic: content/accounting/lib/manufacturing.ts.
import { defineTemplate } from "@/features/content/template";
import { ma2 } from "../../../lib/manufacturing";

export default defineTemplate({
  id: "ac2-manufacturing-accounts-manufacturing-account",
  subject: "accounting",
  paper: 2,
  topic: "manufacturing-accounts",
  specRefs: ["4O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA2: manufacturing account",
  ...ma2
});
