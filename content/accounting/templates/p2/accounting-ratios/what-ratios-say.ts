// AR3: what the ratios say. Shared logic: content/accounting/lib/ratios.ts.
import { defineTemplate } from "@/features/content/template";
import { ar3 } from "../../../lib/ratios";

export default defineTemplate({
  id: "ac2-accounting-ratios-what-ratios-say",
  subject: "accounting",
  paper: 2,
  topic: "accounting-ratios",
  specRefs: ["4K","4L","4M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR3: what the ratios say",
  ...ar3
});
