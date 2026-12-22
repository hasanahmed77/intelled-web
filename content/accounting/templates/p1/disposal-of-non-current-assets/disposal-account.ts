// DI2: disposal account. Shared logic: content/accounting/lib/depreciation.ts.
import { defineTemplate } from "@/features/content/template";
import { di2 } from "../../../lib/depreciation";

export default defineTemplate({
  id: "ac1-disposal-of-non-current-assets-disposal-account",
  subject: "accounting",
  paper: 1,
  topic: "disposal-of-non-current-assets",
  specRefs: ["2O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI2: disposal account",
  ...di2
});
