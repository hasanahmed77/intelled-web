// PS2: statement of financial position of a partnership. Shared logic: content/accounting/lib/partners.ts.
import { defineTemplate } from "@/features/content/template";
import { ps2 } from "../../../lib/partners";

export default defineTemplate({
  id: "ac2-partnership-statements-statement-of-financial-position",
  subject: "accounting",
  paper: 2,
  topic: "partnership-statements",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PS2: statement of financial position of a partnership",
  ...ps2
});
