// MA3: trading section of a manufacturer. Shared logic: content/accounting/lib/manufacturing.ts.
import { defineTemplate } from "@/features/content/template";
import { ma3 } from "../../../lib/manufacturing";

export default defineTemplate({
  id: "ac2-manufacturing-accounts-trading-section",
  subject: "accounting",
  paper: 2,
  topic: "manufacturing-accounts",
  specRefs: ["4O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA3: trading section of a manufacturer",
  ...ma3
});
