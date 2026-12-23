// BD1: which document?. Shared logic: content/accounting/lib/documents.ts.
import { defineTemplate } from "@/features/content/template";
import { bd1 } from "../../../lib/documents";

export default defineTemplate({
  id: "ac1-business-documents-which-document",
  subject: "accounting",
  paper: 1,
  topic: "business-documents",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BD1: which document?",
  ...bd1
});
