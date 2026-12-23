// AR2: liquidity ratios. Shared logic: content/accounting/lib/ratios.ts.
import { defineTemplate } from "@/features/content/template";
import { ar2 } from "../../../lib/ratios";

export default defineTemplate({
  id: "ac2-accounting-ratios-liquidity-ratios",
  subject: "accounting",
  paper: 2,
  topic: "accounting-ratios",
  specRefs: ["4M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR2: liquidity ratios",
  ...ar2
});
