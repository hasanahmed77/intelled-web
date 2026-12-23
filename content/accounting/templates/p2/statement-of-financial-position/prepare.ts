// SF2: prepare the statement. Shared logic: content/accounting/lib/final.ts.
import { defineTemplate } from "@/features/content/template";
import { sf2 } from "../../../lib/final";

export default defineTemplate({
  id: "ac2-statement-of-financial-position-prepare",
  subject: "accounting",
  paper: 2,
  topic: "statement-of-financial-position",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF2: prepare the statement",
  ...sf2
});
