// PC1: the imprest system. Shared logic: content/accounting/lib/petty.ts.
import { defineTemplate } from "@/features/content/template";
import { pc1 } from "../../../lib/petty";

export default defineTemplate({
  id: "ac1-petty-cash-book-imprest",
  subject: "accounting",
  paper: 1,
  topic: "petty-cash-book",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PC1: the imprest system",
  ...pc1
});
