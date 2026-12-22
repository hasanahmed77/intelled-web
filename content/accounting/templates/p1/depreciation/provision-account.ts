// DE3: provision for depreciation account. Shared logic: content/accounting/lib/depreciation.ts.
import { defineTemplate } from "@/features/content/template";
import { de3 } from "../../../lib/depreciation";

export default defineTemplate({
  id: "ac1-depreciation-provision-account",
  subject: "accounting",
  paper: 1,
  topic: "depreciation",
  specRefs: ["2N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DE3: provision for depreciation account",
  ...de3
});
