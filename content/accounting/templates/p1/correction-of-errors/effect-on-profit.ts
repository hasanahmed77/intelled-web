// CE3: effect on profit. Shared logic: content/accounting/lib/errors.ts.
import { defineTemplate } from "@/features/content/template";
import { ce3 } from "../../../lib/errors";

export default defineTemplate({
  id: "ac1-correction-of-errors-effect-on-profit",
  subject: "accounting",
  paper: 1,
  topic: "correction-of-errors",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CE3: effect on profit",
  ...ce3
});
