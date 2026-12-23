// DI1: profit or loss on disposal. Shared logic: content/accounting/lib/depreciation.ts.
import { defineTemplate } from "@/features/content/template";
import { di1 } from "../../../lib/depreciation";

export default defineTemplate({
  id: "ac1-disposal-of-non-current-assets-profit-or-loss",
  subject: "accounting",
  paper: 1,
  topic: "disposal-of-non-current-assets",
  specRefs: ["2O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI1: profit or loss on disposal",
  ...di1
});
