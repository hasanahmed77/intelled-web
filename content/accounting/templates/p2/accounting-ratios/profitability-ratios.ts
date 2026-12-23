// AR1: profitability ratios. Shared logic: content/accounting/lib/ratios.ts.
import { defineTemplate } from "@/features/content/template";
import { ar1 } from "../../../lib/ratios";

export default defineTemplate({
  id: "ac2-accounting-ratios-profitability-ratios",
  subject: "accounting",
  paper: 2,
  topic: "accounting-ratios",
  specRefs: ["4L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR1: profitability ratios",
  ...ar1
});
