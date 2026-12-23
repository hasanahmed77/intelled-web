// TB3: purpose and limits. Shared logic: content/accounting/lib/trial.ts.
import { defineTemplate } from "@/features/content/template";
import { tb3 } from "../../../lib/trial";

export default defineTemplate({
  id: "ac1-trial-balance-purpose-and-limits",
  subject: "accounting",
  paper: 1,
  topic: "trial-balance",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TB3: purpose and limits",
  ...tb3
});
