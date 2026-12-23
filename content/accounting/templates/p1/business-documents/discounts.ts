// BD3: trade and cash discount. Shared logic: content/accounting/lib/documents.ts.
import { defineTemplate } from "@/features/content/template";
import { bd3 } from "../../../lib/documents";

export default defineTemplate({
  id: "ac1-business-documents-discounts",
  subject: "accounting",
  paper: 1,
  topic: "business-documents",
  specRefs: ["2A","2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BD3: trade and cash discount",
  ...bd3
});
