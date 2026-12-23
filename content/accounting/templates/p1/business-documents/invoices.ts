// BD2: complete an invoice or a credit note. Shared logic: content/accounting/lib/documents.ts.
import { defineTemplate } from "@/features/content/template";
import { bd2 } from "../../../lib/documents";

export default defineTemplate({
  id: "ac1-business-documents-invoices",
  subject: "accounting",
  paper: 1,
  topic: "business-documents",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BD2: complete an invoice or a credit note",
  ...bd2
});
