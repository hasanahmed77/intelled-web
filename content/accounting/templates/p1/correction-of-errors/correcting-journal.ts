// CE2: correcting journal. Shared logic: content/accounting/lib/errors.ts.
import { defineTemplate } from "@/features/content/template";
import { ce2 } from "../../../lib/errors";

export default defineTemplate({
  id: "ac1-correction-of-errors-correcting-journal",
  subject: "accounting",
  paper: 1,
  topic: "correction-of-errors",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CE2: correcting journal",
  ...ce2
});
