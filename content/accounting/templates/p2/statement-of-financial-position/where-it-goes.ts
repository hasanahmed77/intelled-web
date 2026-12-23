// SF1: where does it go?. Shared logic: content/accounting/lib/final.ts.
import { defineTemplate } from "@/features/content/template";
import { sf1 } from "../../../lib/final";

export default defineTemplate({
  id: "ac2-statement-of-financial-position-where-it-goes",
  subject: "accounting",
  paper: 2,
  topic: "statement-of-financial-position",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF1: where does it go?",
  ...sf1
});
