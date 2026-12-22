// BO3: stakeholders and why they read the statements. Shared logic: content/accounting/lib/organisations.ts.
import { defineTemplate } from "@/features/content/template";
import { bo3 } from "../../../lib/organisations";

export default defineTemplate({
  id: "ac1-business-organisations-stakeholders",
  subject: "accounting",
  paper: 1,
  topic: "business-organisations",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BO3: stakeholders and why they read the statements",
  ...bo3
});
