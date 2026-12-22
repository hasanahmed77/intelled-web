// DE2: work out the charge and the carrying value. Shared logic: content/accounting/lib/depreciation.ts.
import { defineTemplate } from "@/features/content/template";
import { de2 } from "../../../lib/depreciation";

export default defineTemplate({
  id: "ac1-depreciation-charge",
  subject: "accounting",
  paper: 1,
  topic: "depreciation",
  specRefs: ["2N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DE2: work out the charge and the carrying value",
  ...de2
});
