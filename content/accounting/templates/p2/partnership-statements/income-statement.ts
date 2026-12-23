// PS1: income statement of a partnership. Shared logic: content/accounting/lib/partners.ts.
import { defineTemplate } from "@/features/content/template";
import { ps1 } from "../../../lib/partners";

export default defineTemplate({
  id: "ac2-partnership-statements-income-statement",
  subject: "accounting",
  paper: 2,
  topic: "partnership-statements",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PS1: income statement of a partnership",
  ...ps1
});
