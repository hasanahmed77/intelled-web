// CE4: suspense account. Shared logic: content/accounting/lib/errors.ts.
import { defineTemplate } from "@/features/content/template";
import { ce4 } from "../../../lib/errors";

export default defineTemplate({
  id: "ac1-correction-of-errors-suspense-account",
  subject: "accounting",
  paper: 1,
  topic: "correction-of-errors",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CE4: suspense account",
  ...ce4
});
