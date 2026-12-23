// EP1: depreciation and other adjustments. Shared logic: content/accounting/lib/period.ts.
import { defineTemplate } from "@/features/content/template";
import { ep1 } from "../../../lib/period";

export default defineTemplate({
  id: "ac2-end-of-period-adjustments-adjustments",
  subject: "accounting",
  paper: 2,
  topic: "end-of-period-adjustments",
  specRefs: ["5B","5C","5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP1: depreciation and other adjustments",
  ...ep1
});
