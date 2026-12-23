// SF3: equity and the equation. Shared logic: content/accounting/lib/final.ts.
import { defineTemplate } from "@/features/content/template";
import { sf3 } from "../../../lib/final";

export default defineTemplate({
  id: "ac2-statement-of-financial-position-equity",
  subject: "accounting",
  paper: 2,
  topic: "statement-of-financial-position",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF3: equity and the equation",
  ...sf3
});
