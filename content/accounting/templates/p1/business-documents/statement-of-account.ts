// BD4: statement of account. Shared logic: content/accounting/lib/documents.ts.
import { defineTemplate } from "@/features/content/template";
import { bd4 } from "../../../lib/documents";

export default defineTemplate({
  id: "ac1-business-documents-statement-of-account",
  subject: "accounting",
  paper: 1,
  topic: "business-documents",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BD4: statement of account",
  ...bd4
});
