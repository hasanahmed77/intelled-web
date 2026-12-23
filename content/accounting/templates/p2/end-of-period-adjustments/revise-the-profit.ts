// EP3: revise the profit. Shared logic: content/accounting/lib/period.ts.
import { defineTemplate } from "@/features/content/template";
import { ep3 } from "../../../lib/period";

export default defineTemplate({
  id: "ac2-end-of-period-adjustments-revise-the-profit",
  subject: "accounting",
  paper: 2,
  topic: "end-of-period-adjustments",
  specRefs: ["5C","5D","5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP3: revise the profit",
  ...ep3
});
