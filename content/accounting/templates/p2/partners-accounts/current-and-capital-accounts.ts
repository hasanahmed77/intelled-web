// AP2: current and capital accounts. Shared logic: content/accounting/lib/partners.ts.
import { defineTemplate } from "@/features/content/template";
import { ap2 } from "../../../lib/partners";

export default defineTemplate({
  id: "ac2-partners-accounts-current-and-capital-accounts",
  subject: "accounting",
  paper: 2,
  topic: "partners-accounts",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP2: current and capital accounts",
  ...ap2
});
