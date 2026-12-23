// TB2: prepare a trial balance. Shared logic: content/accounting/lib/trial.ts.
import { defineTemplate } from "@/features/content/template";
import { tb2 } from "../../../lib/trial";

export default defineTemplate({
  id: "ac1-trial-balance-prepare",
  subject: "accounting",
  paper: 1,
  topic: "trial-balance",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TB2: prepare a trial balance",
  ...tb2
});
