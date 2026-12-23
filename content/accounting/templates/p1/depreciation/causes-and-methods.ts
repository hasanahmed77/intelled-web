// DE1: causes, reasons and methods. Shared logic: content/accounting/lib/depreciation.ts.
import { defineTemplate } from "@/features/content/template";
import { de1 } from "../../../lib/depreciation";

export default defineTemplate({
  id: "ac1-depreciation-causes-and-methods",
  subject: "accounting",
  paper: 1,
  topic: "depreciation",
  specRefs: ["2L","2M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DE1: causes, reasons and methods",
  ...de1
});
