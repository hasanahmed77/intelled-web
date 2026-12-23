// CE1: type of error. Shared logic: content/accounting/lib/errors.ts.
import { defineTemplate } from "@/features/content/template";
import { ce1 } from "../../../lib/errors";

export default defineTemplate({
  id: "ac1-correction-of-errors-type-of-error",
  subject: "accounting",
  paper: 1,
  topic: "correction-of-errors",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CE1: type of error",
  ...ce1
});
