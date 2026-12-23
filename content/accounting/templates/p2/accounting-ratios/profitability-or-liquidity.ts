// AR4: profitability or liquidity. Shared logic: content/accounting/lib/ratios.ts.
import { defineTemplate } from "@/features/content/template";
import { ar4 } from "../../../lib/ratios";

export default defineTemplate({
  id: "ac2-accounting-ratios-profitability-or-liquidity",
  subject: "accounting",
  paper: 2,
  topic: "accounting-ratios",
  specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR4: profitability or liquidity",
  ...ar4
});
