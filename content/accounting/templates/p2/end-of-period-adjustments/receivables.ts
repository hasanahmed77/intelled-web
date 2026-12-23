// EP2: receivables at the year end. Shared logic: content/accounting/lib/period.ts.
import { defineTemplate } from "@/features/content/template";
import { ep2 } from "../../../lib/period";

export default defineTemplate({
  id: "ac2-end-of-period-adjustments-receivables",
  subject: "accounting",
  paper: 2,
  topic: "end-of-period-adjustments",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP2: receivables at the year end",
  ...ep2
});
