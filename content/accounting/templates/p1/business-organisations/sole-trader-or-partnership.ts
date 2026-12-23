// BO2: sole trader or partnership. Shared logic: content/accounting/lib/organisations.ts.
import { defineTemplate } from "@/features/content/template";
import { bo2 } from "../../../lib/organisations";

export default defineTemplate({
  id: "ac1-business-organisations-sole-trader-or-partnership",
  subject: "accounting",
  paper: 1,
  topic: "business-organisations",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BO2: sole trader or partnership",
  ...bo2
});
